import { Layout } from "@/components/Layout";
import { useBackendActor } from "@/hooks/useBackendActor";
import { useSessionId } from "@/hooks/useSessionId";
import { AlertCircle, MapPin, Navigation, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { LocationUpdate as BackendLocation } from "../backend.d.ts";

// Leaflet is loaded dynamically to avoid SSR issues
import L from "leaflet";

// Amber pulsing marker icon — @keyframes ping is defined in index.css
function createAmberIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
        <span style="
          position:absolute;
          width:40px;height:40px;
          border-radius:50%;
          background:oklch(0.68 0.15 70 / 0.3);
          animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;
        "></span>
        <span style="
          position:relative;
          width:20px;height:20px;
          border-radius:50%;
          background:oklch(0.68 0.15 70);
          border:3px solid white;
          box-shadow:0 2px 8px rgba(0,0,0,0.3);
          display:flex;align-items:center;justify-content:center;
        "></span>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

function formatSecondsAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 5) return "just now";
  if (diff < 60) return `${diff}s ago`;
  return `${Math.floor(diff / 60)}m ago`;
}

export default function TrackPage() {
  const sessionId = useSessionId();
  const { actor, isFetching } = useBackendActor();

  const [locationData, setLocationData] = useState<BackendLocation | null>(
    null,
  );
  const [sessionNotFound, setSessionNotFound] = useState(false);
  const [tick, setTick] = useState(0);

  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const mapInitedRef = useRef(false);

  // Tick every second for "X seconds ago" display
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Poll backend every 3 seconds
  useEffect(() => {
    if (!actor || isFetching || !sessionId) return;

    const fetchLocation = async () => {
      try {
        const result = await actor.getSession(sessionId);
        if (result === null) {
          // null = session exists but no location yet, OR session doesn't exist
          // Distinguish by checking listActiveSessions
          const sessions = await actor.listActiveSessions();
          const sessionExists = sessions.some((s) => s === sessionId);
          if (sessionExists) {
            // Session found but no location yet — keep waiting
            setSessionNotFound(false);
          } else {
            // Session truly does not exist
            setSessionNotFound(true);
          }
          return;
        }
        setSessionNotFound(false);
        setLocationData(result);
      } catch {
        // Network error — silently retry
      }
    };

    fetchLocation();
    const id = setInterval(fetchLocation, 3000);
    return () => clearInterval(id);
  }, [actor, isFetching, sessionId]);

  // Initialise Leaflet map once
  useEffect(() => {
    if (!mapRef.current || mapInitedRef.current) return;
    mapInitedRef.current = true;

    const map = L.map(mapRef.current, {
      center: [20, 0],
      zoom: 2,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
      mapInitedRef.current = false;
    };
  }, []);

  // Update marker when location changes
  useEffect(() => {
    if (!leafletMapRef.current || !locationData) return;

    const { latitude, longitude } = locationData;
    const latlng: L.LatLngTuple = [latitude, longitude];

    if (markerRef.current) {
      markerRef.current.setLatLng(latlng);
    } else {
      markerRef.current = L.marker(latlng, { icon: createAmberIcon() }).addTo(
        leafletMapRef.current,
      );
    }

    leafletMapRef.current.flyTo(latlng, 15, { duration: 1.2 });
  }, [locationData]);

  const hasLocation = locationData !== null;
  const timestampMs = hasLocation
    ? typeof locationData.timestamp === "bigint"
      ? Number(locationData.timestamp) / 1_000_000 // nanoseconds → ms
      : locationData.timestamp
    : null;

  return (
    <Layout>
      <div className="flex-1 flex flex-col min-h-0">
        {/* Map zone — flex-1 fills available space */}
        <div
          data-ocid="map-container"
          ref={mapRef}
          className="flex-1 min-h-[55dvh] relative z-0"
          aria-label="Live location map"
        >
          {/* Overlay: waiting state */}
          {!hasLocation && !sessionNotFound && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/60 z-10 pointer-events-none">
              <div className="flex flex-col items-center gap-3 bg-card rounded-2xl px-6 py-5 shadow-md border border-border">
                <div className="relative w-14 h-14">
                  <span className="absolute inset-0 rounded-full bg-accent/20 animate-ping" />
                  <span className="absolute inset-2 rounded-full bg-accent/30 flex items-center justify-center">
                    <Navigation className="w-5 h-5 text-accent-foreground" />
                  </span>
                </div>
                <div className="text-center">
                  <p
                    data-ocid="waiting-message"
                    className="font-semibold text-foreground text-sm"
                  >
                    Waiting for location data…
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Ask your family member to open the share link
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Checking every 3 seconds</span>
                </div>
              </div>
            </div>
          )}

          {/* Overlay: session not found */}
          {sessionNotFound && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/60 z-10">
              <div
                data-ocid="session-not-found"
                className="flex flex-col items-center gap-3 bg-card rounded-2xl px-6 py-5 shadow-md border border-destructive/30 max-w-xs text-center"
              >
                <AlertCircle className="w-10 h-10 text-destructive" />
                <div>
                  <p className="font-semibold text-foreground">
                    Session not found
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    This link may be expired or invalid. Ask your family member
                    to share a fresh link.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className="bg-card border-t border-border px-4 py-4 space-y-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
          {hasLocation ? (
            <>
              {/* Live indicator row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    Live Location
                  </span>
                </div>
                {timestampMs && (
                  <span
                    data-ocid="last-updated-text"
                    className="text-xs text-muted-foreground"
                  >
                    {/* tick forces re-render every second */}
                    Updated: {tick >= 0 ? formatSecondsAgo(timestampMs) : ""}
                  </span>
                )}
              </div>

              {/* Coordinates + accuracy grid */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    label: "Latitude",
                    value: locationData.latitude.toFixed(5),
                    ocid: "lat-value",
                  },
                  {
                    label: "Longitude",
                    value: locationData.longitude.toFixed(5),
                    ocid: "lon-value",
                  },
                  {
                    label: "Accuracy",
                    value: `±${Math.round(locationData.accuracy)}m`,
                    ocid: "accuracy-value",
                  },
                ].map(({ label, value, ocid }) => (
                  <div
                    key={label}
                    data-ocid={ocid}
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

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3 text-accent-foreground" />
                <span>Tap the map to explore</span>
              </div>
            </>
          ) : (
            <div
              data-ocid="location-status"
              className="flex items-center gap-2 text-sm text-muted-foreground py-1"
            >
              <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
              <span>
                {sessionNotFound
                  ? "Session not found."
                  : "No location yet — waiting for your family member…"}
              </span>
            </div>
          )}

          {sessionId && (
            <p className="text-[10px] text-muted-foreground font-mono truncate border-t border-border pt-2">
              Session: {sessionId}
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
}
