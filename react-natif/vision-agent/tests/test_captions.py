"""Caption publisher tests. No network: sending is replaced by a recorder."""

import asyncio

import pytest

from captions import CaptionPublisher


class Recorder:
    def __init__(self):
        self.sent: list[dict] = []

    async def __call__(self, payload: dict) -> None:
        self.sent.append(payload)


async def settle(publisher: CaptionPublisher) -> None:
    await publisher.flush()


@pytest.fixture
async def captions():
    recorder = Recorder()
    publisher = CaptionPublisher(recorder, interval=0.0)
    publisher.recorder = recorder
    publisher.start()
    yield publisher
    await publisher.close()


async def test_deltas_become_one_growing_caption(captions):
    captions.append("teacher", " Hey")
    captions.append("teacher", " there!")
    await settle(captions)

    last = captions.recorder.sent[-1]
    assert last["type"] == "caption"
    assert last["speaker"] == "teacher"
    assert last["text"] == "Hey there!"


async def test_ending_an_utterance_makes_the_next_text_a_new_caption(captions):
    captions.append("teacher", "Bonjour.")
    await settle(captions)
    captions.end("teacher")
    captions.append("teacher", "Répète après moi.")
    await settle(captions)

    first, second = captions.recorder.sent[0], captions.recorder.sent[-1]
    assert first["id"] != second["id"]
    assert second["text"] == "Répète après moi."


async def test_the_learner_caption_uses_the_turn_number_as_its_id(captions):
    captions.begin("learner", 3)
    captions.append("learner", "Je voudrais un café")
    await settle(captions)

    assert captions.recorder.sent[-1]["id"] == 3
    assert captions.recorder.sent[-1]["speaker"] == "learner"


async def test_sequence_numbers_only_grow(captions):
    for word in ("a", "b", "c"):
        captions.append("teacher", word)
        await settle(captions)
        await asyncio.sleep(0)

    seqs = [payload["seq"] for payload in captions.recorder.sent]
    assert seqs == sorted(seqs) and len(set(seqs)) == len(seqs)


async def test_fast_deltas_are_coalesced_into_fewer_sends():
    recorder = Recorder()
    publisher = CaptionPublisher(recorder, interval=0.05)
    publisher.start()
    for word in "one two three four five six".split():
        publisher.append("teacher", f" {word}")
    await publisher.flush()
    await publisher.close()

    assert len(recorder.sent) < 6
    assert recorder.sent[-1]["text"] == "one two three four five six"


async def test_a_failed_send_does_not_stop_later_captions():
    calls = []

    async def flaky(payload: dict) -> None:
        calls.append(payload)
        if len(calls) == 1:
            raise RuntimeError("network")

    publisher = CaptionPublisher(flaky, interval=0.0)
    publisher.start()
    publisher.append("teacher", "one")
    await publisher.flush()
    publisher.append("teacher", " two")
    await publisher.flush()
    await publisher.close()

    assert calls[-1]["text"] == "one two"


async def test_blank_text_is_not_published(captions):
    captions.append("teacher", "   ")
    await settle(captions)

    assert captions.recorder.sent == []
