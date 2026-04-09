import { useSearch } from "@tanstack/react-router";

/**
 * Reads the session query param from the URL.
 * Returns the session ID string or null if not present.
 */
export function useSessionId(): string | null {
  const search = useSearch({ strict: false }) as Record<
    string,
    string | undefined
  >;
  return search.session ?? null;
}
