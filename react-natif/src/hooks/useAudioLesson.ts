import { emptyCaptions, type CaptionState } from "@/lib/captions";

export type AudioStatus = "idle" | "loading" | "connecting" | "joined" | "reconnecting" | "error" | "ended";
export interface AudioLessonState {
  status: AudioStatus;
  available: boolean;
  muted: boolean;
  busy: boolean;
  error: string | null;
  userName: string | null;
  participantCount: number;
  /** Set once the Stream call exists; the agent route needs both. */
  callId: string | null;
  callType: string | null;
  /** Participant user IDs, so the screen can spot the AI teacher. */
  participantIds: string[];
  /** Clerk token getter for the agent API route; null until the call exists. */
  getClerkToken: (() => Promise<string>) | null;
  /** What the teacher and the learner are saying, as it is said. */
  captions: CaptionState;
  start: () => void;
  /** Push-to-talk: true while the learner holds the talk button. */
  setTalking: (talking: boolean) => void;
  end: () => void;
}

/** Web fallback: Stream's React Native WebRTC module requires a native build. */
export function useAudioLesson(_lessonId: string, _language: string): AudioLessonState {
  return { available: false, status: "error", muted: true, busy: false, error: "Audio lessons require the native development build.", userName: null, participantCount: 0, callId: null, callType: null, participantIds: [], getClerkToken: null, captions: emptyCaptions, start: () => {}, setTalking: () => {}, end: () => {} };
}
