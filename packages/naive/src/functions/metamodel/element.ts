// The explicit element: what every element of levels 0 to 6 states, as Effect Schema.
// APQC's name and definition are kept verbatim as notes; every slot the text does not prove is a typed hole,
// so "not known yet" is data a check can count instead of a silence.
// The rules below are pure: code decides whether an element's output types fit its parent and its children.
import { Schema } from "effect";

/** Levels 0 to 6: the business, then APQC's five levels, then the step (one act, one engine). */
export const LEVELS = ["venture", "function", "process group", "process", "activity", "task", "step"] as const;
export const Level = Schema.Literals([0, 1, 2, 3, 4, 5, 6]);
export type Level = typeof Level.Type;

/** A slot nobody has filled yet, with the reason it is open. A hole is never a guess. */
export const Hole = Schema.TaggedStruct("Hole", { reason: Schema.String });
export type Hole = typeof Hole.Type;
export const hole = (reason: string): Hole => ({ _tag: "Hole", reason });
export const isHole = (u: unknown): u is Hole =>
  typeof u === "object" && u !== null && (u as { _tag?: unknown })._tag === "Hole";

/** A slot holds its value or a hole. */
export const Slot = <S extends Schema.Top>(schema: S) => Schema.Union([schema, Hole]);

/** The MIT Process Handbook's generic verbs (Malone et al. 2003). */
export const GenericVerb = Schema.Literals(["create", "modify", "preserve", "destroy", "combine", "separate", "decide", "manage"]);
export type GenericVerb = typeof GenericVerb.Type;

/** How an output comes to be: kept as written, worked out by code, built from other records, or a person's decision. */
export const OutputType = Schema.Literals(["stored", "computed", "compiled", "decision"]);
export type OutputType = typeof OutputType.Type;

/** Where an output is kept or worked out: in the box, or in an outside system the box reaches through a connection. */
export const Place = Schema.Literals(["inside", "outside"]);
export type Place = typeof Place.Type;

/** One output: one record type, one output type, one place. */
export const Output = Schema.Struct({ record_type: Schema.String, type: OutputType, place: Place });
export type Output = typeof Output.Type;

/** A control: a record type or rule that governs the work, and where it comes from. */
export const Control = Schema.Struct({ ref: Schema.String, source: Schema.String });

/** What the element needs from outside the box. It never names a connector; the resolver matches needs to connectors. */
export const Need = Schema.Struct({
  record_type: Schema.String,
  operation: Schema.Literals(["read", "write", "compute"]),
  origin: Schema.optionalKey(Schema.Literals(["original", "relayed", "stated"])),
  freshness: Schema.optionalKey(Schema.String),
});
export type Need = typeof Need.Type;

/** What starts the work. */
export const Trigger = Schema.Struct({ kind: Schema.Literals(["event", "schedule", "request"]), ref: Schema.String });

/** A declared IDEF0 arrow to a sibling, carried through the parent. */
export const Arrow = Schema.Struct({
  to: Schema.String,
  kind: Schema.Literals(["input", "control", "mechanism"]),
  record_type: Schema.String,
});

/** APQC's own words, kept verbatim and never parsed to decide anything. */
export const ApqcNote = Schema.Struct({ pcf_id: Schema.Number, name: Schema.String, definition: Schema.String });

export const Element = Schema.Struct({
  id: Schema.String,
  level: Level,
  parent: Schema.NullOr(Schema.String),
  apqc: Schema.NullOr(ApqcNote),
  verb: Schema.Struct({ generic: Slot(GenericVerb), content: Slot(Schema.String) }),
  outputs: Slot(Schema.Array(Output)),
  output_types: Slot(Schema.Array(OutputType)),
  inputs: Slot(Schema.Array(Schema.String)),
  controls: Slot(Schema.Array(Control)),
  mechanism: Slot(Schema.Struct({ role: Schema.String })),
  trigger: Slot(Trigger),
  conditions: Slot(Schema.Array(Schema.String)),
  purpose: Slot(Schema.String),
  needs: Slot(Schema.Array(Need)),
  arrows: Slot(Schema.Array(Arrow)),
});
export type Element = typeof Element.Type;

/** The slots a hole may stand in. */
export const SLOTS = ["outputs", "output_types", "inputs", "controls", "mechanism", "trigger", "conditions", "purpose", "needs", "arrows"] as const;

/** Every open slot of an element, verb parts included. */
export const holes = (e: Element): string[] => [
  ...(isHole(e.verb.generic) ? ["verb.generic"] : []),
  ...(isHole(e.verb.content) ? ["verb.content"] : []),
  ...SLOTS.filter((s) => isHole(e[s])),
];

/** A problem one of the rules found. */
export type Problem = { element: string, rule: "one-type-per-step" | "step-type-matches-output" | "granted" | "phantom" | "undeclared" | "level", detail: string };

const declared = (e: Element): readonly OutputType[] | undefined => isHole(e.output_types) ? undefined : e.output_types;

/** A step has exactly one output type, and its outputs all have that type. */
export const stepRule = (e: Element): Problem[] => {
  if (e.level !== 6) return [];
  const types = declared(e);
  const out: Problem[] = [];
  if (types && types.length !== 1) out.push({ element: e.id, rule: "one-type-per-step", detail: `declares ${types.length} output types` });
  if (types && types.length === 1 && !isHole(e.outputs)) {
    for (const o of e.outputs) if (o.type !== types[0]) out.push({ element: e.id, rule: "step-type-matches-output", detail: `${o.record_type} is ${o.type}, the step is ${types[0]}` });
  }
  return out;
};

/**
 * A parent grants its children their output types (a control, so it only tightens going down),
 * and its own set is the union of theirs: a type no child produces is a phantom, a child's type the parent does not list is undeclared.
 * A parent with no children yet is not checked against them. A hole on either side skips that side.
 */
export const familyRule = (parent: Element, children: readonly Element[]): Problem[] => {
  const out: Problem[] = [];
  for (const c of children) if (c.level !== parent.level + 1) out.push({ element: c.id, rule: "level", detail: `level ${c.level} under level ${parent.level}` });
  const granted = declared(parent);
  if (!granted || children.length === 0) return out;
  const union = new Set<OutputType>();
  let open = false;
  for (const c of children) {
    const t = declared(c);
    if (!t) { open = true; continue; }
    for (const x of t) {
      union.add(x);
      if (!granted.includes(x)) out.push({ element: c.id, rule: "granted", detail: `${x} is not granted by ${parent.id}` });
    }
  }
  for (const x of union) if (!granted.includes(x)) out.push({ element: parent.id, rule: "undeclared", detail: `children produce ${x}` });
  if (!open) for (const x of granted) if (!union.has(x)) out.push({ element: parent.id, rule: "phantom", detail: `no child produces ${x}` });
  return out;
};

/** Every rule over a whole tree of elements, keyed by id. */
export const treeProblems = (elements: readonly Element[]): Problem[] => {
  const kids = new Map<string, Element[]>();
  for (const e of elements) if (e.parent !== null) kids.set(e.parent, [...(kids.get(e.parent) ?? []), e]);
  return elements.flatMap((e) => [...stepRule(e), ...familyRule(e, kids.get(e.id) ?? [])]);
};

export const decodeElement = Schema.decodeUnknownSync(Element);
