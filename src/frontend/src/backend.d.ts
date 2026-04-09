import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type SessionId = string;
export interface LocationUpdate {
    latitude: number;
    longitude: number;
    timestamp: bigint;
    accuracy: number;
}
export interface backendInterface {
    createSession(): Promise<SessionId>;
    getSession(sessionId: SessionId): Promise<LocationUpdate | null>;
    listActiveSessions(): Promise<Array<SessionId>>;
    updateLocation(sessionId: SessionId, latitude: number, longitude: number, accuracy: number): Promise<boolean>;
}
