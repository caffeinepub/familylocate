export interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface SessionData {
  sessionId: string;
  location: LocationUpdate | null;
  isActive: boolean;
  lastSeen: number | null;
}
