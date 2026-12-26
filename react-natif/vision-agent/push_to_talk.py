"""Push-to-talk for the teacher's Gemini Live session.

Gemini's automatic voice detection decides by itself when the learner starts
and stops speaking, which lets echo and background noise interrupt the teacher
or trigger a fresh greeting. Here the learner decides: the app sends a Stream
custom event when the talk button is pressed and released, and this model turns
them into Gemini's explicit `activity_start` / `activity_end` signals.

The learner's audio and these events travel on different paths, so two small
buffers keep the edges of a sentence intact:
  * a short pre-roll of audio, replayed on press, so the first syllable is not
    lost if the audio arrives before the press event;
  * a short grace period on release, so the last word is not cut if the
    release event arrives before the last audio.
"""

from __future__ import annotations

import asyncio
import logging
from collections import deque
from typing import Any, Optional

from getstream.video.rtc.track_util import PcmData
from google.genai import types
from vision_agents.core.edge.types import Participant
from vision_agents.plugins import gemini
from vision_agents.plugins.gemini.gemini_realtime import DEFAULT_CONFIG

from captions import CaptionPublisher

logger = logging.getLogger("ai-teacher.push-to-talk")

EVENT_TYPE = "push_to_talk"
PRE_ROLL_MS = 500
RELEASE_GRACE_SECONDS = 0.4

PUSH_TO_TALK_INPUT = types.RealtimeInputConfigDict(
    turn_coverage=types.TurnCoverage.TURN_INCLUDES_ONLY_ACTIVITY,
    automatic_activity_detection=types.AutomaticActivityDetectionDict(disabled=True),
)


def push_to_talk_state(event: dict[str, Any], agent_user_id: str) -> Optional[tuple[str, int]]:
    """Read `(state, seq)` from a Stream custom event, or None if it is not ours."""
    custom = event.get("custom")
    if not isinstance(custom, dict) or custom.get("type") != EVENT_TYPE:
        return None
    sender = event.get("user")
    if isinstance(sender, dict) and sender.get("id") == agent_user_id:
        return None
    state, seq = custom.get("state"), custom.get("seq")
    if state not in ("start", "end") or not isinstance(seq, int):
        return None
    return state, seq


class PushToTalkRealtime(gemini.Realtime):
    """Gemini Live that listens only while the learner holds the talk button."""

    def __init__(
        self,
        pre_roll_ms: int = PRE_ROLL_MS,
        release_grace: float = RELEASE_GRACE_SECONDS,
        **kwargs: Any,
    ) -> None:
        config = {**DEFAULT_CONFIG, "realtime_input_config": PUSH_TO_TALK_INPUT}
        super().__init__(config=config, **kwargs)
        self._talking = False
        # True from the press until the learner's turn is over: the teacher's
        # old speech may still be in flight and must not be played.
        self._discard_reply = False
        self._pre_roll: deque[PcmData] = deque()
        self._pre_roll_ms = pre_roll_ms
        self._release_grace = release_grace
        self._release_generation = 0
        self._last_seq = 0
        # Set by the agent once it is in the call; it carries both sides' words to the app.
        self.captions: Optional[CaptionPublisher] = None
        self._turn = 0

    async def handle_event(self, event: dict[str, Any], agent_user_id: str) -> None:
        """Apply one `push_to_talk` custom event; events that arrive late are ignored."""
        parsed = push_to_talk_state(event, agent_user_id)
        if parsed is None:
            return
        state, seq = parsed
        if seq <= self._last_seq:
            return
        self._last_seq = seq
        if state == "start":
            # Start events are the odd numbers, so the app can count turns the same way.
            await self.press(turn=(seq + 1) // 2)
        else:
            await self.release()

    async def press(self, turn: Optional[int] = None) -> None:
        self._release_generation += 1
        if self._talking:
            return
        self._talking = True
        self._discard_reply = True
        self._turn = turn or self._turn + 1
        if self.captions:
            self.captions.end("teacher")
            self.captions.begin("learner", self._turn)
        logger.info("Learner pressed: interrupting the teacher and listening")
        await self.interrupt()
        await self._session.send_realtime_input(activity_start=types.ActivityStart())
        pre_roll, self._pre_roll = list(self._pre_roll), deque()
        for pcm in pre_roll:
            await super().simple_audio_response(pcm)

    async def release(self) -> None:
        if not self._talking:
            return
        self._release_generation += 1
        generation = self._release_generation
        await asyncio.sleep(self._release_grace)
        if generation != self._release_generation:
            return  # pressed again during the grace period: same turn
        self._talking = False
        self._discard_reply = False
        logger.info("Learner released: the teacher can answer")
        await self._session.send_realtime_input(activity_end=types.ActivityEnd())

    async def simple_audio_response(
        self, pcm: PcmData, participant: Optional[Participant] = None
    ) -> None:
        if self._talking:
            await super().simple_audio_response(pcm, participant)
            return
        self._pre_roll.append(pcm)
        while len(self._pre_roll) > 1 and sum(p.duration_ms for p in self._pre_roll) > self._pre_roll_ms:
            self._pre_roll.popleft()

    def _emit_audio_output_event(self, pcm: PcmData, response_id: str | None = None) -> None:
        if not self._discard_reply:
            super()._emit_audio_output_event(pcm, response_id)

    def _emit_user_speech_transcription(self, text: str, *, mode: Any) -> None:
        if self.captions:
            self.captions.append("learner", text)
        super()._emit_user_speech_transcription(text, mode=mode)

    def _emit_agent_speech_transcription(self, text: str, *, mode: Any) -> None:
        # Words from the turn the learner just interrupted are never shown.
        if self.captions and not self._discard_reply:
            self.captions.append("teacher", text)
        super()._emit_agent_speech_transcription(text, mode=mode)

    def _emit_agent_speech_ended(self, *args: Any, **kwargs: Any) -> None:
        if self.captions:
            self.captions.end("teacher")
        super()._emit_agent_speech_ended(*args, **kwargs)
