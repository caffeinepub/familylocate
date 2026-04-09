import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBackendActor } from "@/hooks/useBackendActor";
import { useSessionId } from "@/hooks/useSessionId";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  Copy,
  Heart,
  Loader2,
  MapPin,
  Navigation,
  Share2,
  ShieldCheck,
  Square,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type PermissionStatus = "idle" | "requesting" | "granted" | "denied";

interface LiveCoords {
  lat: number;
  lon: number;
  accuracy: number;
}

export default function SharePage() {
  const navigate = useNavigate();
  const urlSessionId = useSessionId();
  const { actor, isFetching } = useBackendActor();

  const [sessionId, setSessionId] = useState<string | null>(urlSessionId);
  const [permStatus, setPermStatus] = useState<PermissionStatus>("idle");
  const [liveCoords, setLiveCoords] = useState<LiveCoords | null>(null);
  const [copied, setCopied] = useState(false);

  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const latestCoordsRef = useRef<LiveCoords | null>(null);

  useEffect(() => {
    latestCoordsRef.current = liveCoords;
  }, [liveCoords]);

  // Create a session when actor is ready (if no session yet)
  useEffect(() => {
    if (!actor || isFetching || sessionId) return;
    actor.createSession().then((id) => {
      setSessionId(id);
      navigate({ to: "/share", search: { session: id }, replace: true });
    });
  }, [actor, isFetching, sessionId, navigate]);

  const sendLocation = useCallback(async () => {
    if (!actor || !sessionId || !latestCoordsRef.current) return;
    const { lat, lon, accuracy } = latestCoordsRef.current;
    await actor.updateLocation(sessionId, lat, lon, accuracy);
  }, [actor, sessionId]);

  const startSharing = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error("Your browser doesn't support location sharing.");
      return;
    }
    setPermStatus("requesting");

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: LiveCoords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setLiveCoords(coords);
        setPermStatus("granted");
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setPermStatus("denied");
        } else {
          toast.error("Could not get your location. Please try again.");
          setPermStatus("idle");
        }
      },
      { enableHighAccuracy: true, maximumAge: 0 },
    );
  }, []);

  // Poll backend every 3s when sharing is active
  useEffect(() => {
    if (permStatus !== "granted") return;
    intervalRef.current = setInterval(sendLocation, 3000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [permStatus, sendLocation]);

  const stopSharing = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPermStatus("idle");
    setLiveCoords(null);
    toast.success("Location sharing stopped.");
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null)
        navigator.geolocation.clearWatch(watchIdRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const trackUrl =
    sessionId && typeof window !== "undefined"
      ? `${window.location.origin}/track?session=${sessionId}`
      : null;

  const handleCopy = () => {
    if (!trackUrl) return;
    navigator.clipboard.writeText(trackUrl).then(() => {
      setCopied(true);
      toast.success("Link copied! Send it to your family member.");
      setTimeout(() => setCopied(false), 3000);
    });
  };

  return (
    <Layout>
      <div className="flex-1 flex flex-col items-center px-4 py-6 gap-5 max-w-md mx-auto w-full">
        {/* Hero card */}
        <div className="w-full rounded-2xl bg-card border border-border shadow-sm overflow-hidden">
          {/* Coloured header band */}
          <div className="bg-primary px-5 pt-5 pb-8 relative">
            <div className="absolute bottom-0 left-0 right-0 h-5 bg-card rounded-t-2xl" />
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-primary-foreground/15 flex items-center justify-center">
                <MapPin
                  className="w-5 h-5 text-primary-foreground"
                  strokeWidth={2.5}
                />
              </div>
              <span className="text-primary-foreground font-display font-bold text-xl">
                Share Location
              </span>
            </div>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              Let your family know you're safe — share your live location with
              one tap.
            </p>
          </div>

          {/* Card body */}
          <div className="px-5 pb-5 pt-1">
            {/* Trust pills */}
            <div className="flex flex-wrap gap-2 mb-5">
              {[
                { icon: Heart, label: "Safe & Private" },
                { icon: ShieldCheck, label: "You stay in control" },
                { icon: Square, label: "Stop anytime" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/70 rounded-full px-3 py-1"
                >
                  <Icon
                    className="w-3 h-3 text-accent-foreground"
                    strokeWidth={2}
                  />
                  {label}
                </span>
              ))}
            </div>

            {/* IDLE state */}
            {permStatus === "idle" && (
              <div className="flex flex-col gap-4">
                <div className="rounded-xl bg-accent/10 border border-accent/25 px-4 py-3.5">
                  <p className="text-sm text-foreground font-semibold mb-1">
                    🔒 Your privacy, your choice
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    When you tap the button, your browser will ask for
                    permission. Tap{" "}
                    <strong className="text-foreground">"Allow"</strong> to
                    start — you can stop anytime.
                  </p>
                </div>
                <Button
                  data-ocid="start-sharing-btn"
                  className="w-full h-14 text-base font-semibold rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 transition-smooth shadow-md"
                  onClick={startSharing}
                  disabled={isFetching || !actor}
                >
                  <Navigation className="w-5 h-5 mr-2" strokeWidth={2.5} />
                  Allow Location &amp; Start Sharing
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Location only shared while this page is open
                </p>
              </div>
            )}

            {/* REQUESTING state */}
            {permStatus === "requesting" && (
              <div
                data-ocid="requesting-state"
                className="flex flex-col items-center gap-4 py-3"
              >
                <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-accent-foreground animate-spin" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-foreground">
                    Waiting for permission…
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Tap <strong>"Allow"</strong> in the browser prompt
                  </p>
                </div>
              </div>
            )}

            {/* GRANTED — active sharing */}
            {permStatus === "granted" && (
              <div
                data-ocid="sharing-active-state"
                className="flex flex-col gap-4"
              >
                {/* Live badge */}
                <div className="flex items-center justify-between rounded-xl bg-primary/8 border border-primary/20 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                    </span>
                    <span className="font-semibold text-sm text-foreground">
                      Live — Sharing now
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs border-primary/30 text-primary"
                  >
                    Every 3s
                  </Badge>
                </div>

                {/* Coordinates grid */}
                {liveCoords && (
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "Latitude", value: liveCoords.lat.toFixed(5) },
                      { label: "Longitude", value: liveCoords.lon.toFixed(5) },
                      {
                        label: "Accuracy",
                        value: `±${Math.round(liveCoords.accuracy)}m`,
                      },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        className="rounded-lg bg-muted/50 px-2 py-2.5 text-center"
                      >
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
                          {label}
                        </p>
                        <p className="text-xs font-mono font-semibold text-foreground truncate">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  data-ocid="stop-sharing-btn"
                  variant="destructive"
                  className="w-full h-12 rounded-xl font-semibold"
                  onClick={stopSharing}
                >
                  <Square className="w-4 h-4 mr-2 fill-current" />
                  Stop Sharing
                </Button>
              </div>
            )}

            {/* DENIED state */}
            {permStatus === "denied" && (
              <div
                data-ocid="permission-denied-state"
                className="flex flex-col gap-3 rounded-xl bg-destructive/8 border border-destructive/25 px-4 py-4"
              >
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-destructive shrink-0" />
                  <p className="font-semibold text-foreground text-sm">
                    Location permission denied
                  </p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  To fix this: tap the <strong>lock icon</strong> in your
                  browser address bar → <strong>Site settings</strong> → set
                  Location to <strong>Allow</strong> → refresh this page.
                </p>
                <Button
                  variant="outline"
                  className="w-full h-10 rounded-xl text-sm"
                  onClick={() => setPermStatus("idle")}
                >
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Tracker link card */}
        {sessionId && (
          <div
            data-ocid="tracker-link-card"
            className="w-full rounded-2xl bg-card border border-border shadow-sm px-5 py-5"
          >
            <div className="flex items-center gap-2 mb-2">
              <Share2 className="w-4 h-4 text-accent-foreground" />
              <p className="font-semibold text-sm text-foreground">
                Send this link to your family
              </p>
            </div>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              Whoever has this link can watch your live location on a map.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0 rounded-lg bg-muted/60 border border-border px-3 py-2">
                <p
                  data-ocid="tracker-url-text"
                  className="text-xs font-mono text-foreground truncate"
                >
                  {trackUrl}
                </p>
              </div>
              <Button
                data-ocid="copy-link-btn"
                size="icon"
                variant="outline"
                className="shrink-0 w-10 h-10 rounded-lg"
                onClick={handleCopy}
                aria-label="Copy tracker link"
              >
                {copied ? (
                  <CheckCircle className="w-4 h-4 text-primary" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        )}

        {/* How it works */}
        <div className="w-full rounded-2xl bg-muted/40 border border-border px-5 py-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            How it works
          </p>
          {[
            { step: "1", text: "Tap the button and allow location access" },
            {
              step: "2",
              text: "Copy the link above and send it to your family",
            },
            {
              step: "3",
              text: "They open the link to see your live location on a map",
            },
            { step: "4", text: "Tap Stop Sharing whenever you're done" },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-start gap-3 mb-2 last:mb-0">
              <span className="shrink-0 w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-[10px] font-bold text-accent-foreground">
                {step}
              </span>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
