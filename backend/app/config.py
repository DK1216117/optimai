import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load env file from backend root directory
dotenv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
load_dotenv(dotenv_path)

class Settings(BaseSettings):
    DATABASE_URL: str | None = None
    SECRET_KEY: str = "dev_secret_key_productivity_app_2026_modern_design"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # API integrations (Optional for local mode)
    GEMINI_API_KEY: str | None = None
    RAZORPAY_KEY_ID: str | None = None
    RAZORPAY_KEY_SECRET: str | None = None

    class Config:
        env_file = dotenv_path
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
