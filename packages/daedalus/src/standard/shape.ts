// The one shape every design states its requirements in (docs/master/daedalus/aspects-and-registry/README.md, EE-556).
// A design is a module named `<what it designs>.design.ts` that exports `design`, beside the code it designs.
//
// It asks one grid of questions: every place the change touches, times the eight aspects, times the five questions. A
// place is a layer, or the connection between two layers. Each cell holds a requirement or a reason it does not apply.
// Whether a requirement holds is never written here: it is worked out from real runs.
import { Schema } from "effect";

/** The parts of the stack. A layer is added by a decision: EE-550 to EE-555, and EE-553 for `model` and `web-search`. */
export const LAYERS = [
  "work-catalogue", "order", "decisions", "rules", "state", "runtime", "records", "identity", "screens", "harness",
  "outside-tools", "model", "web-search", "own-mail", "traces",
] as const;
export const Layer = Schema.Literals(LAYERS);
export type Layer = typeof Layer.Type;

/** The eight aspects, in the order a design runs (EE-375). */
export const ASPECTS = ["purpose", "function", "authority", "behavior", "structure", "derivation", "effects", "observation"] as const;
export const Aspect = Schema.Literals(ASPECTS);
export type Aspect = typeof Aspect.Type;

/** The five questions, asked in every aspect of every place, and what each one asks. */
export const QUESTIONS = {
  "works": "Does it work when all is well?",
  "each-error": "What happens on each error?",
  "edges": "What happens at the edges?",
  "two-at-once": "What if two happen at once?",
  "dies-halfway": "What if it dies halfway?",
} as const;
export type Question = keyof typeof QUESTIONS;
export const Question = Schema.Literals(["works", "each-error", "edges", "two-at-once", "dies-halfway"]);

/** Two layers that touch, in the direction something passes: `records -> outside-tools`. */
export const Connection = Schema.TemplateLiteral([Layer, " -> ", Layer]);
export type Connection = typeof Connection.Type;
export const Place = Schema.Union([Layer, Connection]);
export type Place = typeof Place.Type;

/** A place the change reaches. A connection says each thing that passes over it, and in what form. */
export const Touch = Schema.Union([
  Schema.Struct({ place: Layer }),
  Schema.Struct({ place: Connection, passes: Schema.NonEmptyArray(Schema.NonEmptyString) }),
]);
export type Touch = typeof Touch.Type;

/**
 * One piece of plumbing: the exact thing in the code a requirement lives in, and the layer that holds it. `file` is a
 * path from the repository's root. A column is named `table.column`. A guard is an index, a constraint, a trigger or a
 * policy. A message is a word one side sends and the other reads.
 */
export const Part = Schema.Struct({
  layer: Layer,
  kind: Schema.Literals(["table", "column", "guard", "function", "type", "message", "error"]),
  file: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
});
export type Part = typeof Part.Type;

/** The services that somebody else runs and a proof can need. */
export const Service = Schema.Literals(["neon", "gmail", "model", "web-search", "own-mail"]);
export type Service = typeof Service.Type;

const Command = Schema.NonEmptyArray(Schema.NonEmptyString);
/**
 * What proves it, and what that ran against. `run` alone is our own code on this machine. `standsInFor` runs here
 * against something that plays the service, so it is never proof of the real one. `reaches` calls the real service, and
 * its `receipt` is the file that holds what the service gave back. `waitsFor` can't run until we have the service, and
 * `missing` says why nothing proves it yet.
 */
export const Proof = Schema.Union([
  Schema.Struct({ run: Command, standsInFor: Service }),
  Schema.Struct({ run: Command, reaches: Service, receipt: Schema.NonEmptyString }),
  Schema.Struct({ run: Command, waitsFor: Service }),
  Schema.Struct({ run: Command }),
  Schema.Struct({ missing: Schema.NonEmptyString }),
]);
export type Proof = typeof Proof.Type;

/** What a real service gave back to one run: ids only it hands out, such as a sent mail's, and never an address or a key. */
export const Receipt = Schema.Struct({
  service: Service,
  run: Command,
  at: Schema.DateTimeUtcFromString,
  ids: Schema.NonEmptyArray(Schema.NonEmptyString),
}).check(Schema.makeFilter((r) => r.service !== "gmail" || r.ids.every((id) => /^[0-9a-f]{16}$/.test(id)) || "Gmail's ids are 16 hexadecimal digits"));
export type Receipt = typeof Receipt.Type;

