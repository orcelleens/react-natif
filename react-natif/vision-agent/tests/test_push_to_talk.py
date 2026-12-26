"""Push-to-talk tests. No network: Gemini's session is replaced by a recorder."""

import asyncio

import numpy as np
import pytest
from getstream.video.rtc.track_util import PcmData
from google.genai import types

from push_to_talk import PushToTalkRealtime, push_to_talk_state


class FakeSession:
    def __init__(self):
        self.sent = []

    async def send_realtime_input(self, **kwargs):
        self.sent.append(kwargs)


class FakeOutput:
    def __init__(self):
        self.events = []

    def send_nowait(self, event):
        self.events.append(event)

    def clear(self):
        self.events.clear()


def chunk(value: int = 1) -> PcmData:
    return PcmData(samples=np.full(320, value, dtype=np.int16), sample_rate=16000, format="s16")


def kinds(session: FakeSession) -> list[str]:
    return [next(iter(item)) for item in session.sent]


def make(release_grace: float = 0.0) -> PushToTalkRealtime:
    model = PushToTalkRealtime(api_key="test", release_grace=release_grace, pre_roll_ms=100)
    model._real_session = FakeSession()
    model._output = FakeOutput()
    model._on_connected(session_config={}, capabilities=[])
    return model


@pytest.fixture
async def llm():
    return make()


async def test_audio_is_dropped_while_the_button_is_up(llm):
    await llm.simple_audio_response(chunk())
    assert llm._real_session.sent == []


async def test_press_sends_activity_start_then_the_pre_roll_then_live_audio(llm):
    await llm.simple_audio_response(chunk(1))
    await llm.press()
    await llm.simple_audio_response(chunk(2))

    assert kinds(llm._real_session) == ["activity_start", "audio", "audio"]
    assert isinstance(llm._real_session.sent[0]["activity_start"], types.ActivityStart)


async def test_pre_roll_keeps_only_the_most_recent_audio(llm):
    for _ in range(10):
        await llm.simple_audio_response(chunk())
    await llm.press()

    # 100 ms of pre-roll at 20 ms per chunk is five chunks.
    assert kinds(llm._real_session) == ["activity_start"] + ["audio"] * 5


async def test_release_sends_activity_end_and_stops_forwarding_audio(llm):
    await llm.press()
    await llm.release()
    await llm.simple_audio_response(chunk())

    assert kinds(llm._real_session) == ["activity_start", "activity_end"]


async def test_press_cuts_off_the_teachers_voice_until_the_reply_starts(llm):
    await llm.press()
    llm._emit_audio_output_event(chunk())
    assert llm._output.events == []

    await llm.release()
    llm._emit_audio_output_event(chunk())
    assert len(llm._output.events) == 1


async def test_repeated_press_is_one_turn(llm):
    await llm.press()
    await llm.press()
    await llm.release()
    await llm.release()

    assert kinds(llm._real_session) == ["activity_start", "activity_end"]


async def test_a_press_during_the_release_grace_keeps_the_same_turn():
    llm = make(release_grace=0.05)

    await llm.press()
    release = asyncio.create_task(llm.release())
    await asyncio.sleep(0.01)
    await llm.press()
    await release

    assert kinds(llm._real_session) == ["activity_start"]


def test_state_is_read_from_the_custom_event():
    event = {"type": "custom", "user": {"id": "learner"}, "custom": {"type": "push_to_talk", "state": "start", "seq": 4}}
    assert push_to_talk_state(event, agent_user_id="ai-teacher") == ("start", 4)


@pytest.mark.parametrize(
    "event",
    [
        {"custom": {"type": "something_else", "state": "start", "seq": 1}},
        {"custom": {"type": "push_to_talk", "state": "dance", "seq": 1}},
        {"custom": {"type": "push_to_talk", "state": "start"}},
        {"user": {"id": "ai-teacher"}, "custom": {"type": "push_to_talk", "state": "start", "seq": 1}},
        {},
    ],
)
def test_other_events_are_ignored(event):
    assert push_to_talk_state(event, agent_user_id="ai-teacher") is None


class CaptionRecorder:
    def __init__(self):
        self.calls = []

    def begin(self, speaker, caption_id):
        self.calls.append(("begin", speaker, caption_id))

    def append(self, speaker, text):
        self.calls.append(("append", speaker, text))

    def end(self, speaker):
        self.calls.append(("end", speaker))


def captioned(llm):
    llm.captions = CaptionRecorder()
    return llm.captions


async def test_the_teachers_words_are_captioned_as_they_arrive(llm):
    captions = captioned(llm)
    llm._emit_agent_speech_transcription("Bonjour", mode="delta")

    assert captions.calls == [("append", "teacher", "Bonjour")]


async def test_the_end_of_the_teachers_turn_closes_her_caption(llm):
    captions = captioned(llm)
    llm._emit_agent_speech_ended()

    assert captions.calls == [("end", "teacher")]


async def test_pressing_closes_the_teachers_caption_and_opens_the_learners_turn(llm):
    captions = captioned(llm)
    await llm.press(turn=3)

    assert captions.calls == [("end", "teacher"), ("begin", "learner", 3)]


async def test_the_learners_transcript_is_captioned(llm):
    captions = captioned(llm)
    llm._emit_user_speech_transcription("Je voudrais un café", mode="delta")

    assert captions.calls == [("append", "learner", "Je voudrais un café")]


async def test_the_teachers_old_words_are_not_captioned_after_a_press(llm):
    captions = captioned(llm)
    await llm.press(turn=1)
    captions.calls.clear()
    llm._emit_agent_speech_transcription("stale words", mode="delta")

    assert captions.calls == []


async def test_a_turn_number_comes_from_the_event_sequence(llm):
    captions = captioned(llm)
    await llm.handle_event(
        {"user": {"id": "learner"}, "custom": {"type": "push_to_talk", "state": "start", "seq": 5}},
        agent_user_id="ai-teacher",
    )

    assert ("begin", "learner", 3) in captions.calls
