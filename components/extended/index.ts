import catalog from "./catalog.generated.json";
import chapters from "./chapters.json";
import type { ExtendedChapter, ExtendedFamily } from "./types";

/** Searchable metadata only; the library imports live demos when a family opens. */
export const EXTENDED_SECTIONS: readonly ExtendedFamily[] = catalog;
export const EXTENDED_CHAPTERS: readonly ExtendedChapter[] = chapters;

export { EXTENDED_COUNT, EXTENDED_FAMILY_COUNT } from "./stats.generated";
export type { ExtendedChapter, ExtendedEntry, ExtendedFamily, ExtendedSection } from "./types";
