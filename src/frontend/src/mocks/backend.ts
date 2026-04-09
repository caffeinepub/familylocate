import type { backendInterface } from "../backend";

export const mockBackend: backendInterface = {
  createSession: async () => "session-abc123-demo",
  getSession: async (_sessionId: string) => ({
    latitude: 28.6139,
    longitude: 77.209,
    timestamp: BigInt(Date.now()),
    accuracy: 10,
  }),
  listActiveSessions: async () => ["session-abc123-demo"],
  updateLocation: async () => true,
};
