"""Audio gate for the teacher's call.

Lessons are one learner + one teacher, so overlapping-speaker arbitration is not
needed. The SDK's default `FirstSpeakerWinsFilter` downloads a Silero VAD model
on startup to do that arbitration; this pass-through keeps startup offline and
deterministic. If a call ever has several learners talking at once, drop
`multi_speaker_filter=` from the Agent and the built-in filter takes over.
"""

from __future__ import annotations

from typing import Optional

from getstream.video.rtc.track_util import PcmData
from vision_agents.core.edge.types import Participant
from vision_agents.core.utils.audio_filter import AudioFilter


class LearnerAudioFilter(AudioFilter):
    """Forward every chunk of learner speech to the realtime model."""

    async def process_audio(
        self, pcm: PcmData, participant: Participant
    ) -> Optional[PcmData]:
        return pcm

    def clear(self, participant: Optional[Participant] = None) -> None:
        return None
