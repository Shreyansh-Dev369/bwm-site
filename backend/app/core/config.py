import os
from typing import List, Union
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "BWM Backend Service"
    APP_ENV: str = "development"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./bwm_local.db"
    DATABASE_URL_SYNC: str = "sqlite:///./bwm_local.db"

    # Redis & Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    # Auth & JWT
    JWT_SECRET: str = "bwm_jwt_secret_key_prod_change_me_32bytes_min_12345"
    JWT_REFRESH_SECRET: str = "bwm_refresh_secret_key_prod_change_me_32bytes_12345"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    EXPLICIT_DEMO_AUTH: bool = True

    # Security
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001"]

    # Rate Limiting & OTP
    OTP_EXPIRY_SECONDS: int = 300
    OTP_MAX_ATTEMPTS: int = 3
    OTP_RESEND_COOLDOWN: int = 30

    # Business Rules & Thresholds
    B2B_EXPERIENCE_ENABLED: bool = False
    LEAD_BROADCAST_CAP: int = 5
    LEAD_FEE_DEFAULT: float = 250.00
    QC_VARIANCE_THRESHOLD_PERCENT: float = 15.0
    RETENTION_FIRST_CONTACT_SLA_HOURS: int = 2
    DISPATCH_WAVE_SIZE: int = 3
    DISPATCH_RESPONSE_WINDOW_SECONDS: int = 90
    DISPATCH_RADIUS_STEPS_KM: List[float] = [5.0, 12.0, 25.0]
    DISPATCH_MAX_ACTIVE_JOBS_DEFAULT: int = 5

    # Provider Configuration
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    RAZORPAY_WEBHOOK_SECRET: str = ""

    S3_ENDPOINT_URL: str = ""
    S3_BUCKET_NAME: str = "bwm-documents"
    S3_ACCESS_KEY: str = ""
    S3_SECRET_KEY: str = ""
    S3_REGION: str = "ap-south-1"

    MAPBOX_TOKEN: str = ""
    OPENAI_API_KEY: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
