export type AgentStatus = "idle" | "connecting" | "connected" | "failed";

export interface TeacherAgentState {
  status: AgentStatus;
  error: string | null;
  /** True once the teacher is in the call or its session is running. */
  connected: boolean;
  retry: () => void;
}

export interface TeacherAgentOptions {
  callId: string | null;
  callType: string | null;
  /** The teacher's user ID, so we can detect it in the participant list. */
  agentUserId: string;
  /** Set once the learner's own call is joined. */
  joined: boolean;
  /** Participant IDs currently in the call. */
  participantIds: string[];
  getClerkToken: () => Promise<string>;
}

/** Web fallback: the agent is only wired up in the native build. */
export function useTeacherAgent(_options: TeacherAgentOptions): TeacherAgentState {
  return { status: "idle", error: null, connected: false, retry: () => {} };
}
