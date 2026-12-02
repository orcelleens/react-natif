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

OPENAI = "openai"
GEMINI = "gemini"


class ConfigError(RuntimeError):
    """Raised when a required setting is missing."""


def load_environment() -> None:
    """Load the app's env files plus this service's own `.env`.

    Values already present in the process environment win, so a deployment can
    set secrets without editing files on disk.
    """
    for path in _ENV_FILES:
        if path.is_file():
            load_dotenv(path, override=False)


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


@dataclass(frozen=True)
class Settings:
    stream_api_key: str
    stream_api_secret: str
    # Which realtime provider speaks for the teacher: "openai" or "gemini".
    llm_provider: str
    openai_api_key: str
    gemini_api_key: str
    realtime_model: str
    voice: str
    agent_user_id: str
    agent_user_name: str
    teacher_language: str
    # Base URL of the Vision Agent HTTP server this service runs.
    agent_server_url: str

    @classmethod
    def from_env(cls) -> "Settings":
        # Gemini (Google AI Studio) is the default so a plain `cp` works out of
        # the box; set LLM_PROVIDER=openai to use OpenAI Realtime instead.
        provider = (_env("LLM_PROVIDER") or GEMINI).lower()
        if provider not in (OPENAI, GEMINI):
            raise ConfigError(
                f"LLM_PROVIDER must be '{OPENAI}' or '{GEMINI}', got '{provider}'."
            )

        openai_key = _env("OPENAI_API_KEY")
        gemini_key = _env("GEMINI_API_KEY") or _env("GOOGLE_API_KEY")

        # Only the selected provider needs a key, so the service can switch with
        # one env change and never holds the other provider's secret.
        if provider == GEMINI and not gemini_key:
            raise ConfigError(
                "LLM_PROVIDER=gemini needs GEMINI_API_KEY (or GOOGLE_API_KEY) from "
                "Google AI Studio."
            )
        if provider == OPENAI and not openai_key:
            raise ConfigError(
                "LLM_PROVIDER=openai needs OPENAI_API_KEY. To use a Google AI "
                "Studio key instead, set LLM_PROVIDER=gemini and GEMINI_API_KEY."
            )

        stream_key = _env("STREAM_API_KEY")
        stream_secret = _env("STREAM_API_SECRET")
        if not stream_key or not stream_secret:
            raise ConfigError(
                "STREAM_API_KEY and STREAM_API_SECRET must be set. They are the "
                "same values the Expo app uses."
            )

        default_model = (
            "gemini-3.1-flash-live-preview" if provider == GEMINI else "gpt-realtime"
        )
        default_voice = "Leda" if provider == GEMINI else "marin"

        return cls(
            stream_api_key=stream_key,
            stream_api_secret=stream_secret,
            llm_provider=provider,
            openai_api_key=openai_key,
            gemini_api_key=gemini_key,
            realtime_model=_env("REALTIME_MODEL")
            or _env("OPENAI_REALTIME_MODEL")
            or default_model,
            voice=_env("REALTIME_VOICE") or _env("OPENAI_VOICE") or default_voice,
            agent_user_id=_env("AGENT_USER_ID", "ai-teacher") or "ai-teacher",
            agent_user_name=_env("AGENT_USER_NAME", "Ms. Lingua") or "Ms. Lingua",
            # The teacher always speaks English; this is the fallback when a
            # call does not send its own teacher language.
            teacher_language=_env("TEACHER_LANGUAGE", "English") or "English",
            agent_server_url=(
                _env("VISION_AGENT_URL", "http://127.0.0.1:8000").rstrip("/")
                or "http://127.0.0.1:8000"
            ),
        )
