import { createClerkClient } from "@clerk/backend";
import { StreamClient } from "@stream-io/node-sdk";

/** This module is imported only by Expo API routes, never by client code. */
export async function authenticateStreamRequest(request: Request) {
  // Require a bearer token; never authenticate a cross-site cookie implicitly.
  if (!/^Bearer\s+\S+$/i.test(request.headers.get("authorization") ?? "")) return null;
  const secretKey = process.env.CLERK_SECRET_KEY;
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const apiKey = process.env.STREAM_API_KEY;
  const apiSecret = process.env.STREAM_API_SECRET;
  if (!secretKey || !publishableKey || !apiKey || !apiSecret) {
    throw new Error("Server credentials are not configured");
  }
  const clerk = createClerkClient({ secretKey, publishableKey });
  const auth = await clerk.authenticateRequest(request, { acceptsToken: "session_token" });
  const userId = auth.isAuthenticated ? auth.toAuth().userId : null;
  if (!userId) return null;
  const user = await clerk.users.getUser(userId);
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "Learner";
  return { stream: new StreamClient(apiKey, apiSecret), apiKey, user: { id: userId, name } };
}

export function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
