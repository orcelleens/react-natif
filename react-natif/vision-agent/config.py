"""Environment and settings for the AI language teacher.

Secrets are read once here so every other module gets validated config instead
of scattering `os.getenv` calls.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

AGENT_DIR = Path(__file__).resolve().parent
REPO_ROOT = AGENT_DIR.parent

# Read in this order; later files win so the service folder can override the app.
_ENV_FILES = (
    REPO_ROOT / ".env",
    REPO_ROOT / ".env.local",
    AGENT_DIR / ".env",
)


class ConfigError(RuntimeError):
    """Raised when a required setting is missing."""


def load_environment() -> None:
    """Load the app's env files plus this service's own `.env`."""
    for path in _ENV_FILES:
        if path.is_file():
            load_dotenv(path, override=path == AGENT_DIR / ".env")


def _required(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise ConfigError(
            f"{name} is not set. Copy vision-agent/.env.example to "
            f"vision-agent/.env and fill it in."
        )
    return value


@dataclass(frozen=True)
class Settings:
    stream_api_key: str
    stream_api_secret: str
    openai_api_key: str
    openai_realtime_model: str
    openai_voice: str
    agent_user_id: str
    agent_user_name: str
    teacher_language: str

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            stream_api_key=_required("STREAM_API_KEY"),
            stream_api_secret=_required("STREAM_API_SECRET"),
            openai_api_key=_required("OPENAI_API_KEY"),
            openai_realtime_model=os.getenv(
                "OPENAI_REALTIME_MODEL", "gpt-realtime"
            ).strip()
            or "gpt-realtime",
            openai_voice=os.getenv("OPENAI_VOICE", "marin").strip() or "marin",
            agent_user_id=os.getenv("AGENT_USER_ID", "ai-teacher").strip()
            or "ai-teacher",
            agent_user_name=os.getenv("AGENT_USER_NAME", "Ms. Lingua").strip()
            or "Ms. Lingua",
            # The teacher always speaks English; this is the fallback when a
            # call does not send its own teacher language.
            teacher_language=os.getenv("TEACHER_LANGUAGE", "English").strip()
            or "English",
        )
