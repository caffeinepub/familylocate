import {
  RouterProvider,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Route as rootRoute } from "./routes/__root";

// Lazy-load page components
const SharePage = lazy(() => import("./pages/SharePage"));
const TrackPage = lazy(() => import("./pages/TrackPage"));

function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center bg-background min-h-dvh">
      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// Index route — generate session ID and redirect to /share
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    throw redirect({ to: "/share", search: { session: sessionId } });
  },
  component: () => null,
});

// Share route — family member opens this to share their location
const shareRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/share",
  validateSearch: (search: Record<string, unknown>) => ({
    session: typeof search.session === "string" ? search.session : "",
  }),
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <SharePage />
    </Suspense>
  ),
});

// Track route — user watches family member's location
const trackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/track",
  validateSearch: (search: Record<string, unknown>) => ({
    session: typeof search.session === "string" ? search.session : "",
  }),
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <TrackPage />
    </Suspense>
  ),
});

const routeTree = rootRoute.addChildren([indexRoute, shareRoute, trackRoute]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
