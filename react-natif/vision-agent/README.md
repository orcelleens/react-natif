# vision-agent — the AI language teacher

A voice-only [Vision Agents](https://visionagents.ai) service. It joins the same
Stream call as the learner and teaches the lesson the app attached to that call.

- **Transport:** Stream Edge (`getstream.Edge()`)
- **Model:** a realtime speech-to-speech model — OpenAI Realtime or Gemini Live
  (see `LLM_PROVIDER` below)
- **Language of instruction:** English. The selected language (`es`, `fr`, `ja`,
  `ko`, `de`, `zh`) is what gets taught, not what the teacher speaks.

## Quick start

Use the block for your shell. The only difference is where the virtualenv puts
its executables: `bin/` on macOS/Linux, `Scripts\` on Windows.

**macOS / Linux (bash, zsh)**

```bash
cd vision-agent
cp .env.example .env                  # git-ignored
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python agent.py serve --host 0.0.0.0 --port 8000
```

**Windows (PowerShell)**

```powershell
cd vision-agent
Copy-Item .env.example .env           # git-ignored
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python agent.py serve --host 0.0.0.0 --port 8000
```

Then fill in `STREAM_API_KEY`, `STREAM_API_SECRET` and `GEMINI_API_KEY` in
`.env`. Only those three values are required — everything else has a working
default.

> **Windows gotchas**
> - Use `.venv\Scripts\`, not `.venv/bin/` — `bin/` only exists on Unix.
> - `&&` does not work in older PowerShell 5.1; run each line separately, or
>   use `;` / the `.venv\Scripts\Activate.ps1` activation script.
> - If `.venv\Scripts\pip.exe` is missing, re-run `python -m venv .venv`; add
>   `--upgrade-deps` to refresh pip/setuptools at the same time.
> - Run the commands from `react-natif\vision-agent`, the folder that holds
>   `agent.py` and `.env`. Running them from the repo root fails the same way.
> - If PowerShell blocks the activation script, run
>   `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first.

## Picking the model

**Gemini Live (Google AI Studio) is the default.** To use OpenAI Realtime
instead, set `LLM_PROVIDER=openai` and fill in `OPENAI_API_KEY`. The two
providers are not interchangeable: a Google AI Studio key only works with
`gemini`, an OpenAI key only with `openai`.

| `LLM_PROVIDER` | key | default model | default voice |
| --- | --- | --- | --- |
| `gemini` *(default)* | `GEMINI_API_KEY` (AI Studio) | `gemini-3.1-flash-live-preview` | `Leda` |
| `openai` | `OPENAI_API_KEY` | `gpt-realtime` | `marin` |

```bash
# vision-agent/.env — Gemini (recommended)
GEMINI_API_KEY=your-ai-studio-key

# vision-agent/.env — OpenAI instead
LLM_PROVIDER=openai
OPENAI_API_KEY=your-openai-key
```

Values already in the process environment win over the file, so a deployment can
inject secrets without touching disk.

## What travels with the call

The app builds this **on the server** (`src/server/agent.ts`) and stores it as
the Stream call's `custom` data. On join the agent reads it and turns it into the
teacher's system prompt, so one deployment serves every language and lesson.

| field | used for |
| --- | --- |
| `language`, `language_name` | which language is being taught |
| `teacher_language` | defaults to English, never required |
| `lesson_title`, `lesson_subtitle`, `level` | lesson framing |
| `goals` | what the learner must be able to do |
| `vocabulary`, `phrases` | words to teach, `{word, translation, pronunciation}` |
| `ai_teacher` | persona, role, scenario, `systemPrompt` brief, opening line, coaching tips |

## Setup and run

Already covered in [Quick start](#quick-start): create `.env`, install into
`.venv`, then run `agent.py serve`.

Values already exported in your shell win over `.env`, so a deployment can
inject secrets without touching disk. `.env` itself is git-ignored.

```bash
# macOS / Linux
.venv/bin/python agent.py serve --host 0.0.0.0 --port 8000
.venv/bin/python agent.py run --call-id <call id> --no-demo
```

```powershell
# Windows (PowerShell)
.venv\Scripts\python agent.py serve --host 0.0.0.0 --port 8000
.venv\Scripts\python agent.py run --call-id <call id> --no-demo
```

Open <http://127.0.0.1:8000/docs> for the generated API docs.

Set `VISION_AGENT_URL` in the app's environment to wherever this runs
(defaults to `http://127.0.0.1:8000`). It has no `EXPO_PUBLIC_` prefix, so it
stays server-side and never ships in the app bundle.

## How the app drives it

```txt
learner joins the call            useAudioLesson → status "joined"
        │
        ├── POST /api/agent-session {action:"start", callId}
        │      · Clerk-authenticated, caller must be a call member
        │      · grants ai-teacher "audio_room-admin" + send-audio
        │      · proxies to POST {VISION_AGENT_URL}/calls/{callId}/sessions
        │      · returns { sessionId }
        │
        └── on end call / screen unmount
               DELETE /api/agent-session?callId=…&sessionId=…
                      → proxies to DELETE …/sessions/{sessionId}
```

The app never talks to this server directly and never holds a secret: the only
route it touches is the Expo API route, which authenticates the Clerk user.

The screen shows the agent's state as `idle → connecting → connected | failed`
(`src/hooks/useTeacherAgent.ts`), with a retry button on `failed`.

## Lifecycle

`agent.py` follows the SDK's documented shape exactly:

```python
call = await agent.create_call(call_type, call_id)      # syncs call.custom_data
agent.llm.set_instructions(build_instructions(lesson))  # before connecting
await ensure_can_publish_audio(call, ...)               # admin + send-audio + go live
async with agent.join(call):
    await agent.simple_response(text=build_kickoff(lesson))
    await agent.finish()                                # blocks until the call ends
```

In an `audio_room` the room starts in **backstage** and only admins/moderators may
publish, so the agent adds itself as an admin member, grants itself `send-audio`,
and takes the room live before joining. Each step is best-effort, so the same
service also works on call types without backstage.

## Tests

```bash
.venv/bin/pytest              # macOS / Linux
.venv\Scripts\pytest           # Windows
```

Covers prompt building and call-data parsing only — no network, no credentials.
