import os
from dataclasses import dataclass, field

from dotenv import load_dotenv

load_dotenv()


@dataclass
class Settings:
    app_env: str = field(default_factory=lambda: os.getenv("APP_ENV", "development"))
    allowed_origins: list[str] = field(
        default_factory=lambda: [
            s.strip()
            for s in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
            if s.strip()
        ]
    )
    gemini_api_key: str = field(default_factory=lambda: os.getenv("GEMINI_API_KEY", ""))
    gemini_model: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL", "gemini-2.5-flash"))
    ai_access_token: str = field(default_factory=lambda: os.getenv("AI_ACCESS_TOKEN", ""))
    ai_daily_limit: int = field(default_factory=lambda: int(os.getenv("AI_DAILY_LIMIT", "20")))
    database_path: str = field(default_factory=lambda: os.getenv("DATABASE_PATH", ".data/shield.db"))
    rate_limit: int = 60

    def __post_init__(self):
        if "*" in self.allowed_origins:
            raise ValueError("Explicit allowed origins required")
        if self.ai_access_token and len(self.ai_access_token) < 32:
            raise ValueError("AI_ACCESS_TOKEN must be at least 32 characters")
        if self.app_env == "production" and any(not s.startswith("https://") for s in self.allowed_origins):
            raise ValueError("Production origins must use HTTPS")
