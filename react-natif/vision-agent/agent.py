"""AI language teacher — voice-only Vision Agent on Stream Edge.

The teacher always speaks English and teaches the selected language through
English. Which language/lesson to teach travels with the Stream call's `custom`
data (see `call_data.py`), so the same service serves every lesson.

Run it:

    python agent.py serve --host 0.0.0.0 --port 8000   # HTTP API for the app
    python agent.py run --call-id <id>                 # join one call by hand
"""

from __future__ import annotations

import logging

from dotenv import load_dotenv
from vision_agents.core import Agent, AgentLauncher, Runner, ServeOptions, User
from vision_agents.plugins import getstream, openai

from audio import LearnerAudioFilter
from call_data import ensure_can_publish_audio, read_lesson
from config import AGENT_DIR, ConfigError, Settings, load_environment
from prompts import build_instructions, build_kickoff

load_dotenv(AGENT_DIR / ".env")
load_environment()

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("ai-teacher")


async def create_agent(**kwargs) -> Agent:
    """Build one teacher. `**kwargs` keeps the launcher's signature happy."""
    settings = Settings.from_env()

    return Agent(
        # Stream Edge is the transport: the teacher joins the same call as the app.
        edge=getstream.Edge(),
        agent_user=User(id=settings.agent_user_id, name=settings.agent_user_name),
        instructions=build_instructions({}, settings.teacher_language),
        # OpenAI Realtime does speech-to-speech; no separate STT/TTS needed.
        # Voice only: never publish a video track.
        llm=openai.Realtime(
            model=settings.openai_realtime_model,
            voice=settings.openai_voice,
            api_key=settings.openai_api_key,
            send_video=False,
        ),
        # One learner per lesson: no need for the VAD model the default
        # multi-speaker filter downloads on startup.
        multi_speaker_filter=LearnerAudioFilter(),
    )


async def join_call(agent: Agent, call_type: str, call_id: str, **kwargs) -> None:
    """Join the learner's call, teach its lesson, and leave when it ends."""
    settings = Settings.from_env()
    call = await agent.create_call(call_type, call_id)

    # `create_call()` syncs the stored call onto `call.custom_data`, so this is
    # where the lesson the app packed in becomes a system prompt.
    lesson = await read_lesson(
        call,
        api_key=settings.stream_api_key,
        api_secret=settings.stream_api_secret,
    )
    agent.llm.set_instructions(build_instructions(lesson, settings.teacher_language))
    logger.info(
        "Teaching lesson %s in %s",
        lesson.get("lesson_id", "unknown"),
        lesson.get("language", "unknown"),
    )

    await ensure_can_publish_audio(
        call,
        agent_user_id=agent.agent_user.id or settings.agent_user_id,
        api_key=settings.stream_api_key,
        api_secret=settings.stream_api_secret,
    )

    async with agent.join(call):
        await agent.simple_response(text=build_kickoff(lesson))
        # Blocks until the call ends; `join()` then tears the session down.
        await agent.finish()


runner = Runner(
    AgentLauncher(create_agent=create_agent, join_call=join_call),
    # The Expo API route calls this from the server, so no browser origins needed.
    serve_options=ServeOptions(cors_allow_origins=["*"], cors_allow_credentials=False),
)


if __name__ == "__main__":
    try:
        # Fail fast with one clear message instead of a uvicorn startup trace.
        Settings.from_env()
    except ConfigError as error:
        raise SystemExit(f"Configuration error: {error}") from error
    runner.cli()
