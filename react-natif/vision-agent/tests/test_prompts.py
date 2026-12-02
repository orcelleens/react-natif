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
