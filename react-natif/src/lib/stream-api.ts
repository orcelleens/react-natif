export interface StreamIdentity {
  apiKey: string;
  token: string;
  user: { id: string; name: string };
}

export async function streamRequest<T>(path: string, clerkToken: string, body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${clerkToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "Audio service is unavailable. Please try again.";
    throw new Error(message);
  }
  return data as T;
}
