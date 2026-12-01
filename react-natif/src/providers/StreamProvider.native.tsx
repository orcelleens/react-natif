import { useAuth } from "@clerk/expo";
import { StreamVideoClient } from "@stream-io/video-react-native-sdk";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";

import { streamRequest, type StreamIdentity } from "@/lib/stream-api";
import type { StreamConnection } from "./StreamProvider";

const StreamContext = createContext<() => Promise<StreamConnection>>(async () => { throw new Error("Audio is unavailable."); });

/** One authenticated Stream client for the app; the lesson only owns its call. */
export function StreamProvider({ children }: { children: ReactNode }) {
  const { getToken, userId } = useAuth();
  const current = useRef<StreamConnection | null>(null);
  const pending = useRef<Promise<StreamConnection> | null>(null);
  const generation = useRef(0);
  const getTokenRef = useRef(getToken);
  useEffect(() => { getTokenRef.current = getToken; }, [getToken]);

  useEffect(() => {
    return () => {
      generation.current += 1;
      const connection = current.current;
      current.current = null;
      pending.current = null;
      if (connection) void connection.client.disconnectUser().catch(() => {});
    };
  }, [userId]);

  const connect = useCallback(async () => {
    if (!userId) throw new Error("Please sign in to start an audio lesson.");
    if (current.current) return current.current;
    if (pending.current) return pending.current;
    const version = generation.current;
    const getClerkToken = async () => {
      const token = await getTokenRef.current();
      if (!token) throw new Error("Your session expired. Please sign in again.");
      return token;
    };
    const loadIdentity = async () => streamRequest<StreamIdentity>("/api/stream/token", await getClerkToken());
    const task = (async () => {
      const identity = await loadIdentity();
      if (version !== generation.current || identity.user.id !== userId) throw new Error("Your session changed. Please try again.");
      const client = StreamVideoClient.getOrCreateInstance({
        apiKey: identity.apiKey,
        user: identity.user,
        token: identity.token,
        tokenProvider: async () => {
          const refreshed = await loadIdentity();
          if (refreshed.user.id !== userId) throw new Error("Your session changed. Please sign in again.");
          return refreshed.token;
        },
      });
      const connection = { client, user: identity.user, getClerkToken };
      current.current = connection;
      return connection;
    })();
    pending.current = task;
    try { return await task; } finally { if (pending.current === task) pending.current = null; }
  }, [userId]);

  return <StreamContext.Provider value={connect}>{children}</StreamContext.Provider>;
}

export function useStreamConnection() { return useContext(StreamContext); }
