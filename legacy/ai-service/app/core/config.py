"""
Sunny AI Service - Configuration Module
Đọc cấu hình từ file .env
"""

from pydantic_settings import BaseSettings
from typing import List


import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
ENV_PATH = os.path.join(BASE_DIR, ".env")

class Settings(BaseSettings):
    # Database
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_NAME: str = "sunny_db"
    DB_USER: str = "root"
    DB_PASSWORD: str = ""

    # Server
    AI_HOST: str = "0.0.0.0"
    AI_PORT: int = 8000

    # CORS
    CORS_ORIGINS: str = "http://localhost:8080,http://localhost:5173"

    # Model
    RECOMMENDATION_MODEL_PATH: str = "./models/recommendation_model.pkl"
    SENTIMENT_MODEL_NAME: str = "wonrax/phobert-base-vietnamese-sentiment"

    # Chatbot AI (Google Gemini)
    GEMINI_API_KEY: str = ""
    CHATBOT_MODEL: str = "gemini-2.5-flash"
    CHATBOT_MAX_HISTORY: int = 20  # Số tin nhắn tối đa lưu trong 1 session

    # Chatbot AI (OpenRouter)
    OPENROUTER_API_KEY: str = ""
    OPENROUTER_MODEL: str = "google/gemini-2.5-flash"

    # Logging
    LOG_LEVEL: str = "INFO"

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ENV_PATH
        env_file_encoding = "utf-8"


# Singleton instance - import và dùng ở khắp nơi
settings = Settings()
