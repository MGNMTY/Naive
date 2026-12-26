/**
 * Daedalus's own words (EE-498), each with its prefix, its meaning and, for an edge, its propagation rule. The other
 * words its kinds use are the kernel's and Naive's.
 */
import { edgeWord, edgeWordsOf, wordsOf, type EdgeWord, type Meanings } from "../../kernel/src/vocabulary/kernel-words.ts";
import type { ProductWords } from "../../kernel/src/vocabulary/vocabulary.ts";

const SYSTEMS = {
  "daedalus:healer": "what repairs a build's failing check",
  "daedalus:learner": "what turns a run's outcome into a proposed lesson",
} as const satisfies Meanings;

const EDGES = {
  // A view deleted from main is not read, so the edge's `on` is a node nothing knows, stage absent: absent orphans as
  // gone does (EE-354, models/realizes, goneonly.cfg). The pin moves when a build lands and never on its own (autolink.cfg).
  "daedalus:realizes": edgeWord("the dependent module is built to the other node, a view", [
    { when: { moved_past_pin: true }, cause: "stale", weight: "note" },
    { when: { stage: ["absent", "gone"] }, cause: "orphaned", weight: "impaired" },
  ]),
  "daedalus:uses": edgeWord("the dependent uses a published member of the other node, an interface or a capability (EE-379, EE-437)", [
    { when: { moved_past_pin: true }, cause: "stale", weight: "note" },
    { when: { stage: ["absent", "gone"] }, cause: "orphaned", weight: "impaired" },
  ]),
} as const satisfies Readonly<Record<string, EdgeWord>>;

export type DaedalusEdge = keyof typeof EDGES;
export const DAEDALUS_WORDS: ProductWords = { product: "daedalus", words: [...edgeWordsOf(EDGES), ...wordsOf("system", SYSTEMS)] };
