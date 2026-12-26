import { authenticateStreamRequest, jsonResponse } from "@/server/stream";
import { AGENT_USER_ID, AGENT_USER_NAME, ADMIN_ROLE, LESSON_CALL_TYPE, agentServerUrl } from "@/server/agent";

/**
 * Start or stop the Vision Agent for a lesson call.
 *
 * The app never talks to the agent server and never sees a secret: this route
 * authenticates the Clerk user, checks the caller is in the call, then proxies
 * to the Vision Agent's HTTP API.
 *
 *   POST   { callId, action: "start" }            → 201 { sessionId }
 *   POST   { callId, action: "stop", sessionId }  → 200 { stopped: true }
 *   DELETE ?callId=…&sessionId=…                  → 200 (sendBeacon / unmount)
 */
export async function POST(request: Request) {
  try {
    const session = await authenticateStreamRequest(request);
    if (!session) return jsonResponse({ error: "Sign in to use the AI teacher." }, 401);

    const body: unknown = await request.json().catch(() => null);
    const action = body && typeof body === "object" && "action" in body ? body.action : null;
    const callId = body && typeof body === "object" && "callId" in body ? body.callId : null;
    if (typeof callId !== "string" || !callId) {
      return jsonResponse({ error: "A callId is required." }, 400);
    }
    if (action !== "start" && action !== "stop") {
      return jsonResponse({ error: "action must be start or stop." }, 400);
    }

    const callType = process.env.STREAM_CALL_TYPE || LESSON_CALL_TYPE;
    const call = session.stream.video.call(callType, callId);
    if (!(await callerBelongsToCall(call, session.user.id))) {
      return jsonResponse({ error: "This call does not belong to you." }, 403);
    }

    if (action === "stop") {
      const sessionId = body && typeof body === "object" && "sessionId" in body ? body.sessionId : null;
      if (typeof sessionId !== "string" || !sessionId) {
        return jsonResponse({ error: "A sessionId is required to stop the teacher." }, 400);
      }
      await stopAgent(callId, sessionId);
      return jsonResponse({ stopped: true });
    }

    // The agent publishes audio in an audio_room: admin membership + send-audio.
    // Creating the user first keeps the member upsert valid on a fresh project.
    await session.stream.upsertUsers([{ id: AGENT_USER_ID, name: AGENT_USER_NAME }]);
    await call.updateCallMembers({
      update_members: [{ user_id: AGENT_USER_ID, role: ADMIN_ROLE }],
    });
    await call.updateUserPermissions({
      user_id: AGENT_USER_ID,
      grant_permissions: ["send-audio"],
    });

    const sessionId = await startAgent(callId, callType);
    // Live captions are a bonus: the lesson works without them.
    await call.startClosedCaptions().catch(() => {});
    return jsonResponse({ sessionId }, 201);
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : "The AI teacher is unavailable." }, 503);
  }
}

/** sendBeacon can only POST, so unmount cleanup can also use this route. */
export async function DELETE(request: Request) {
  try {
    const session = await authenticateStreamRequest(request);
    if (!session) return jsonResponse({ error: "Sign in to use the AI teacher." }, 401);
    const url = new URL(request.url);
    const callId = url.searchParams.get("callId");
    const sessionId = url.searchParams.get("sessionId");
    if (!callId || !sessionId) return jsonResponse({ error: "callId and sessionId are required." }, 400);

    const callType = process.env.STREAM_CALL_TYPE || LESSON_CALL_TYPE;
    const call = session.stream.video.call(callType, callId);
    if (!(await callerBelongsToCall(call, session.user.id))) {
      return jsonResponse({ error: "This call does not belong to you." }, 403);
    }
    await stopAgent(callId, sessionId);
    return jsonResponse({ stopped: true });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : "The AI teacher is unavailable." }, 503);
  }
}

/** Only members of the call may start or stop its teacher. */
async function callerBelongsToCall(
  call: { get: () => Promise<{ members: Array<{ user_id?: string }> }> },
  userId: string,
): Promise<boolean> {
  // StreamResponse<T> is T plus request metadata, so the body is the response.
  const response = await call.get();
  return response.members.some((member) => member.user_id === userId);
}

async function startAgent(callId: string, callType: string): Promise<string> {
  const response = await fetch(`${agentServerUrl()}/calls/${encodeURIComponent(callId)}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ call_type: callType }),
    signal: AbortSignal.timeout(15_000),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data && typeof data === "object" && "detail" in data ? data.detail : null;
    throw new Error(typeof detail === "string" ? detail : "The AI teacher could not join the call.");
  }
  if (!data || typeof data !== "object" || !("session_id" in data) || typeof data.session_id !== "string") {
    throw new Error("The AI teacher server returned an unexpected response.");
  }
  return data.session_id;
}

async function stopAgent(callId: string, sessionId: string): Promise<void> {
  const url = `${agentServerUrl()}/calls/${encodeURIComponent(callId)}/sessions/${encodeURIComponent(sessionId)}`;
  // A 404 means the teacher already left; that is a success for the caller.
  await fetch(url, { method: "DELETE", signal: AbortSignal.timeout(10_000) }).catch(() => undefined);
}
