import os


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "test-agent-development-key")

    DATABASE_URL = os.getenv(
        "DATABASE_URL",
        "sqlite:///test_agent.db"
    )

    SQLALCHEMY_DATABASE_URI = DATABASE_URL
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    REQUEST_TIMEOUT = int(os.getenv("REQUEST_TIMEOUT", "15"))