/** What a service somebody else runs still needs before a real run, in words, and who gives it. */
export const Need = Schema.Struct({ service: Service, needs: Schema.NonEmptyString, from: Schema.NonEmptyString });
export type Need = typeof Need.Type;

/** One thing that must be true, in one cell. `plumbing` names parts of the design's own `plumbing`. */
export const Requirement = Schema.Struct({
  id: Schema.NonEmptyString,
  place: Place,
  aspect: Aspect,
  question: Question,
  says: Schema.NonEmptyString,
  plumbing: Schema.NonEmptyArray(Schema.NonEmptyString),
  proof: Proof,
});
export type Requirement = typeof Requirement.Type;

/** Why one aspect of one place has nothing to say to the questions it names. One reason may answer several of them. */
export const NotApplicable = Schema.Struct({
  place: Place,
  aspect: Aspect,
  questions: Schema.NonEmptyArray(Question),
  because: Schema.NonEmptyString,
});
export type NotApplicable = typeof NotApplicable.Type;

/** What must exist before anybody designs: pstack's steps in front of `architect`. */
export const Groundwork = Schema.Struct({
  /** Commands that fail today and pass when it is done. */
  done: Schema.NonEmptyArray(Schema.NonEmptyArray(Schema.NonEmptyString)),
  /** Every layer and connection the change reaches. */
  touches: Schema.NonEmptyArray(Touch),
  /** Each earlier decision it meets, and whether that decision still holds. */
  decidedBefore: Schema.Array(Schema.Struct({ decision: Schema.NonEmptyString, holds: Schema.Boolean, because: Schema.NonEmptyString })),
  /** Runs of the thing as the person who will use it, each with its recording. */
  usedAs: Schema.Array(Schema.Struct({ who: Schema.NonEmptyString, command: Schema.NonEmptyArray(Schema.NonEmptyString), recording: Schema.NonEmptyString })),
});
export type Groundwork = typeof Groundwork.Type;

export const Design = Schema.Struct({
  id: Schema.NonEmptyString,
  groundwork: Groundwork,
  /** One test for each aspect of the whole design. */
  aspectTests: Schema.Record(Aspect, Proof),
  /** Every part of the code the requirements live in, named once. */
  plumbing: Schema.Record(Schema.String, Part),
  /** What each outside service a proof names still needs. */
  outside: Schema.Array(Need),
  requirements: Schema.Array(Requirement),
  notApplicable: Schema.Array(NotApplicable),
});
export type Design = typeof Design.Type;

/** Reads a design, and refuses one that holds a field nobody decided on. Left to itself, Effect drops such a field, and a proof with a misspelled `standsInFor` would be read as proof of the real service. */
export const readDesign = Schema.decodeUnknownEffect(Design, { errors: "all", onExcessProperty: "error" });
/** Reads a receipt in the same way. */
export const readReceipt = Schema.decodeUnknownEffect(Receipt, { errors: "all", onExcessProperty: "error" });

/** One question, asked in one aspect of one place. */
export interface Cell { readonly place: Place; readonly aspect: Aspect; readonly question: Question }

/** A cell's one name, as every report prints it: `records / authority / two-at-once`. Pure. */
export const cellName = (c: Cell): string => `${c.place} / ${c.aspect} / ${c.question}`;

/** The layers a place stands on: itself, or both ends of a connection. Pure. */
export const layersOf = (place: Place): readonly Layer[] => place.split(" -> ") as Layer[];

const OUTSIDE: ReadonlySet<Layer> = new Set(["outside-tools", "own-mail", "model", "web-search"]);
/** Whether a place, or either end of a connection, is a service somebody else runs. Pure. */
export const isOutside = (place: Place): boolean => layersOf(place).some((layer) => OUTSIDE.has(layer));

/** Every cell a design owes an answer: each place it touches, each aspect, each question. Pure. */
export function cellsOwed(design: Pick<Design, "groundwork">): readonly Cell[] {
  const places = [...new Set(design.groundwork.touches.map((t) => t.place))];
  return places.flatMap((place) => ASPECTS.flatMap((aspect) => Question.literals.map((question) => ({ place, aspect, question }))));
}

