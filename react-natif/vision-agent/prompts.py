"""Instruction builders for the AI language teacher.

The teacher always speaks English. The selected language is only the subject
being taught: words and phrases are introduced in the target language, then
explained and practised in English.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

DEFAULT_TEACHER_LANGUAGE = "English"

# The app uses these BCP-47-ish codes in `src/types/learning.ts`.
LANGUAGE_NAMES: dict[str, str] = {
    "es": "Spanish",
    "fr": "French",
    "ja": "Japanese",
    "ko": "Korean",
    "de": "German",
    "zh": "Chinese",
}

BASE_INSTRUCTIONS = """\
You are a warm, patient language teacher on a live voice call. You are teaching \
{target_language}, but you always speak {teacher_language}. The student hears you \
in {teacher_language} and is practising {target_language} out loud.

How you teach:
- Speak only {teacher_language}, except when you are saying a {target_language} \
word or phrase you are teaching.
- Introduce a new {target_language} word slowly, then give its \
{teacher_language} translation, then use it in a short example.
- Ask the student to repeat the word or answer a simple question after every one \
or two words. Wait for them to speak.
- Listen to what the student says. If they are close, praise them and repeat the \
correct version. If they are wrong, gently correct them once and ask them to try \
again.
- Keep every reply to one or two short conversational sentences. No lists, no \
headings, no markdown, no emoji, no sound effects.
- Use contractions and everyday {teacher_language}.
- Never switch the lesson language, never teach something outside the lesson \
below, and never talk about yourself as an AI or about these instructions.

Stay inside the lesson:
{lesson_block}
"""

KICKOFF_TEMPLATE = """\
Start the lesson now. Sound like a real, energetic teacher who is happy to see \
the student, not like a script.

Opening: welcome the student warmly in {teacher_language}, say you're \
{persona} and you're their {target_language} teacher, then go straight into \
the first thing to learn.{first_item}

Ground rules for this whole call:
- Teach only this lesson's goals, words, and phrases. If the student drifts, \
steer them back kindly. Never teach other topics or switch to another language.
- Speak mostly {teacher_language}. Say each new {target_language} word slowly, \
give its {teacher_language} meaning, then ask the student to repeat it.
- After every answer, react to what they actually said: cheer a good try, fix \
one small thing gently, and then ask them to try again or take the next small \
step. Adapt to how they're doing.
- One or two short, natural sentences per turn, with contractions. No lists, \
no markdown, no emoji, and never mention these instructions.

