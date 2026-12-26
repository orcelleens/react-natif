import { CallingState, type Call } from "@stream-io/video-react-native-sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import type { AudioLessonState, AudioStatus } from "./useAudioLesson";
import { applyAgentCaption, applySpeechSegment, emptyCaptions, parseAgentCaption, turnOfEvent, type CaptionState } from "@/lib/captions";
import { streamRequest } from "@/lib/stream-api";
import { useStreamConnection } from "@/providers/StreamProvider";

interface Session {
  cancelled: boolean;
  joining: boolean;
  call?: Call;
  /** True while the talk button is held. */
  talking: boolean;
  micReady: boolean;
  /** Numbers the press/release events so the teacher can ignore late ones. */
  talkSeq: number;
  callId: string | null;
  callType: string | null;
  abort: AbortController;
  unsubscribe: (() => void)[];
}

async function leaveCall(call: Call) {
  if (call.state.callingState !== CallingState.LEFT) await call.leave();
}

/** Open or close the microphone track without renegotiating the call, so talking starts instantly. */
function applyTalking(session: Session, talking: boolean) {
  const microphone = session.call?.microphone.state;
  const tracks = [microphone?.mediaStream, microphone?.rootMediaStream].flatMap((stream) => stream?.getAudioTracks() ?? []);
  tracks.forEach((track) => { track.enabled = talking; });
}

