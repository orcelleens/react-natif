"""Live captions: turn the model's transcript deltas into Stream custom events.

The app shows what the teacher says as the words arrive. Each event carries the
whole caption so far, not just the new words, so a lost or late event heals on
the next one. Deltas arrive many times a second, so they are coalesced and sent
one at a time, in order.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any, Awaitable, Callable, Literal

logger = logging.getLogger("ai-teacher.captions")

EVENT_TYPE = "caption"
SEND_INTERVAL_SECONDS = 0.12

Speaker = Literal["teacher", "learner"]
Send = Callable[[dict[str, Any]], Awaitable[None]]


class CaptionPublisher:
    """Collects caption text per speaker and publishes it through `send`."""

    def __init__(self, send: Send, interval: float = SEND_INTERVAL_SECONDS) -> None:
        self._send = send
        self._interval = interval
        self._ids: dict[str, int] = {}
        self._texts: dict[str, str] = {}
        self._open: dict[str, bool] = {}
        self._next_id = 0
        self._seq = 0
        self._pending: dict[str, dict[str, Any]] = {}
        self._wake = asyncio.Event()
        self._idle = asyncio.Event()
        self._idle.set()
        self._worker: asyncio.Task[None] | None = None

    def start(self) -> None:
        self._worker = asyncio.create_task(self._run())

    async def close(self) -> None:
        if self._worker is not None:
            self._worker.cancel()
            await asyncio.gather(self._worker, return_exceptions=True)
            self._worker = None

    async def flush(self) -> None:
        """Wait until everything queued so far has been sent."""
        await self._idle.wait()

    def begin(self, speaker: Speaker, caption_id: int) -> None:
        """Start a new caption with a known id (the learner's id is their turn number)."""
        self._ids[speaker] = caption_id
        self._texts[speaker] = ""
        self._open[speaker] = True

    def append(self, speaker: Speaker, delta: str) -> None:
        if not self._open.get(speaker):
            self._next_id += 1
            self.begin(speaker, self._next_id)
        self._texts[speaker] += delta
        text = self._texts[speaker].strip()
        if not text:
            return
        self._seq += 1
        self._pending[speaker] = {
            "type": EVENT_TYPE,
            "speaker": speaker,
            "id": self._ids[speaker],
            "seq": self._seq,
            "text": text,
        }
        self._idle.clear()
        self._wake.set()

    def end(self, speaker: Speaker) -> None:
        """The speaker's turn is over: the next text starts a new caption."""
        self._open[speaker] = False

    async def _run(self) -> None:
        while True:
            await self._wake.wait()
            self._wake.clear()
            await asyncio.sleep(self._interval)
            batch = sorted(self._pending.values(), key=lambda payload: payload["seq"])
            self._pending.clear()
            for payload in batch:
                try:
                    await self._send(payload)
                except Exception:
                    logger.exception("Could not send a caption")
            if not self._pending:
                self._idle.set()
