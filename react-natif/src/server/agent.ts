import type { Lesson } from "@/types/learning";
import { getLanguageByCode } from "@/data/languages";

/** Server-only helpers shared by the agent API routes. */

/**
 * The lesson call type. `audio_room` starts in backstage and only lets admins
 * and moderators publish audio, which is why the learner joins as an admin
 * member and the server takes the room live.
 */
export const LESSON_CALL_TYPE = "audio_room";

/** The Vision Agent's user ID; matches AGENT_USER_ID in vision-agent/.env. */
export const AGENT_USER_ID = process.env.AGENT_USER_ID || "ai-teacher";
export const AGENT_USER_NAME = process.env.AGENT_USER_NAME || "Ms. Lingua";

/**
 * Stream's live captions transcribe the learner in this language. It matches
 * `teacher_language` in `buildLessonCallData`, since the learner mostly answers
 * the teacher in it. Short segments make captions appear while they are talking.
 */
export const CAPTION_TRANSCRIPTION = {
  language: "fr",
  speech_segment_config: { max_speech_caption_ms: 2500, silence_duration_ms: 400 },
} as const;

/** One of Stream's built-in call roles (user, moderator, host, admin, call_member). */
export const ADMIN_ROLE = "admin";

/**
 * The Vision Agent HTTP server. Read with an existing (non-public) name first
 * so the URL never has to ship inside the app bundle.
 */
export function agentServerUrl() {
  return (process.env.VISION_AGENT_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
}

/**
 * Everything the Python teacher needs, packed into the call's `custom` data.
 * Built on the server from the lesson record, so the client can't tamper with it.
 */
export function buildLessonCallData(lesson: Lesson) {
  const language = getLanguageByCode(lesson.languageCode);

  return {
    lesson_id: lesson.id,
    language: lesson.languageCode,
    language_name: language?.name ?? lesson.languageCode,
    // The teacher always speaks French; the language above is what it teaches.
    teacher_language: "French",
    lesson_title: lesson.title,
    lesson_subtitle: lesson.subtitle,
    level: lesson.level,
    goals: lesson.goals.map((goal) => goal.description),
    vocabulary: lesson.vocabulary.map((item) => ({
      word: item.word,
      translation: item.translation,
      pronunciation: item.pronunciation ?? null,
    })),
    phrases: lesson.phrases.map((phrase) => ({
      text: phrase.text,
      translation: phrase.translation,
      pronunciation: phrase.pronunciation ?? null,
    })),
    ai_teacher: {
      personaName: lesson.aiTeacher.personaName,
      role: lesson.aiTeacher.role,
      scenario: lesson.aiTeacher.scenario,
      systemPrompt: lesson.aiTeacher.systemPrompt,
      openingLine: lesson.aiTeacher.openingLine,
      openingTranslation: lesson.aiTeacher.openingTranslation,
      coachingTips: lesson.aiTeacher.coachingTips,
    },
  };
}

export function agentJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
