from datetime import datetime, date
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

# Authentication
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6, description="Password must be at least 6 characters")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class PasswordResetRequest(BaseModel):
    email: EmailStr
    new_password: str = Field(..., min_length=6)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Subscription
class SubscriptionResponse(BaseModel):
    plan_name: str
    status: str
    start_date: datetime
    end_date: datetime
    razorpay_order_id: Optional[str] = None

    class Config:
        from_attributes = True

# Profile & Onboarding
class ProfileUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    main_focus: str
    secondary_focus: Optional[str] = None
    tertiary_focus: Optional[str] = None
    rating_main: int = Field(..., ge=1, le=10)
    rating_secondary: Optional[int] = Field(None, ge=1, le=10)
    rating_tertiary: Optional[int] = Field(None, ge=1, le=10)

class ProfileResponse(BaseModel):
    id: int
    user_id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    main_focus: Optional[str] = None
    secondary_focus: Optional[str] = None
    tertiary_focus: Optional[str] = None
    rating_main: Optional[int] = None
    rating_secondary: Optional[int] = None
    rating_tertiary: Optional[int] = None
    streak_count: int
    highest_streak: int
    level: int
    xp: int
    onboarded: bool

    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    email: str
    is_active: bool
    created_at: datetime
    profile: Optional[ProfileResponse] = None
    subscription: Optional[SubscriptionResponse] = None

    class Config:
        from_attributes = True

# Tasks
class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None
    category: str = "General"
    priority: str = "Medium"  # High, Medium, Low
    due_date: Optional[date] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[date] = None
    completed: Optional[bool] = None

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    category: str
    priority: str
    due_date: Optional[date] = None
    completed: bool
    completed_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Daily Check-In
class CheckInCreate(BaseModel):
    date: date
    note: Optional[str] = None
    self_rating: int = Field(..., ge=1, le=10)

class CheckInResponse(BaseModel):
    id: int
    date: date
    note: Optional[str] = None
    self_rating: int
    completed_tasks_count: int
    missed_tasks_count: int
    productivity_score: int
    ai_feedback: Optional[str] = None
    ai_strengths: Optional[str] = None
    ai_improvements: Optional[str] = None
    ai_suggestions: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Achievements
class AchievementResponse(BaseModel):
    id: int
    badge_name: str
    badge_type: str
    description: str
    unlocked_at: datetime

    class Config:
        from_attributes = True

# Payments & Razorpay
class PaymentOrderCreate(BaseModel):
    plan_name: str  # "Monthly Plan", "Yearly Plan"

class PaymentOrderResponse(BaseModel):
    order_id: str
    amount: int
    currency: str
    key_id: Optional[str] = None

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

class SubscriptionStatusUpdate(BaseModel):
    plan_name: str
    status: str
