import os
import time
from datetime import datetime, date, timedelta
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

# Import backend modules
from app.database import engine, get_db, Base
from app.config import settings
from app.models import User, Profile, Subscription, Task, CheckIn, Achievement
from app import schemas, auth, ai, payment

# Auto-create database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-Powered Productivity Portal API", version="1.0.0")

# CORS configurations for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, restrict this to the frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# HELPER: Award XP and check for level ups
def award_xp(profile: Profile, db: Session, xp_amount: int) -> list[str]:
    events = []
    profile.xp += xp_amount
    xp_needed = profile.level * 150 # Scale difficulty
    
    while profile.xp >= xp_needed:
        profile.xp -= xp_needed
        profile.level += 1
        xp_needed = profile.level * 150
        events.append(f"Level Up! Reached level {profile.level}")
        
        # Unlock achievement for level milestones
        if profile.level in [2, 5, 10]:
            badge_desc = f"Reached Level {profile.level}! Keep crushing your goals."
            new_ach = Achievement(
                user_id=profile.user_id,
                badge_name=f"Level {profile.level} Master",
                badge_type="level",
                description=badge_desc
            )
            db.add(new_ach)
            events.append(f"Unlocked Achievement: Level {profile.level} Master")
            
    return events

# HELPER: Check and award streak/task achievements
def check_achievements(user_id: int, db: Session, completed_tasks_count: int, streak_count: int) -> list[str]:
    unlocked = []
    
    # 1. First Task Completed
    existing_first_task = db.query(Achievement).filter(
        Achievement.user_id == user_id, 
        Achievement.badge_name == "First Step"
    ).first()
    if completed_tasks_count > 0 and not existing_first_task:
        new_ach = Achievement(
            user_id=user_id,
            badge_name="First Step",
            badge_type="tasks",
            description="Completed your first task!"
        )
        db.add(new_ach)
        unlocked.append("First Step badge unlocked!")
        
    # 2. 7-Day Streak
    existing_7_streak = db.query(Achievement).filter(
        Achievement.user_id == user_id, 
        Achievement.badge_name == "Consistency King"
    ).first()
    if streak_count >= 7 and not existing_7_streak:
        new_ach = Achievement(
            user_id=user_id,
            badge_name="Consistency King",
            badge_type="streak",
            description="Maintained a 7-day productivity streak!"
        )
        db.add(new_ach)
        unlocked.append("Consistency King badge unlocked!")

    # 3. 30-Day Streak
    existing_30_streak = db.query(Achievement).filter(
        Achievement.user_id == user_id, 
        Achievement.badge_name == "Unstoppable Force"
    ).first()
    if streak_count >= 30 and not existing_30_streak:
        new_ach = Achievement(
            user_id=user_id,
            badge_name="Unstoppable Force",
            badge_type="streak",
            description="Maintained a 30-day productivity streak!"
        )
        db.add(new_ach)
        unlocked.append("Unstoppable Force badge unlocked!")

    # 4. Productivity Milestone Reached (e.g. 10 Tasks completed overall)
    existing_milestone = db.query(Achievement).filter(
        Achievement.user_id == user_id, 
        Achievement.badge_name == "Goal Gladiator"
    ).first()
    total_completed = db.query(Task).filter(Task.user_id == user_id, Task.completed == True).count()
    if total_completed >= 10 and not existing_milestone:
        new_ach = Achievement(
            user_id=user_id,
            badge_name="Goal Gladiator",
            badge_type="tasks",
            description="Completed 10 focus tasks in total!"
        )
        db.add(new_ach)
        unlocked.append("Goal Gladiator badge unlocked!")
        
    return unlocked


# ==================== AUTH ENDPOINTS ====================

