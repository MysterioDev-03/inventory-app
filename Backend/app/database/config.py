from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Individual DB vars (used locally and in Docker)
    DB_HOST:     str = "localhost"
    DB_PORT:     int = 5432
    DB_NAME:     str = "inventory_db"
    DB_USER:     str = "postgres"
    DB_PASSWORD: str = "postgres"

    # Full connection string (used on Render with Neon)
    # If set, this takes priority over individual vars
    DATABASE_URL: Optional[str] = None

    # CORS — comma-separated origins
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    class Config:
        env_file = ".env"


settings = Settings()