import Types "../types/session-location";
import Map "mo:core/Map";
import Time "mo:core/Time";

module {
  public type SessionMap = Map.Map<Types.SessionId, Types.Session>;

  // 24 hours in nanoseconds
  let EXPIRY_NS : Int = 86_400_000_000_000;

  /// Create a new session and return its ID
  /// counter is a mutable Nat held by the actor, incremented here for uniqueness
  public func createSession(sessions : SessionMap, counter : { var value : Nat }) : Types.SessionId {
    cleanExpired(sessions);
    counter.value += 1;
    let id = "session-" # Time.now().toText() # "-" # counter.value.toText();
    let session : Types.Session = {
      id;
      var location = null;
      createdAt = Time.now();
    };
    sessions.add(id, session);
    id
  };

  /// Update the location for a given session; returns false if session not found
  public func updateLocation(
    sessions : SessionMap,
    sessionId : Types.SessionId,
    latitude : Float,
    longitude : Float,
    accuracy : Float,
  ) : Bool {
    switch (sessions.get(sessionId)) {
      case null false;
      case (?session) {
        session.location := ?{
          latitude;
          longitude;
          accuracy;
          timestamp = Time.now();
        };
        true
      };
    }
  };

  /// Retrieve the last known location for a session
  public func getLocation(sessions : SessionMap, sessionId : Types.SessionId) : ?Types.LocationUpdate {
    switch (sessions.get(sessionId)) {
      case null null;
      case (?session) session.location;
    }
  };

  /// Return all active (non-expired) session IDs
  public func listActive(sessions : SessionMap) : [Types.SessionId] {
    let cutoff = Time.now() - EXPIRY_NS;
    sessions.entries()
      .filter(func((_, s) : (Types.SessionId, Types.Session)) : Bool { s.createdAt > cutoff })
      .map(func((k, _) : (Types.SessionId, Types.Session)) : Types.SessionId { k })
      .toArray()
  };

  /// Remove sessions older than 24 hours
  public func cleanExpired(sessions : SessionMap) : () {
    let cutoff = Time.now() - EXPIRY_NS;
    let keys = sessions.entries()
      .filter(func((_, s) : (Types.SessionId, Types.Session)) : Bool { s.createdAt <= cutoff })
      .map(func((k, _) : (Types.SessionId, Types.Session)) : Types.SessionId { k })
      .toArray();
    for (key in keys.values()) {
      sessions.remove(key);
    };
  };
};
