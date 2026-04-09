import { useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";
import type { backendInterface } from "../backend.d.ts";

/**
 * Returns a typed backend actor and loading state.
 * Wraps the core-infrastructure useActor hook with proper types.
 */
export function useBackendActor() {
  const { actor, isFetching } = useActor(createActor);
  return {
    actor: actor as unknown as backendInterface | null,
    isFetching,
  };
}
