// Checks that every master design view has the 13 sections of C2.8 section 10.2, each with text under it, or is listed as missing them.
// It is the 13-section view check (EE-355, docs/master/C2-8-it-apqc-8-0/README.md section 10.2).
//
//   node packages/naive/src/checks/check-view-sections.ts [--json] [--fix]
//
// SKELETON: types and signatures only; the bodies come in the next commit.

import { Effect } from "effect";
import type { View } from "./check-design-docs-baseline.ts";

export const LIST = "packages/naive/src/checks/view-sections.json";

/** The 13 sections, in order. `heading` is the text a view's heading starts with; null is the header table. */
export const SECTIONS = [
  { id: "header", heading: null },
  { id: "stakeholders", heading: "Stakeholders and concerns" },
  { id: "design", heading: "Design" },
  { id: "partition", heading: "Partition" },
  { id: "interfaces", heading: "Interfaces" },
  { id: "records", heading: "Records and kinds" },
  { id: "runtime", heading: "Runtime view" },
  { id: "models", heading: "Models" },
  { id: "quality", heading: "Quality" },
  { id: "standards", heading: "Standards" },
  { id: "decisions", heading: "Decisions" },
  { id: "gap", heading: "Gap table" },
  { id: "open-work", heading: "Open work" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

/** A section a view lacks, or holds with no text under it (`empty`). */
export interface Miss { readonly view: string; readonly section: SectionId; readonly empty: boolean; readonly message: string }

/** view-sections.json: per view id, the sections it lacked when the list was written. */
export interface Listed { readonly says?: string; readonly missing: Readonly<Record<string, readonly string[]>> }

export function sectionMisses(_view: View): Miss[] {
  throw new Error("not built");
}

export function compareMisses(_misses: readonly Miss[], _listed: Listed): string[] {
  throw new Error("not built");
}

export function lowerList(_misses: readonly Miss[], _listed: Listed): Listed {
  throw new Error("not built");
}

export const checkViewSections = Effect.fn("checkViewSections")(function* () {
  return yield* Effect.die("not built") as Effect.Effect<{ views: number; misses: Miss[]; errors: string[] }>;
});
