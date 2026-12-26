"""AI language teacher — voice-only Vision Agent on Stream Edge.

The teacher always speaks English and teaches the selected language through
English. Which language/lesson to teach travels with the Stream call's `custom`
data (see `call_data.py`), so the same service serves every lesson.

The realtime provider is chosen with LLM_PROVIDER (openai | gemini); OpenAI
Realtime and Gemini Live both do speech-to-speech, so nothing else changes.

Run it:

    python agent.py serve --host 0.0.0.0 --port 8000   # HTTP API for the app
    python agent.py run --call-id <id>                 # join one call by hand
"""

from __future__ import annotations

import logging

from dotenv import load_dotenv
from vision_agents.core import Agent, AgentLauncher, Runner, ServeOptions, User
from vision_agents.core.llm.realtime import Realtime
from vision_agents.plugins import getstream

from audio import LearnerAudioFilter
from captions import CaptionPublisher
from call_data import ensure_can_publish_audio, read_lesson
from config import AGENT_DIR, GEMINI, ConfigError, Settings, load_environment
from prompts import build_instructions, build_kickoff
from push_to_talk import PushToTalkRealtime

load_dotenv(AGENT_DIR / ".env")
load_environment()

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("ai-teacher")


def build_realtime_llm(settings: Settings) -> Realtime:
    """Create the speech-to-speech model for the configured provider."""
    if settings.llm_provider == GEMINI:
        # Gemini Live only forwards video when a camera track is published;
        # these lessons are audio-only, so nothing is ever sent. The learner
        # holds a button to talk (see push_to_talk.py), so Gemini does not
        # guess turns from the audio.
        return PushToTalkRealtime(
            model=settings.realtime_model,
            api_key=settings.gemini_api_key,
        )

    from vision_agents.plugins import openai

    return openai.Realtime(
        model=settings.realtime_model,
        voice=settings.voice,
        api_key=settings.openai_api_key,
        send_video=False,
    )


async def create_agent(**kwargs) -> Agent:
    """Build one teacher. `**kwargs` keeps the launcher's signature happy."""
    settings = Settings.from_env()

    return Agent(
        # Stream Edge is the transport: the teacher joins the same call as the app.
        edge=getstream.Edge(),
        agent_user=User(id=settings.agent_user_id, name=settings.agent_user_name),
        instructions=build_instructions({}, settings.teacher_language),
        llm=build_realtime_llm(settings),
        # One learner per lesson: no need for the VAD model the default
        # multi-speaker filter downloads on startup.
        multi_speaker_filter=LearnerAudioFilter(),
    )


def start_captions(agent: Agent) -> CaptionPublisher | None:
    """Send what the teacher and the learner say to the app as Stream custom events."""
    llm = agent.llm
    if not isinstance(llm, PushToTalkRealtime):
        return None
    captions = CaptionPublisher(agent.edge.send_custom_event)
    captions.start()
    llm.captions = captions
    return captions


def listen_for_push_to_talk(agent: Agent) -> None:
    """Forward the app's press/release events (Stream custom events) to the model."""
    llm = agent.llm
    if not isinstance(llm, PushToTalkRealtime):
        return
    agent_user_id = agent.agent_user.id or ""
    # The edge transport does not re-emit call custom events, so listen on its
    # Stream connection directly.
    connection = agent.edge._real_connection  # type: ignore[attr-defined]
    if connection is None:
        logger.warning("No Stream connection: push-to-talk events will not arrive")
        return

    @connection.on("custom")
    async def on_custom_event(event: dict) -> None:
        try:
            await llm.handle_event(event, agent_user_id)
        except Exception:
            logger.exception("Could not apply a push-to-talk event")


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
        "Teaching lesson %s in %s with %s",
        lesson.get("lesson_id", "unknown"),
        lesson.get("language", "unknown"),
        settings.llm_provider,
    )

    await ensure_can_publish_audio(
        call,
        agent_user_id=agent.agent_user.id or settings.agent_user_id,
        api_key=settings.stream_api_key,
        api_secret=settings.stream_api_secret,
    )

    async with agent.join(call):
        captions = start_captions(agent)
        listen_for_push_to_talk(agent)
        try:
            await agent.simple_response(text=build_kickoff(lesson))
            # Blocks until the call ends; `join()` then tears the session down.
            await agent.finish()
        finally:
            if captions is not None:
                await captions.close()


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
