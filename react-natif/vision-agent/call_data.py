"""Reading the lesson the app attached to a Stream call.

The Expo API route creates the call with a `custom` object. `get_or_create()`
syncs that object onto `call.custom_data`, but a call that already existed may
come back without it, so we fall back to a REST `get()`.
"""

from __future__ import annotations

import logging
from collections.abc import Mapping
from typing import Any

from getstream import AsyncStream
from getstream.video.async_call import Call as StreamCall

logger = logging.getLogger(__name__)

# Every field the app may send. Kept explicit so the agent reads a predictable
# shape while still tolerating older calls.
LESSON_FIELDS = (
    "language",
    "language_code",
    "language_name",
    "teacher_language",
    "lesson_id",
    "lesson_title",
    "lesson_subtitle",
    "level",
    "goals",
    "vocabulary",
    "phrases",
    "ai_teacher",
)


def pick_lesson_data(raw: Mapping[str, Any] | None) -> dict[str, Any]:
    """Keep only the fields we know how to teach from."""
    if not raw:
        return {}
    return {key: raw[key] for key in LESSON_FIELDS if raw.get(key) not in (None, "")}


async def read_lesson(
    call: StreamCall, *, api_key: str, api_secret: str
) -> dict[str, Any]:
    """Return the lesson payload for `call`, or `{}` when none is attached."""
    lesson = pick_lesson_data(getattr(call, "custom_data", None))
    if lesson:
        return lesson

    # The call may have been created by the browser before this agent joined.
    try:
        client = AsyncStream(api_key=api_key, api_secret=api_secret)
        try:
            response = await client.video.call(call.call_type, call.id).get()
        finally:
            await client.aclose()
        lesson = pick_lesson_data(getattr(response.data.call, "custom", None))
    except Exception:  # noqa: BLE001 - a lesson is optional, never fatal
        logger.exception("Could not read the call's custom data for %s", call.id)
        return {}

    if not lesson:
        logger.warning(
            "Call %s has no lesson custom data; the teacher will ask the "
            "student what to practise.",
            call.id,
        )
    return lesson


async def ensure_can_publish_audio(
    call: StreamCall, *, agent_user_id: str, api_key: str, api_secret: str
) -> None:
    """Make sure the teacher can actually be heard.

    In an ``audio_room`` the room starts in backstage and only admins and
    moderators may publish audio, so the teacher needs:

    1. an admin member role (the app normally sets this; repeat it so a bare
       ``run --call-id`` works too),
    2. the explicit ``send-audio`` capability, and
    3. a live room — backstage blocks publishing for everyone.

    Every step is best-effort: on a call type without backstage or without
    restricted capabilities the plain defaults already work.
    """
    client = AsyncStream(api_key=api_key, api_secret=api_secret)
    room = client.video.call(call.call_type, call.id)
    admin_role = f"{call.call_type}-admin"

    try:
        await room.update_call_members(
            update_members=[{"user_id": agent_user_id, "role": admin_role}]
        )
    except Exception:  # noqa: BLE001 - role naming differs per call type
        logger.warning(
            "Could not add %s as %s on call %s", agent_user_id, admin_role, call.id
        )

    try:
        await room.update_user_permissions(
            user_id=agent_user_id, grant_permissions=["send-audio"]
        )
    except Exception:  # noqa: BLE001 - call types with open audio already allow it
        logger.warning(
            "Could not grant send-audio to %s on call %s; relying on the call "
            "type's default permissions.",
            agent_user_id,
            call.id,
        )

    try:
        # No-op when the room is already live or has no backstage.
        await room.go_live()
    except Exception:  # noqa: BLE001 - non-backstage call types reject goLive
        logger.debug("Call %s did not need go_live()", call.id)

    await client.aclose()
