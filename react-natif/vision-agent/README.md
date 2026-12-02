# vision-agent — the AI language teacher

A voice-only [Vision Agents](https://visionagents.ai) service. It joins the same
Stream call as the learner and teaches the lesson the app attached to that call.

- **Transport:** Stream Edge (`getstream.Edge()`)
- **Model:** OpenAI Realtime (`openai.Realtime(...)`, `send_video=False`)
- **Language of instruction:** English. The selected language (`es`, `fr`, `ja`,
  `ko`, `de`, `zh`) is what gets taught, not what the teacher speaks.

## What travels with the call

The app creates the call with a `custom` object (see
`src/app/api/stream/call+api.ts`). On join the agent reads it and turns it into
the teacher's system prompt:

| field | used for |
| --- | --- |
| `language` | which language is being taught |
| `teacher_language` | defaults to English, never required |
| `lesson_title`, `lesson_subtitle`, `level` | lesson framing |
| `goals` | what the learner must be able to do |
| `vocabulary`, `phrases` | words to teach, `{word, translation}` or plain strings |
| `ai_teacher` | persona name, role, scenario, opening line, coaching tips |

Nothing lesson-specific is stored in this service, so one deployment serves every
language and lesson.

## Setup

The parent `.env` already holds `STREAM_API_KEY` / `STREAM_API_SECRET`; this
service reuses them. Add the OpenAI key:

```bash
cp vision-agent/.env.example vision-agent/.env
# then set OPENAI_API_KEY=sk-...
```

`vision-agent/.env` overrides the parent file, and it is git-ignored.

Install (from `vision-agent/`):

```bash
python -m venv .venv
.venv/bin/pip install -e .
```

## Run

```bash
# HTTP server the app's API routes call
.venv/bin/python agent.py serve --host 0.0.0.0 --port 8000

# or join one call by hand
.venv/bin/python agent.py run --call-id <call id> --no-demo
```

Open <http://127.0.0.1:8000/docs> for the generated API docs.

Endpoints used by the app:

| method | path |
| --- | --- |
| `POST` | `/calls/{call_id}/sessions` — start the teacher |
| `DELETE` | `/calls/{call_id}/sessions/{session_id}` — stop it |
| `GET` | `/health`, `/ready` |

## Lifecycle

`agent.py` follows the SDK's documented shape exactly:

```python
call = await agent.create_call(call_type, call_id)   # syncs call.custom_data
agent.llm.set_instructions(build_instructions(lesson))  # before connecting
async with agent.join(call):
    await agent.simple_response(text=build_kickoff(lesson))
    await agent.finish()                             # blocks until the call ends
```

`join()` cleans up on exit; cancelling the session (what the app's stop route
does) cancels `finish()`, which closes the agent as well.

## Tests

```bash
.venv/bin/pytest
```

The tests cover prompt building and call-data parsing only — no network calls.
