import { useCallback, useEffect, useRef, useState } from "react";

import { streamRequest } from "@/lib/stream-api";
import type { AgentStatus, TeacherAgentOptions, TeacherAgentState } from "./useTeacherAgent";

interface Session {
  cancelled: boolean;
  callId: string;
  abort: AbortController;
  sessionId: string | null;
}

/**
 * Starts the Vision Agent when the learner joins and stops it when the call
 * ends or the screen unmounts. Secrets stay on the server: the only thing this
 * hook talks to is /api/agent-session.
 */
export function useTeacherAgent({
  callId,
  callType,
  agentUserId,
  joined,
  participantIds,
  getClerkToken,
}: TeacherAgentOptions): TeacherAgentState {
  const session = useRef<Session | null>(null);
  const [status, setStatus] = useState<AgentStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reconnectKey, setReconnectKey] = useState(0);
  const participantIdsRef = useRef(participantIds);
  useEffect(() => {
    participantIdsRef.current = participantIds;
  }, [participantIds]);

  // Detecting the teacher in the participant list confirms the session landed,
  // even before it has produced audio.
  const agentInCall = participantIds.includes(agentUserId);

  useEffect(() => {
    if (!joined || !callId || !callType || session.current) return;

    const active: Session = { cancelled: false, callId, abort: new AbortController(), sessionId: null };
    session.current = active;
    setStatus("connecting");
    setError(null);

    void (async () => {
      try {
        const result = await streamRequest<{ sessionId: string }>(
          "/api/agent-session",
          await getClerkToken(),
          { action: "start", callId },
          active.abort.signal,
        );
        if (active.cancelled) {
          // The learner left while the teacher was starting: take it back down.
          if (result.sessionId) {
            void stopAgent(callId, result.sessionId, getClerkToken).catch(() => {});
          }
          return;
        }
        active.sessionId = result.sessionId;
        setStatus("connected");
      } catch (cause) {
        if (active.cancelled) return;
        active.sessionId = null;
        setStatus("failed");
        setError(cause instanceof Error ? cause.message : "The AI teacher could not join.");
      }
    })();

    return () => {
      active.cancelled = true;
      active.abort.abort();
      session.current = null;
      // Stop the agent on unmount / when the lesson changes.
      if (active.sessionId) {
        void stopAgent(callId, active.sessionId, getClerkToken).catch(() => {});
      }
    };
  }, [callId, callType, joined, reconnectKey, getClerkToken]);

  const retry = useCallback(() => {
    const active = session.current;
    if (active) {
      active.cancelled = true;
      active.abort.abort();
      if (active.sessionId) void stopAgent(active.callId, active.sessionId, getClerkToken).catch(() => {});
      session.current = null;
    }
    setStatus("idle");
    setError(null);
    setReconnectKey((key) => key + 1);
  }, [getClerkToken]);

  const connected = status === "connected" || agentInCall;
  return { status: connected && status !== "failed" ? "connected" : status, error, connected, retry };
}

/** Best-effort stop; a 404 means the teacher already left. */
async function stopAgent(callId: string, sessionId: string, getClerkToken: () => Promise<string>) {
  if (typeof fetch !== "function") return;
  const token = await getClerkToken();
  await fetch(
    `/api/agent-session?callId=${encodeURIComponent(callId)}&sessionId=${encodeURIComponent(sessionId)}`,
    { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
  );
}