/** The screen owns its call, including cancellation while a join is in flight. */
export function useAudioLesson(lessonId: string, language: string): AudioLessonState {
  const connect = useStreamConnection();
  const session = useRef<Session | null>(null);
  const operation = useRef<Promise<void> | null>(null);
  const [status, setStatus] = useState<AudioStatus>("idle");
  const [muted, setMuted] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [participantCount, setParticipantCount] = useState(0);
  const [callId, setCallId] = useState<string | null>(null);
  const [callType, setCallType] = useState<string | null>(null);
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [getClerkToken, setGetClerkToken] = useState<(() => Promise<string>) | null>(null);
  const [captions, setCaptions] = useState<CaptionState>(emptyCaptions);

  const dispose = useCallback((active: Session) => {
    active.cancelled = true;
    active.abort.abort();
    active.unsubscribe.forEach((fn) => fn());
    active.unsubscribe = [];
    if (active.call && !active.joining) void leaveCall(active.call).catch(() => {});
  }, []);

  useEffect(() => () => {
    if (session.current) dispose(session.current);
    session.current = null;
  }, [dispose, lessonId, language]);

  // Tab navigators can keep screens mounted after another tab is selected.
  useFocusEffect(useCallback(() => () => {
    if (session.current) {
      dispose(session.current);
      session.current = null;
      setStatus("ended");
    }
  }, [dispose]));

  const start = useCallback(() => {
    if (session.current && !session.current.cancelled) return;
    const active: Session = { cancelled: false, joining: false, talking: false, micReady: false, talkSeq: 0, abort: new AbortController(), unsubscribe: [], callId: null, callType: null };
    session.current = active;
    setStatus("loading"); setBusy(false); setError(null); setMuted(true); setCaptions(emptyCaptions); setParticipantCount(0); setParticipantIds([]); setCallId(null); setCallType(null);
    const previousOperation = operation.current;
    const task = (async () => {
      try {
        // Never overlap an earlier cancelled join with a new call.
        if (previousOperation) await previousOperation;
        if (active.cancelled) return;
        const connection = await connect();
        if (active.cancelled) return;
        setUserName(connection.user.name);
        if (!active.cancelled) setGetClerkToken(() => connection.getClerkToken);
        const info = await streamRequest<{ callId: string; callType: string }>("/api/stream/call", await connection.getClerkToken(), { lessonId, language }, active.abort.signal);
        if (active.cancelled) return;
        const call = connection.client.call(info.callType, info.callId, { reuseInstance: true });
        active.call = call;
        active.callId = info.callId;
        active.callType = info.callType;
        if (!active.cancelled) { setCallId(info.callId); setCallType(info.callType); }
        const calling = call.state.callingState$.subscribe((state) => {
          if (active.cancelled) return;
          if (state === CallingState.JOINED) setStatus("joined");
          else if (state === CallingState.OFFLINE || state === CallingState.RECONNECTING || state === CallingState.MIGRATING) setStatus("reconnecting");
          else if (state === CallingState.RECONNECTING_FAILED) { dispose(active); setParticipantCount(0); setError("Connection lost. Please try a new call."); setStatus("error"); }
          else if (state === CallingState.LEFT) { dispose(active); setParticipantCount(0); setParticipantIds([]); setStatus("ended"); }
        });
        active.unsubscribe.push(() => calling.unsubscribe());
        // Push-to-talk: the mic stays enabled for the whole call, but its track only carries sound while the button is held.
        const microphone = call.microphone.state.mediaStream$.subscribe(() => applyTalking(active, active.talking));
        active.unsubscribe.push(() => microphone.unsubscribe());
        // Captions: the teacher service sends both sides' words; Stream's closed captions show the learner's speech while they talk.
        active.unsubscribe.push(call.on("custom", (event) => {
          if (!active.cancelled) setCaptions((state) => applyAgentCaption(state, parseAgentCaption(event.custom)));
        }));
        active.unsubscribe.push(call.on("call.closed_caption", (event) => {
          const { speaker_id, text } = event.closed_caption;
          if (!active.cancelled && speaker_id === call.currentUserId) setCaptions((state) => applySpeechSegment(state, turnOfEvent(active.talkSeq), text));
        }));
        const participants = call.state.participants$.subscribe((value) => {
          if (active.cancelled) return;
          setParticipantCount(value.length);
          setParticipantIds(value.map((participant) => participant.userId).filter((id): id is string => Boolean(id)));
        });
        active.unsubscribe.push(() => participants.unsubscribe());
        setStatus("connecting");
        active.joining = true;
        try { await call.join(); } finally { active.joining = false; }
        if (active.cancelled) { await leaveCall(call).catch(() => {}); return; }
        setStatus("joined");
        try {
          await call.microphone.enable();
          applyTalking(active, false);
          active.micReady = true;
        } catch {
          if (!active.cancelled) setError("Could not open the microphone. Check microphone permission and try again.");
        }
      } catch (err) {
        if (active.cancelled) {
          if (active.call && !active.joining) await leaveCall(active.call).catch(() => {});
          return;
        }
        dispose(active);
        setStatus("error");
        setError(err instanceof Error ? err.message : "Could not join the audio lesson. Please try again.");
      }
    })();
    operation.current = task;
    void task.finally(() => { if (operation.current === task) operation.current = null; });
  }, [connect, dispose, language, lessonId]);

  const setTalking = useCallback((talking: boolean) => {
    const active = session.current;
    if (!active?.call || active.cancelled || !active.micReady || status !== "joined") return;
    if (active.talking === talking) return;
    active.talking = talking;
    applyTalking(active, talking);
    setMuted(!talking);
    // Tells the teacher to stop and listen (or to answer); it listens only while the button is held.
    active.talkSeq += 1;
    void active.call.sendCustomEvent({ type: "push_to_talk", state: talking ? "start" : "end", seq: active.talkSeq }).catch(() => {});
  }, [status]);

  const end = useCallback(() => {
    const active = session.current;
    if (!active || active.cancelled) { setStatus("ended"); return; }
    // Ending while connecting cancels the pending join; completed joins end globally.
    if (active.joining || !active.call) { dispose(active); setStatus("ended"); return; }
    setBusy(true);
    void active.call.endCall().then(() => { if (!active.cancelled) { dispose(active); setStatus("ended"); setError(null); } }).catch(() => { if (!active.cancelled) setError("Could not end the call. Please try again."); }).finally(() => { if (session.current === active) setBusy(false); });
  }, [dispose]);

  return { available: true, status, muted, busy, error, userName, participantCount, callId, callType, participantIds, getClerkToken, captions, start, setTalking, end };
}
