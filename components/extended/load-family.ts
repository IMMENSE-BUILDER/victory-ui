import { EXTENDED_FAMILY_LOADERS } from "./family-loaders.generated";
import type { ExtendedSection } from "./types";

const pending = new Map<string, Promise<ExtendedSection>>();

export function loadExtendedFamily(id: string): Promise<ExtendedSection> {
  const cached = pending.get(id);
  if (cached) return cached;

  const load = EXTENDED_FAMILY_LOADERS[id];
  if (!load) return Promise.reject(new Error(`Unknown extended family: ${id}`));
  const request = load().catch((error: unknown) => {
    pending.delete(id);
    throw error;
  });
  pending.set(id, request);
  return request;
}
