import Types "types/session-location";
import SessionLocationMixin "mixins/session-location-api";
import Map "mo:core/Map";

actor {
  let sessions = Map.empty<Types.SessionId, Types.Session>();
  let sessionCounter = { var value : Nat = 0 };
  include SessionLocationMixin(sessions, sessionCounter);
};
