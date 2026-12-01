import { createContext, useContext, type ReactNode } from "react";

import type { StreamVideoClient } from "@stream-io/video-react-native-sdk";

export interface StreamConnection {
  client: StreamVideoClient;
  user: { id: string; name: string };
  getClerkToken: () => Promise<string>;
}

export const StreamContext = createContext<() => Promise<StreamConnection>>(async () => {
  throw new Error("Audio lessons require the native development build.");
});

/** Web does not load the native WebRTC SDK. */
export function StreamProvider({ children }: { children: ReactNode }) {
  return <StreamContext.Provider value={async () => { throw new Error("Audio lessons are available in the native development build."); }}>{children}</StreamContext.Provider>;
}

export function useStreamConnection() {
  return useContext(StreamContext);
}