@app.post("/api/auth/signup", response_model=schemas.Token)
def signup(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email is already registered")
        
    # Create User
    new_user = User(
        email=user_data.email,
        password_hash=auth.get_password_hash(user_data.password)
    )
    db.add(new_user)
    db.flush()  # Gets the user ID
    
    # Create Profile
    new_profile = Profile(user_id=new_user.id)
    db.add(new_profile)
    
    # Create default Subscription (3-day free trial)
    new_sub = Subscription(
        user_id=new_user.id,
        plan_name="Free Trial",
        status="trial",
        end_date=datetime.utcnow() + timedelta(days=3)
    )
    db.add(new_sub)
    
    db.commit()
    
    # Generate Token
    access_token = auth.create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer"}


@app.post("/api/auth/login", response_model=schemas.Token)
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()
    print(f"[LOGIN DEBUG] email={login_data.email}, user_found={user is not None}")
    if user:
        pw_ok = auth.verify_password(login_data.password, user.password_hash)
        print(f"[LOGIN DEBUG] verify_password={pw_ok}, hash_prefix={user.password_hash[:20]}")
    if not user or not auth.verify_password(login_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
        
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}


@app.post("/api/auth/forgot-password")
def forgot_password(reset_data: schemas.PasswordResetRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == reset_data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email address not found")
        
    user.password_hash = auth.get_password_hash(reset_data.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


# ==================== PROFILE / ONBOARDING ====================

@app.get("/api/profile", response_model=schemas.UserResponse)
def get_profile(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return current_user


@app.post("/api/profile/onboard", response_model=schemas.ProfileResponse)
def onboard_profile(
    onboard_data: schemas.ProfileUpdate,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        
    profile.first_name = onboard_data.first_name
    profile.last_name = onboard_data.last_name
    profile.main_focus = onboard_data.main_focus
    profile.secondary_focus = onboard_data.secondary_focus
    profile.tertiary_focus = onboard_data.tertiary_focus
    profile.rating_main = onboard_data.rating_main
    profile.rating_secondary = onboard_data.rating_secondary
    profile.rating_tertiary = onboard_data.rating_tertiary
    profile.onboarded = True
    
    db.commit()
    db.refresh(profile)
    return profile


# ==================== TASKS ENDPOINTS ====================

@app.get("/api/tasks", response_model=List[schemas.TaskResponse])
def list_tasks(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    # Return tasks sorted by completed status and due_date
    return db.query(Task).filter(Task.user_id == current_user.id).order_by(Task.completed.asc(), Task.due_date.asc(), Task.id.desc()).all()


@app.post("/api/tasks", response_model=schemas.TaskResponse)
def create_task(
    task_data: schemas.TaskCreate,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify subscription is valid
    sub = current_user.subscription
    if sub and sub.status == "expired":
        raise HTTPException(status_code=403, detail="Subscription expired. Please upgrade to continue.")

    new_task = Task(
        user_id=current_user.id,
        title=task_data.title,
        description=task_data.description,
        category=task_data.category,
        priority=task_data.priority,
        due_date=task_data.due_date
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task


@app.put("/api/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(
    task_id: int,
    task_data: schemas.TaskUpdate,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    for key, value in task_data.model_dump(exclude_unset=True).items():
        if key == "completed":
            task.completed = value
            if value:
                task.completed_at = datetime.utcnow()
                # Award 20 XP on task completion
                award_xp(current_user.profile, db, 20)
                # Check for first task achievement
                check_achievements(current_user.id, db, 1, current_user.profile.streak_count)
            else:
                task.completed_at = None
        else:
            setattr(task, key, value)
            
    db.commit()
    db.refresh(task)
    return task


@app.delete("/api/tasks/{task_id}")
def delete_task(
    task_id: int,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    db.delete(task)
    db.commit()
    return {"message": "Task deleted successfully"}


# ==================== DAILY CHECK-IN & AI EVALUATION ====================

@app.get("/api/checkin/today", response_model=Optional[schemas.CheckInResponse])
def get_today_checkin(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    today = date.today()
    check_in = db.query(CheckIn).filter(CheckIn.user_id == current_user.id, CheckIn.date == today).first()
    return check_in


@app.post("/api/checkin", response_model=schemas.CheckInResponse)
def submit_checkin(
    checkin_data: schemas.CheckInCreate,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify subscription status
    sub = current_user.subscription
    if sub and sub.status == "expired":
        raise HTTPException(status_code=403, detail="Subscription expired. Please upgrade to continue.")

    profile = current_user.profile
    today = checkin_data.date
    
    # Check if user already checked in today
    existing_checkin = db.query(CheckIn).filter(CheckIn.user_id == current_user.id, CheckIn.date == today).first()
    if existing_checkin:
        raise HTTPException(status_code=400, detail="You have already checked in today!")

    # Gather tasks for the checked-in day
    all_tasks = db.query(Task).filter(Task.user_id == current_user.id).all()
    # Filter completed today and missed
    completed_today = []
    missed_today = []
    
    for task in all_tasks:
        if task.completed:
            if task.completed_at and task.completed_at.date() == today:
                completed_today.append({"title": task.title})
        else:
            # Task is incomplete and due date is today or in the past
            if task.due_date and task.due_date <= today:
                missed_today.append({"title": task.title})

    # Calculations
    comp_count = len(completed_today)
    miss_count = len(missed_today)
    total_active = comp_count + miss_count
    
    if total_active > 0:
        base_score = int((comp_count / total_active) * 70)
    else:
        base_score = 40  # default baseline if no tasks due today

    # Combine completion rate + user self rating to make total score (Max 100)
    productivity_score = min(base_score + (checkin_data.self_rating * 3), 100)
    
    # Trigger AI Evaluation
    focus_areas = [profile.main_focus, profile.secondary_focus, profile.tertiary_focus]
    focus_areas = [f for f in focus_areas if f]  # Clean null values
    
    focus_ratings = {
        profile.main_focus: profile.rating_main or 5,
    }
    if profile.secondary_focus:
        focus_ratings[profile.secondary_focus] = profile.rating_secondary or 5
    if profile.tertiary_focus:
        focus_ratings[profile.tertiary_focus] = profile.rating_tertiary or 5

    ai_result = ai.evaluate_productivity_daily(
        focus_areas=focus_areas,
        focus_ratings=focus_ratings,
        completed_tasks=completed_today,
        missed_tasks=missed_today,
        self_rating=checkin_data.self_rating,
        daily_note=checkin_data.note
    )

    # Save CheckIn
    new_checkin = CheckIn(
        user_id=current_user.id,
        date=today,
        note=checkin_data.note,
        self_rating=checkin_data.self_rating,
        completed_tasks_count=comp_count,
        missed_tasks_count=miss_count,
        productivity_score=productivity_score,
        ai_feedback=ai_result["feedback"],
        ai_strengths=ai_result["strengths"],
        ai_improvements=ai_result["improvements"],
        ai_suggestions=ai_result["suggestions"]
    )
    db.add(new_checkin)
    
    # STREAK CALCULATIONS
    yesterday = today - timedelta(days=1)
    if profile.last_active_date == yesterday:
        profile.streak_count += 1
    elif profile.last_active_date == today:
        # Already logged/checked in today, do not increment streak
        pass
    else:
        # Broke streak or new user
        profile.streak_count = 1
        
    profile.last_active_date = today
    if profile.streak_count > profile.highest_streak:
        profile.highest_streak = profile.streak_count
        
    # Award gamification XP
    # Check-in awards 50 XP, plus 10 XP bonus per completed task today
    checkin_xp = 50 + (comp_count * 10)
    award_xp(profile, db, checkin_xp)
    
    # Check and unlock achievements
    check_achievements(current_user.id, db, comp_count, profile.streak_count)
    
    # Milestone Achievement for 100 Productivity score
    if productivity_score == 100:
        existing_milestone = db.query(Achievement).filter(
            Achievement.user_id == current_user.id,
            Achievement.badge_name == "Perfect Harmony"
        ).first()
        if not existing_milestone:
            new_ach = Achievement(
                user_id=current_user.id,
                badge_name="Perfect Harmony",
                badge_type="completion",
                description="Achieved a 100% perfect daily check-in score!"
            )
            db.add(new_ach)

    db.commit()
    db.refresh(new_checkin)
    return new_checkin


# ==================== METRICS & SUMMARIES ====================

@app.get("/api/metrics/summary")
def get_metrics_summary(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    checkins = db.query(CheckIn).filter(CheckIn.user_id == current_user.id).order_by(CheckIn.date.desc()).limit(30).all()
    
    # Calculate Weekly average score
    week_ago = date.today() - timedelta(days=7)
    weekly_checkins = [c for c in checkins if c.date >= week_ago]
    
    avg_weekly_score = 0
    if weekly_checkins:
        avg_weekly_score = int(sum(c.productivity_score for c in weekly_checkins) / len(weekly_checkins))
        
    # Calculate overall task stats
    total_tasks = db.query(Task).filter(Task.user_id == current_user.id).count()
    completed_tasks = db.query(Task).filter(Task.user_id == current_user.id, Task.completed == True).count()
    completion_rate = int((completed_tasks / total_tasks * 100)) if total_tasks > 0 else 0

    # Build monthly dataset (date string and score) for chart visualization
    chart_data = []
    # Sort checkins oldest to newest for the graph
    for c in reversed(checkins[:7]):  # past 7 logs
        chart_data.append({
            "date": c.date.strftime("%b %d"),
            "score": c.productivity_score,
            "tasks": c.completed_tasks_count
        })

    return {
        "streak": profile.streak_count,
        "highest_streak": profile.highest_streak,
        "level": profile.level,
        "xp": profile.xp,
        "next_level_xp": profile.level * 150,
        "completion_rate": completion_rate,
        "avg_weekly_score": avg_weekly_score,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "chart_data": chart_data,
        "recent_checkins": [
            {
                "date": c.date.strftime("%Y-%m-%d"),
                "score": c.productivity_score,
                "note": c.note,
                "self_rating": c.self_rating,
                "ai_feedback": c.ai_feedback,
                "ai_strengths": c.ai_strengths,
                "ai_improvements": c.ai_improvements
            } for c in checkins[:5]
        ]
    }


# ==================== ACHIEVEMENTS ====================

@app.get("/api/achievements", response_model=List[schemas.AchievementResponse])
def get_user_achievements(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return db.query(Achievement).filter(Achievement.user_id == current_user.id).order_by(Achievement.unlocked_at.desc()).all()


# ==================== PAYMENT / RAZORPAY INTEGRATION ====================

@app.post("/api/payment/order", response_model=schemas.PaymentOrderResponse)
def create_payment_order(
    payment_data: schemas.PaymentOrderCreate,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Determine billing amount based on plan
    if payment_data.plan_name == "Monthly Plan":
        amount = 99 * 100  # ₹99 in paise
    elif payment_data.plan_name == "Yearly Plan":
        amount = 599 * 100  # ₹599 in paise
    else:
        raise HTTPException(status_code=400, detail="Invalid plan selection")
        
    order_details = payment.create_order(amount=amount)
    
    # Save order details in user subscription
    sub = current_user.subscription
    if not sub:
        sub = Subscription(user_id=current_user.id)
        db.add(sub)
        
    sub.razorpay_order_id = order_details["order_id"]
    db.commit()
    
    return order_details


@app.post("/api/payment/verify")
def verify_payment(
    verify_data: schemas.PaymentVerify,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify Razorpay signature
    is_valid = payment.verify_payment_signature(
        razorpay_order_id=verify_data.razorpay_order_id,
        razorpay_payment_id=verify_data.razorpay_payment_id,
        razorpay_signature=verify_data.razorpay_signature
    )
    
    if not is_valid:
        raise HTTPException(status_code=400, detail="Payment verification signature failed")
        
    # Get associated subscription
    sub = current_user.subscription
    if not sub or sub.razorpay_order_id != verify_data.razorpay_order_id:
        raise HTTPException(status_code=404, detail="Subscription order not found")
        
    # Update subscription tier
    # Inspect order amount or default lookup
    # For simulation, we look up if it matches mock order or check custom amount
    # Let's see: we set to Monthly or Yearly based on order context, default to Monthly
    plan = "Monthly Plan"
    if "yearly" in verify_data.razorpay_order_id.lower() or sub.plan_name == "Yearly Plan":
        plan = "Yearly Plan"
        days_to_add = 365
    else:
        days_to_add = 30
        
    sub.plan_name = plan
    sub.status = "active"
    sub.start_date = datetime.utcnow()
    sub.end_date = datetime.utcnow() + timedelta(days=days_to_add)
    sub.razorpay_payment_id = verify_data.razorpay_payment_id
    
    db.commit()
    return {"message": "Payment verified and subscription activated successfully!", "plan": plan}


@app.post("/api/payment/simulate-success")
def simulate_payment_success(
    sim_data: schemas.SubscriptionStatusUpdate,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """
    Simulation bypass endpoint for offline sandbox testing.
    Instantly upgrades the user to Monthly or Yearly without actual Razorpay calls.
    """
    sub = current_user.subscription
    if not sub:
        sub = Subscription(user_id=current_user.id)
        db.add(sub)
        
    days_to_add = 365 if sim_data.plan_name == "Yearly Plan" else 30
    
    sub.plan_name = sim_data.plan_name
    sub.status = sim_data.status
    sub.start_date = datetime.utcnow()
    sub.end_date = datetime.utcnow() + timedelta(days=days_to_add)
    sub.razorpay_payment_id = f"pay_sim_{int(time.time() if 'time' in globals() else datetime.utcnow().timestamp())}"
    sub.razorpay_order_id = f"order_sim_{int(datetime.utcnow().timestamp())}"
    
    db.commit()
    return {
        "message": f"Sandbox subscription successfully upgraded to {sim_data.plan_name}!",
        "plan_name": sub.plan_name,
        "status": sub.status,
        "end_date": sub.end_date.strftime("%Y-%m-%d")
    }
