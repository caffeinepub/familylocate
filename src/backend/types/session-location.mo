module {
  public type SessionId = Text;

  public type LocationUpdate = {
    latitude : Float;
    longitude : Float;
    accuracy : Float;
    timestamp : Int;
  };

  public type Session = {
    id : SessionId;
    var location : ?LocationUpdate;
    createdAt : Int;
  };
};
