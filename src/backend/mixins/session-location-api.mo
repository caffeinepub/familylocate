import Types "../types/session-location";
import SessionLib "../lib/session-location";
import Map "mo:core/Map";

mixin (sessions : Map.Map<Types.SessionId, Types.Session>, counter : { var value : Nat }) {

  /// Create a new tracking session; returns the unique session ID
  public func createSession() : async Types.SessionId {
    SessionLib.createSession(sessions, counter)
  };

  /// Receive a location update from the share page; returns false if session not found
  public func updateLocation(
    sessionId : Types.SessionId,
    latitude : Float,
    longitude : Float,
    accuracy : Float,
  ) : async Bool {
    SessionLib.updateLocation(sessions, sessionId, latitude, longitude, accuracy)
  };

  /// Retrieve last known location for a session (returns null if not found or no location yet)
  public query func getSession(sessionId : Types.SessionId) : async ?Types.LocationUpdate {
    SessionLib.getLocation(sessions, sessionId)
  };

  /// Return all active session IDs (sessions created within the last 24 hours)
  public query func listActiveSessions() : async [Types.SessionId] {
    SessionLib.listActive(sessions)
  };
};
