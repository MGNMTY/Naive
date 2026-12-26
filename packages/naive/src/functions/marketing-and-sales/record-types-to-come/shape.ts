// The shape of a record type Marketing and Sales needs and does not have. Nothing here is in the data model: a type is
// written into ../record-types.json once a person agrees it, and its acceptance test in ../record-types-to-come-acceptance-test.ts
// fails until then.
import type { ElementId } from "../../../core/element-id.ts";
import type { CatalogEntry } from "../../../records/record-catalog.ts";
import type { Answer } from "../what-an-activity-writes.ts";

/** One activity that writes the type, the fields it fills, and what it does while an input it needs is not as it should be. */
export type Writer = {
  readonly activity: ElementId;
  readonly fills: readonly string[];
  /** The records it reads, each by its type. A type still to come is named too. */
  readonly reads: readonly string[];
  readonly missing: Answer;
  readonly notGoodEnough: Answer;
  readonly changed: Answer;
  readonly takenBack: Answer;
};

/** One content of a document in ../document-contents.json, and the fields of this type that would hold it. */
export type Closes = { readonly activity: ElementId; readonly item: string; readonly fields: readonly string[] };

export type TypeToCome = {
  /** Set by a person's yes and by nothing else. */
  readonly agreed: "not agreed yet";
  /** The type as ../record-types.json would hold it. */
  readonly entry: CatalogEntry;
  /** Why it is a fact the business asserts, and not a document, a part of one or something worked out from other records. */
  readonly aFactBecause: string;
  /** The types nearest to it in the data model, and why none of them can hold it. */
  readonly nearest: readonly { readonly type: string; readonly differs: string }[];
  readonly writers: readonly Writer[];
  readonly closes: readonly Closes[];
  /** References that wait for a type another function or a shared draft brings: left out of the entry until then. */
  readonly waitingRefs: readonly { readonly field: string; readonly to: string }[];
  /** What the December 23 draft of the type held that this one does not, and why. Empty when nothing was dropped, or when there was no draft. */
  readonly dropped: readonly { readonly what: string; readonly why: string }[];
  /** Two test records with made-up values: one just begun, and one filled. */
  readonly examples: readonly [Readonly<Record<string, unknown>>, Readonly<Record<string, unknown>>];
};
