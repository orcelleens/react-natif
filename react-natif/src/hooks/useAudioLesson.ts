export type AudioStatus = "idle" | "loading" | "connecting" | "joined" | "reconnecting" | "error" | "ended";
export interface AudioLessonState {
  status: AudioStatus;
  available: boolean;
  muted: boolean;
  busy: boolean;
  error: string | null;
  userName: string | null;
  participantCount: number;
  start: () => void;
  toggleMute: () => void;
  end: () => void;
}

/** Web fallback: Stream's React Native WebRTC module requires a native build. */
export function useAudioLesson(_lessonId: string, _language: string): AudioLessonState {
  return { available: false, status: "error", muted: true, busy: false, error: "Audio lessons require the native development build.", userName: null, participantCount: 0, start: () => {}, toggleMute: () => {}, end: () => {} };
}
