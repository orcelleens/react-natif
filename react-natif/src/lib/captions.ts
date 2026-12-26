/**
 * Live captions for the audio lesson.
 *
 * Two sources feed them:
 *  - the AI teacher service sends the teacher's words as they are spoken, and
 *    the learner's words once the turn is over (Stream custom events);
 *  - Stream's closed captions show what the learner says while they are still
 *    talking. The teacher service's text replaces them when it arrives, since
 *    it is more accurate.
 */

export type CaptionSpeaker = "teacher" | "learner";

export interface Caption {
  speaker: CaptionSpeaker;
  /** A teacher sentence number, or the learner's turn number. */
  id: number;
  text: string;
  /** Orders updates of the same caption. */
  seq: number;
  /** True when the text comes from the teacher service rather than live speech recognition. */
  fromAgent: boolean;
}

export interface CaptionState {
  teacher: Caption | null;
  learner: Caption | null;
}

export const emptyCaptions: CaptionState = { teacher: null, learner: null };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Reads a `caption` custom event sent by the teacher service; anything else is null. */
export function parseAgentCaption(custom: unknown): Caption | null {
  if (!isRecord(custom) || custom.type !== "caption") return null;
  const { speaker, id, seq, text } = custom;
  if (speaker !== "teacher" && speaker !== "learner") return null;
  if (typeof id !== "number" || typeof seq !== "number" || typeof text !== "string" || !text.trim()) return null;
  return { speaker, id, seq, text, fromAgent: true };
}

/** Applies a caption from the teacher service. Older updates are ignored. */
export function applyAgentCaption(state: CaptionState, caption: Caption | null): CaptionState {
  if (!caption) return state;
  const current = state[caption.speaker];
  if (current && (caption.id < current.id || (caption.id === current.id && caption.seq <= current.seq))) return state;
  return { ...state, [caption.speaker]: caption };
}

/** Adds a piece of the learner's live speech for the given turn. */
export function applySpeechSegment(state: CaptionState, turn: number, text: string): CaptionState {
  const segment = text.trim();
  const current = state.learner;
  if (turn < 1 || !segment) return state;
  if (current && (current.id > turn || (current.id === turn && current.fromAgent))) return state;
  const joined = current && current.id === turn ? `${current.text} ${segment}` : segment;
  return { ...state, learner: { speaker: "learner", id: turn, text: joined, seq: 0, fromAgent: false } };
}

/** Press events are odd numbers and releases are even, so two events make one turn. */
export function turnOfEvent(sequence: number): number {
  return Math.ceil(sequence / 2);
}

/** Keeps a long caption readable: only its most recent words, cut on a word boundary. */
export function captionTail(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const tail = text.slice(-maxLength);
  const startsAtWord = text[text.length - maxLength - 1] === " ";
  const firstSpace = tail.indexOf(" ");
  const words = startsAtWord || firstSpace === -1 ? tail : tail.slice(firstSpace + 1);
  return `… ${words.trim()}`;
}
