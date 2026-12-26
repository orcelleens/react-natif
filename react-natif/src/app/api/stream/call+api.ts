import { getLessonById } from "@/data/lessons";
import {
  ADMIN_ROLE,
  AGENT_USER_ID,
  AGENT_USER_NAME,
  CAPTION_TRANSCRIPTION,
  LESSON_CALL_TYPE,
  buildLessonCallData,
} from "@/server/agent";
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

    const callType = process.env.STREAM_CALL_TYPE || LESSON_CALL_TYPE;
    // Call members must already exist, so create the teacher user alongside the learner.
    // The learner keeps a normal app role; "admin" only applies inside this call.
    await session.stream.upsertUsers([session.user, { id: AGENT_USER_ID, name: AGENT_USER_NAME }]);

    const callId = crypto.randomUUID();
    const call = session.stream.video.call(callType, callId);
    await call.getOrCreate({
      data: {
        created_by_id: session.user.id,
        // The teacher joins later as a member so it can publish into the room.
        members: [{ user_id: session.user.id, role: ADMIN_ROLE }, { user_id: AGENT_USER_ID, role: ADMIN_ROLE }],
        // The Vision Agent reads this on join — see vision-agent/call_data.py.
        custom: buildLessonCallData(lesson),
        // Audio only: the call is created with video: false and the app never publishes a camera.
        // Don't send a video override: Stream rejects it unless it also has a target_resolution.
        settings_override: { audio: { default_device: "speaker", mic_default_on: false }, transcription: CAPTION_TRANSCRIPTION },
      },
      video: false,
    });

    // audio_room starts in backstage; going live is what admits the teacher and
    // lets both sides publish. Only an admin (the learner) can do this.
    try {
      await call.goLive();
    } catch {
      // A call type without backstage is already live — nothing to do.
    }

    return jsonResponse({ callId, callType });
  } catch {
    return jsonResponse({ error: "Could not create the audio lesson. Please try again." }, 503);
  }
}
