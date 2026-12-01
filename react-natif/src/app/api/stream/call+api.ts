import { getLessonById } from "@/data/lessons";
import { authenticateStreamRequest, jsonResponse } from "@/server/stream";

export async function POST(request: Request) {
  try {
    const session = await authenticateStreamRequest(request);
    if (!session) return jsonResponse({ error: "Sign in to start an audio lesson." }, 401);
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || !("lessonId" in body) || !("language" in body) || typeof body.lessonId !== "string" || typeof body.language !== "string") {
      return jsonResponse({ error: "Choose a valid lesson and language." }, 400);
    }
    const lesson = getLessonById(body.lessonId);
    if (!lesson || lesson.languageCode !== body.language) {
      return jsonResponse({ error: "The lesson does not match the selected language." }, 400);
    }
    await session.stream.upsertUsers([session.user]);
    const callId = crypto.randomUUID();
    const callType = process.env.STREAM_CALL_TYPE || "default";
    await session.stream.video.call(callType, callId).getOrCreate({
      data: {
        created_by_id: session.user.id,
        members: [{ user_id: session.user.id }],
        custom: { lesson_id: lesson.id, language: lesson.languageCode, lesson_title: lesson.title },
        settings_override: { video: { enabled: false, camera_default_on: false }, audio: { default_device: "speaker", mic_default_on: false } },
      },
      video: false,
    });
    return jsonResponse({ callId, callType });
  } catch {
    return jsonResponse({ error: "Could not create the audio lesson. Please try again." }, 503);
  }
}
