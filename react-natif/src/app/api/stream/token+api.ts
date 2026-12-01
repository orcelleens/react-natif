import { authenticateStreamRequest, jsonResponse } from "@/server/stream";

export async function POST(request: Request) {
  try {
    const session = await authenticateStreamRequest(request);
    if (!session) return jsonResponse({ error: "Sign in to start an audio lesson." }, 401);
    await session.stream.upsertUsers([session.user]);
    const token = session.stream.generateUserToken({ user_id: session.user.id, validity_in_seconds: 3600 });
    return jsonResponse({ apiKey: session.apiKey, user: session.user, token });
  } catch {
    return jsonResponse({ error: "Could not authenticate audio. Check the server configuration and try again." }, 503);
  }
}
