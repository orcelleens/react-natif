"""Prompt + call-data tests. No network, no credentials needed."""

from call_data import pick_lesson_data
from prompts import build_instructions, build_kickoff, language_name

SPANISH_CALL = {
    "lesson_id": "es-u1-l1",
    "language": "es",
    "lesson_title": "Greetings & Introductions",
    "lesson_subtitle": "Say hello and introduce yourself in Spanish",
    "level": "beginner",
    "goals": ["Greet someone warmly", "Share your name"],
    "vocabulary": [
        {"word": "Hola", "translation": "Hello", "pronunciation": "OH-lah"},
        "Buenos días",
    ],
    "phrases": [{"text": "¿Cómo te llamas?", "translation": "What is your name?"}],
    "ai_teacher": {
        "personaName": "Profe Luna",
        "role": "Friendly conversation coach",
        "scenario": "Meeting a new classmate",
        "openingLine": "¡Hola! ¿Cómo te llamas?",
        "coachingTips": ["Praise effort"],
    },
}


def test_teacher_always_speaks_english():
    instructions = build_instructions(SPANISH_CALL)

    assert "always speak English" in instructions
    assert "Speak only English" in instructions
    # The target language is only what is being taught.
    assert "teaching Spanish" in instructions


def test_lesson_fields_reach_the_prompt():
    instructions = build_instructions(SPANISH_CALL)

    assert "Greetings & Introductions (beginner)" in instructions
    assert "Hola (Hello), said like OH-lah" in instructions
    assert "Buenos días" in instructions
    assert "¿Cómo te llamas? (What is your name?)" in instructions
    assert "Profe Luna" in instructions
    assert "Meeting a new classmate" in instructions


def test_missing_lesson_still_produces_a_prompt():
    instructions = build_instructions({})

    assert "always speak English" in instructions
    assert "ask the student which words they would like to practise" in instructions


def test_kickoff_names_the_language_and_opening_line():
    kickoff = build_kickoff(SPANISH_CALL)

    assert "Start the lesson now." in kickoff
    assert "Spanish teacher" in kickoff
    assert "¡Hola! ¿Cómo te llamas?" in kickoff


def test_language_name_falls_back_to_the_code():
    assert language_name("fr") == "French"
    assert language_name("xx") == "xx"
    assert language_name(None) == "the target language"


def test_pick_lesson_data_keeps_known_fields_only():
    picked = pick_lesson_data({**SPANISH_CALL, "junk": 1, "level": ""})

    assert "junk" not in picked
    assert "level" not in picked
    assert picked["language"] == "es"


# Fields the app now packs into the call's custom data (src/server/agent.ts).
APP_CALL = {
    "lesson_id": "es-u1-l1",
    "language": "es",
    "language_name": "Spanish",
    "teacher_language": "English",
    "lesson_title": "Greetings & Introductions",
    "lesson_subtitle": "Say hello and introduce yourself in Spanish",
    "level": "beginner",
    "goals": ["Greet someone warmly", "Share your name"],
    "vocabulary": [{"word": "Hola", "translation": "Hello", "pronunciation": "OH-lah"}],
    "phrases": [{"text": "¿Cómo te llamas?", "translation": "What is your name?"}],
    "ai_teacher": {
        "personaName": "Sofia",
        "role": "Spanish tutor",
        "scenario": "Meeting a new classmate",
        "systemPrompt": "You are Sofia, a patient Spanish tutor for beginners.",
        "openingLine": "¡Hola! Soy Sofia.",
        "openingTranslation": "Hi! I'm Sofia.",
        "coachingTips": ["Praise effort"],
    },
}


def test_app_payload_drives_the_prompt():
    instructions = build_instructions(APP_CALL)

    # The teacher still speaks English, teaching Spanish.
    assert "always speak English" in instructions
    assert "teaching Spanish" in instructions
    assert "Greetings & Introductions (beginner)" in instructions
    assert "Hola (Hello), said like OH-lah" in instructions
    assert "¿Cómo te llamas? (What is your name?)" in instructions
    # The lesson's own teacher brief is honoured.
    assert "You are Sofia, a patient Spanish tutor for beginners." in instructions
    assert "Meeting a new classmate" in instructions


def test_app_payload_prefers_the_resolved_language_name():
    # Without language_name the code alone would read "Target language: es".
    instructions = build_instructions(APP_CALL)

    assert "Target language: Spanish" in instructions
    assert "Target language: es\n" not in instructions


def test_kickoff_uses_the_app_opening_line():
    kickoff = build_kickoff(APP_CALL)

    assert "Spanish teacher" in kickoff
    assert "¡Hola! Soy Sofia." in kickoff


def test_pick_lesson_data_keeps_the_new_fields():
    picked = pick_lesson_data(APP_CALL)

    assert picked["language_name"] == "Spanish"
    assert picked["teacher_language"] == "English"


def test_kickoff_teaches_the_first_lesson_item_and_stays_in_the_lesson():
    kickoff = build_kickoff(APP_CALL)

    first = APP_CALL["vocabulary"][0]
    assert first["word"] in kickoff
    assert "Sofia" in kickoff
    assert "Never teach other topics or switch to another language" in kickoff
    assert "with contractions" in kickoff
