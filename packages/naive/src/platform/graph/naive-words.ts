/**
 * Naive's own words (EE-498): the ones its kinds and edges need and not every product does. Each carries Naive's
 * prefix, its meaning and, for an edge, its propagation rule. The kernel's words are `packages/kernel/src/vocabulary/`.
 */
import { kindProblems as problemsIn, type KindId, type RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { edgeRules, type EdgeRules } from "../../../../kernel/src/machine/propagate.ts";
import { edgeWord, edgeWordsOf, KERNEL_WORDS, wordsOf, type EdgeWord, type Meanings } from "../../../../kernel/src/vocabulary/kernel-words.ts";
import type { ProductWords } from "../../../../kernel/src/vocabulary/vocabulary.ts";
import type { Word } from "../../../../kernel/src/vocabulary/word.ts";

const CAUSES = {
  "naive:period-closed": "the accounting period the node belongs to is closed",
  "naive:undecided": "a decision the node waits on is not decided",
  "naive:unowned": "the party who answers for the node is absent or gone",
} as const satisfies Meanings;

const SYSTEMS = {
  "naive:judge": "the model asked a typed question, whose answer is only proposed",
  "naive:evaluator": "what scores a definition or a recipe against its checks",
  "naive:monitor": "what watches a recipe in use and proposes to roll it back",
  "naive:evidence": "what reads the world and says what it saw",
} as const satisfies Meanings;

const EDGES = {
  "naive:feeds": edgeWord("the dependent reads what the other node writes", [
    { when: { stage: ["absent", "gone"] }, cause: "upstream", weight: "impaired" },
    { when: { standing: "impaired" }, cause: "upstream", weight: "impaired" },
  ], { level_slack: 1, acyclic: false }),
  "naive:cites": edgeWord("the dependent names the other node as its ground", [
    { when: { moved_past_pin: true }, cause: "stale", weight: "note" },
    { when: { stage: ["gone"] }, cause: "unsupported", weight: "impaired" },
  ], { link: "auto" }),
  "naive:binds": edgeWord("the dependent document prints a value of the other node", [{ when: { moved_past_pin: true }, cause: "stale", weight: "note" }]),
  "naive:decides": edgeWord("the dependent waits on the other node, a decision", [{ when: { stage: ["proposed", "open"] }, cause: "naive:undecided", weight: "note" }], { link: "person" }),
  "naive:follows": edgeWord("the dependent comes after the other node in an order", []),
  "naive:affects": edgeWord("the dependent is harmed for as long as the other node, an incident, is open", [{ when: { stage: ["proposed", "open"] }, cause: "upstream", weight: "impaired" }]),
  "naive:accountable": edgeWord("the other node answers for the dependent", [{ when: { stage: ["absent", "gone"] }, cause: "naive:unowned", weight: "note" }]),
} as const satisfies Readonly<Record<string, EdgeWord>>;

export type NaiveCause = keyof typeof CAUSES;
export type NaiveEdge = keyof typeof EDGES;
export type NaiveSystem = keyof typeof SYSTEMS;

declare module "../../../../kernel/src/machine/words.ts" {
  interface WordTypes { readonly naive: { readonly cause: NaiveCause; readonly edge: NaiveEdge; readonly system: NaiveSystem } }
}

export const NAIVE_WORDS: ProductWords = { product: "naive", words: [...wordsOf("cause", CAUSES), ...edgeWordsOf(EDGES), ...wordsOf("system", SYSTEMS)] };
/** Every word a kind of Naive's may use. `naive-words-test.ts` holds that the two lists merge with no clash. */
export const WORDS: readonly Word[] = [...KERNEL_WORDS, ...NAIVE_WORDS.words];
/** The machine's rules over a set of kinds, in Naive's words unless another vocabulary is given. */
export const kindProblems = (all: ReadonlyMap<KindId, RegisteredKind>, words: readonly Word[] = WORDS): readonly string[] => problemsIn(all, words);
/** The rules of EE-300 section 6 over those words, each declared with its word. */
export const EDGE_RULES: EdgeRules = edgeRules(WORDS);
