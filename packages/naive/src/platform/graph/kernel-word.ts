/**
 * A word of the kernel's vocabulary is a node with a statechart, not a field: it has a life, and lines on every
 * timeline depend on it. Design for the kernel, not wired.
 *
 *   active -> deprecated (names its successor and the upcaster) -> retired
 *
 * A line is never rewritten. A word's state decides only what the door admits now and how old lines read.
 */
export type WordLife =
  | { readonly s: "active" }
  /** New lines are still admitted, with a warning cause; reads go through the upcaster to the successor. */
  | { readonly s: "deprecated"; readonly successor: string; readonly since: number }
  /** New lines are refused. Old lines stay readable through the upcaster, forever. */
  | { readonly s: "retired"; readonly successor: string | null; readonly since: number };

/** What the door does with a new line that uses the word, under the kernel version the box pins. */
export const admitWord = (life: WordLife): "admit" | "admit-with-cause" | "refuse" =>
  life.s === "active" ? "admit" : life.s === "deprecated" ? "admit-with-cause" : "refuse";

/** How a line written with the word reads today. Old lines never fail to replay. */
export const readWord = (word: string, life: WordLife): string =>
  life.s === "active" ? word : life.successor ?? word;

/** The moves a person (through a kernel release) may make. Retiring needs no line to stop existing. */
export const wordStep = (life: WordLife, e: { readonly kind: "deprecate"; readonly successor: string; readonly version: number } | { readonly kind: "retire"; readonly version: number }): WordLife | null => {
  if (e.kind === "deprecate") return life.s === "active" ? { s: "deprecated", successor: e.successor, since: e.version } : null;
  if (life.s === "retired") return null;
  return { s: "retired", successor: life.s === "deprecated" ? life.successor : null, since: e.version };
};