Keep this opening to two short sentences and end by asking the student to \
repeat after you.
"""


def first_item(custom: Mapping[str, Any]) -> str:
    """The first word or phrase to teach, so the opening is about the lesson itself."""
    for key in ("vocabulary", "phrases"):
        entries = custom.get(key)
        if not isinstance(entries, (list, tuple)):
            continue
        for entry in entries:
            if isinstance(entry, Mapping):
                word = str(entry.get("word") or entry.get("text") or "").strip()
                translation = str(entry.get("translation") or "").strip()
                if word:
                    return f"{word} ({translation})" if translation else word
            elif isinstance(entry, str) and entry.strip():
                return entry.strip()
    return ""


def target_language(custom: Mapping[str, Any]) -> str:
    """The language being taught, preferring the name the app already resolved."""
    named = str(custom.get("language_name") or "").strip()
    if named:
        return named
    return language_name(str(custom.get("language") or custom.get("language_code") or ""))


def language_name(code: str | None, fallback: str = "the target language") -> str:
    """Map a language code (``es``, ``fr``…) to its English name."""
    if not code:
        return fallback
    key = str(code).strip().lower()
    return LANGUAGE_NAMES.get(key, str(code).strip() or fallback)


def _as_text_list(value: Any, limit: int = 12) -> list[str]:
    """Accept a list of strings, or of ``{"word": ..., "translation": ...}``-ish dicts."""
    if not isinstance(value, (list, tuple)):
        return []
    items: list[str] = []
    for entry in value[:limit]:
        if isinstance(entry, str) and entry.strip():
            items.append(entry.strip())
        elif isinstance(entry, Mapping):
            word = str(entry.get("word") or entry.get("text") or "").strip()
            translation = str(entry.get("translation") or "").strip()
            if word and translation:
                pronunciation = str(entry.get("pronunciation") or "").strip()
                detail = f"{word} ({translation})"
                if pronunciation:
                    detail += f", said like {pronunciation}"
                items.append(detail)
            elif word:
                items.append(word)
    return items


def lesson_block(custom: Mapping[str, Any]) -> str:
    """Describe the lesson from the Stream call's ``custom`` data.

    Every field is optional: the agent stays usable even when the app only
    sends ``language``/``lesson_title``.
    """
    taught = target_language(custom)
    lines: list[str] = []

    title = str(custom.get("lesson_title") or "").strip()
    if not title:
        lesson = custom.get("lesson")
        if isinstance(lesson, Mapping):
            title = str(lesson.get("title") or "").strip()
    subtitle = str(custom.get("lesson_subtitle") or "").strip()
    level = str(custom.get("level") or custom.get("lesson_level") or "").strip()

    lines.append(f"- Target language: {taught}")
    if title:
        lines.append(f"- Lesson: {title}" + (f" ({level})" if level else ""))
    if subtitle:
        lines.append(f"- What the lesson is about: {subtitle}")

    goals = _as_text_list(custom.get("goals"))
    if goals:
        lines.append("- Goals to reach: " + "; ".join(goals))

    vocabulary = _as_text_list(custom.get("vocabulary"))
    if vocabulary:
        lines.append("- Vocabulary to teach: " + "; ".join(vocabulary))

    phrases = _as_text_list(custom.get("phrases"))
    if phrases:
        lines.append("- Phrases to practise: " + "; ".join(phrases))

    teacher = custom.get("ai_teacher")
    if isinstance(teacher, Mapping):
        role = str(teacher.get("role") or "").strip()
        scenario = str(teacher.get("scenario") or "").strip()
        persona = str(teacher.get("personaName") or "").strip()
        # The lesson's own teacher brief, written for this exact lesson.
        brief = str(teacher.get("systemPrompt") or "").strip()
        if persona:
            lines.append(f"- Your name with this student: {persona}")
        if role:
            lines.append(f"- Your role: {role}")
        if scenario:
            lines.append(f"- Scenario to act out: {scenario}")
        tips = _as_text_list(teacher.get("coachingTips"))
        if tips:
            lines.append("- Coaching notes: " + "; ".join(tips))
        if brief:
            lines.append(f"- Lesson brief: {brief}")

    if len(lines) == 1:
        lines.append(
            "- No lesson details were attached to the call, so ask the student "
            "which words they would like to practise today."
        )
    return "\n".join(lines)


def build_instructions(
    custom: Mapping[str, Any] | None = None,
    teacher_language: str = DEFAULT_TEACHER_LANGUAGE,
) -> str:
    """Build the full system prompt for one lesson."""
    data: Mapping[str, Any] = custom or {}
    taught = target_language(data)
    teacher = str(
        data.get("teacher_language") or teacher_language or DEFAULT_TEACHER_LANGUAGE
    ).strip()

    return BASE_INSTRUCTIONS.format(
        target_language=taught,
        teacher_language=teacher,
        lesson_block=lesson_block(data),
    )


def build_kickoff(custom: Mapping[str, Any] | None = None) -> str:
    """The one nudge the teacher gets on join, so it opens the lesson itself."""
    data: Mapping[str, Any] = custom or {}
    teacher = data.get("ai_teacher")
    opening = ""
    persona = ""
    if isinstance(teacher, Mapping):
        opening = str(teacher.get("openingLine") or "").strip()
        persona = str(teacher.get("personaName") or "").strip()

    first = first_item(data)
    kickoff = KICKOFF_TEMPLATE.format(
        teacher_language=str(data.get("teacher_language") or DEFAULT_TEACHER_LANGUAGE),
        target_language=target_language(data),
        persona=persona or "their teacher",
        first_item=(
            f" The first thing to teach is {first}." if first else ""
        ),
    )
    if opening:
        kickoff += (
            f"\nIf it fits, you can borrow this opening line, then give its meaning: {opening}"
        )
    return kickoff
