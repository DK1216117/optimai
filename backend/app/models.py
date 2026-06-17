from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    profile = relationship("Profile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    subscription = relationship("Subscription", back_populates="user", uselist=False, cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="user", cascade="all, delete-orphan")
    check_ins = relationship("CheckIn", back_populates="user", cascade="all, delete-orphan")
    achievements = relationship("Achievement", back_populates="user", cascade="all, delete-orphan")


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    
    # Focus Areas
    main_focus = Column(String, nullable=True)
    secondary_focus = Column(String, nullable=True)
    tertiary_focus = Column(String, nullable=True)
    
    # Self-ratings (1-10) for focus areas
    rating_main = Column(Integer, nullable=True)
    rating_secondary = Column(Integer, nullable=True)
    rating_tertiary = Column(Integer, nullable=True)
    
    # Gamification and Progress Tracking
    streak_count = Column(Integer, default=0)
    highest_streak = Column(Integer, default=0)
    level = Column(Integer, default=1)
    xp = Column(Integer, default=0)
    onboarded = Column(Boolean, default=False)
    last_active_date = Column(Date, nullable=True)

    # Relationships
    user = relationship("User", back_populates="profile")


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    plan_name = Column(String, default="Free Trial")  # "Free Trial", "Monthly Plan", "Yearly Plan"
    status = Column(String, default="trial")          # "trial", "active", "expired"
    start_date = Column(DateTime, default=datetime.utcnow)
    end_date = Column(DateTime, nullable=False)
    
    razorpay_order_id = Column(String, nullable=True)
    razorpay_payment_id = Column(String, nullable=True)

    # Relationships
    user = relationship("User", back_populates="subscription")


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    category = Column(String, default="General")  # Focus areas or General
    priority = Column(String, default="Medium")    # High, Medium, Low
    due_date = Column(Date, nullable=True)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="tasks")


class CheckIn(Base):
    __tablename__ = "check_ins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    date = Column(Date, nullable=False)
    note = Column(String, nullable=True)
    self_rating = Column(Integer, nullable=False)  # 1-10
    
    completed_tasks_count = Column(Integer, default=0)
    missed_tasks_count = Column(Integer, default=0)
    productivity_score = Column(Integer, default=0)  # 0-100 calculated
    
    # AI Performance feedback elements
    ai_feedback = Column(String, nullable=True)
    ai_strengths = Column(String, nullable=True)
    ai_improvements = Column(String, nullable=True)
    ai_suggestions = Column(String, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="check_ins")


class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    badge_name = Column(String, nullable=False)
    badge_type = Column(String, nullable=False)  # "streak", "completion", "level"
    description = Column(String, nullable=False)
    unlocked_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="achievements")
