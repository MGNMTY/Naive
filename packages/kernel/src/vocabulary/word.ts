/**
 * One word of an executable model's vocabulary (EE-498): what it means, which group it is in, the life it has had, and,
 * for an edge word, how harm travels along the edge.
 *
 *   active -> deprecated (names its successor) -> retired
 *
 * A line is never rewritten. A word's life decides only what the door admits now and how an old line reads.
 */
import { Schema } from "effect";

/** What a word names. A word is known by its group and its text together. */
export const Group = Schema.Literals(["stage", "standing", "refusal-reason", "refusal-rule", "principal", "cause", "edge", "system"]);
export type Group = typeof Group.Type;

export const WordLife = Schema.Union([
  Schema.Struct({ s: Schema.Literal("active") }),
  /** New lines are still admitted, with a cause. Every read goes to the successor. */
  Schema.Struct({ s: Schema.Literal("deprecated"), successor: Schema.String, since: Schema.Int }),
  /** New lines are refused. Old lines stay readable, forever. */
  Schema.Struct({ s: Schema.Literal("retired"), successor: Schema.NullOr(Schema.String), since: Schema.Int }),
]);
export type WordLife = typeof WordLife.Type;

const Stage = Schema.Literals(["absent", "proposed", "open", "done", "gone"]);
const Weight = Schema.Literals(["note", "impaired", "down"]);

/** One line of an edge's rule: when what the node depends on is so, the node carries this cause. Every named part must hold. */
export const Raise = Schema.Struct({
  when: Schema.Struct({
    stage: Schema.optionalKey(Schema.Array(Stage)),
    /** Its effective standing is at least this bad. */
    standing: Schema.optionalKey(Weight),
    /** Its bytes are not the ones the edge pinned. */
    moved_past_pin: Schema.optionalKey(Schema.Literal(true)),
  }),
  cause: Schema.String,
  weight: Weight,
});
export const EdgeRule = Schema.Struct({
  raises: Schema.Array(Raise),
  /** The dependent's level is capped at the other node's plus this. Null is no link between levels. */
  level_slack: Schema.NullOr(Schema.Int),
  /** When the other node is gone and a newer one supersedes it, harm comes from the newer one. */
  through_successor: Schema.optionalKey(Schema.Literal(true)),
  /** The dependent counts as done only while the other node does. What its own events say of it stays as it is. */
  done_with: Schema.optionalKey(Schema.Literal(true)),
  link: Schema.Literals(["declared-only", "auto", "person"]),
  acyclic: Schema.Boolean,
});
export type EdgeRule = typeof EdgeRule.Type;

const declared = { word: Schema.String, means: Schema.String, life: WordLife };
export const Word = Schema.Union([
  Schema.Struct({ group: Schema.Literal("edge"), ...declared, rule: EdgeRule }),
  Schema.Struct({ group: Schema.Literals(["stage", "standing", "refusal-reason", "refusal-rule", "principal", "cause", "system"]), ...declared }),
]);
export type Word = typeof Word.Type;

/** What the door does with a new line that uses the word. */
export const admitWord = (life: WordLife): "admit" | "admit-with-cause" | "refuse" =>
  life.s === "active" ? "admit" : life.s === "deprecated" ? "admit-with-cause" : "refuse";

/** How a line written with the word reads today. An old line never fails to replay. */
export const readWord = (word: string, life: WordLife): string =>
  life.s === "active" ? word : life.successor ?? word;

/** The moves a release may make. Null is a move the word's life does not have. */
export const wordStep = (life: WordLife, e: { readonly kind: "deprecate"; readonly successor: string; readonly version: number } | { readonly kind: "retire"; readonly version: number }): WordLife | null => {
  if (e.kind === "deprecate") return life.s === "active" ? { s: "deprecated", successor: e.successor, since: e.version } : null;
  if (life.s === "retired") return null;
  return { s: "retired", successor: life.s === "deprecated" ? life.successor : null, since: e.version };
};
