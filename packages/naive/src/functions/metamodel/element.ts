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

/**
 * How good a proposal's evidence is. A grade is never verification: it says the evidence holds, not that the element needs the value.
 * - grounded: every phrase is verbatim in APQC's name or definition (for a verb: the verb is in APQC's name);
 * - stable: the model gave the same answer with its options in both orders, at p 0.7 or more.
 */
export const Grade = Schema.Literals(["grounded", "stable"]);
export type Grade = typeof Grade.Type;

/** A value the evidence suggests and nothing has verified: where it came from, the model's probability when a model answered, and its grades. */
export const Proposed = <S extends Schema.Top>(schema: S) =>
  Schema.TaggedStruct("Proposed", { value: schema, source: Schema.String, p: Schema.NullOr(Schema.Number), grades: Schema.Array(Grade) });
export const isProposed = (u: unknown): u is { _tag: "Proposed", value: unknown, source: string, p: number | null, grades: readonly Grade[] } =>
  typeof u === "object" && u !== null && (u as { _tag?: unknown })._tag === "Proposed";

/**
 * What verifies a declared value. The four structural proofs are not built yet (EE-337): each needs record types in the slots.
 * - record-type: an output's record type exists in the data model;
 * - producer: every input has an element that writes it;
 * - covered: the children's outputs cover the parent's;
 * - part-of: the element's output is part of its parent's output;
 * - person: a person confirmed it. The level 1 contract is authored, so a person is the only method that verifies its slots.
 */
export const VerifyMethod = Schema.Literals(["record-type", "producer", "covered", "part-of", "person"]);
export type VerifyMethod = typeof VerifyMethod.Type;
export const Verified = <S extends Schema.Top>(schema: S) => Schema.TaggedStruct("Verified", { value: schema, method: VerifyMethod });
export const isVerified = (u: unknown): u is { _tag: "Verified", value: unknown, method: VerifyMethod } =>
  typeof u === "object" && u !== null && (u as { _tag?: unknown })._tag === "Verified";

/**
 * A slot's states follow the element anatomy's cell states (EE-302): absent (a hole), proposed (the evidence suggests a
 * value), declared (a value written by pull request: a choice its author makes and answers for), and verified (a declared
 * value a structural proof holds). Only a structural proof verifies; a quote or a model's answer only grades a proposal.
 * The rules below read declared and verified values only.
 */
export const Slot = <S extends Schema.Top>(schema: S) => Schema.Union([schema, Hole, Proposed(schema), Verified(schema)]);

/** A list slot's value when it is declared or verified, else undefined: a hole or a proposal is not settled. */
export const settled = <A>(slot: readonly A[] | Hole | { readonly _tag: "Proposed" } | { readonly _tag: "Verified", readonly value: readonly A[] }): readonly A[] | undefined =>
  !("_tag" in slot) ? slot : slot._tag === "Verified" && "value" in slot ? slot.value : undefined;

/** The MIT Process Handbook's generic verbs (Malone et al. 2003). */
export const GenericVerb = Schema.Literals(["create", "modify", "preserve", "destroy", "combine", "separate", "decide", "manage"]);
export type GenericVerb = typeof GenericVerb.Type;

/** How an output comes to be: kept as written, worked out by code, or built from other records. A decision is a stored record its deciding element writes (B4, B6). */
export const OutputType = Schema.Literals(["stored", "computed", "compiled"]);
export type OutputType = typeof OutputType.Type;

/** Where an output, an input or a mechanism is: in the box, or in an outside system the box reaches through a connection. */
export const Place = Schema.Literals(["inside", "outside"]);
export type Place = typeof Place.Type;

/** One output: one record type, one output type, one place. */
export const Output = Schema.Struct({ record_type: Schema.String, type: OutputType, place: Place });
export type Output = typeof Output.Type;

/** A control: a record type or rule that governs the work, and where it comes from. */
export const Control = Schema.Struct({ ref: Schema.String, source: Schema.String });

/**
 * One input: a record type the work reads, where it is, and for an outside input how its bytes reach the box
 * (original: Naive fetched them; relayed: a harness carried them; stated: a person signed them). It never names a connector.
 */
export const Input = Schema.Struct({
  record_type: Schema.String,
  place: Place,
  origin: Schema.optionalKey(Schema.Literals(["original", "relayed", "stated"])),
});
export type Input = typeof Input.Type;

/** Who or what performs the work, and where: a role in the box, or an outside system reached through a connection. */
export const Mechanism = Schema.Struct({ role: Schema.String, place: Place });
export type Mechanism = typeof Mechanism.Type;

/** What starts the work. */
export const Trigger = Schema.Struct({ kind: Schema.Literals(["event", "schedule", "request"]), ref: Schema.String });

/** A declared IDEF0 arrow to a sibling, carried through the parent. */
export const Arrow = Schema.Struct({
  to: Schema.String,
  kind: Schema.Literals(["input", "control", "mechanism"]),
  record_type: Schema.optionalKey(Schema.String),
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
  inputs: Slot(Schema.Array(Input)),
  controls: Slot(Schema.Array(Control)),
  mechanism: Slot(Mechanism),
  trigger: Slot(Trigger),
  conditions: Slot(Schema.Array(Schema.String)),
  purpose: Slot(Schema.String),
  arrows: Slot(Schema.Array(Arrow)),
});
export type Element = typeof Element.Type;

/** The slots a hole or a proposal may stand in. */
export const SLOTS = ["outputs", "output_types", "inputs", "controls", "mechanism", "trigger", "conditions", "purpose", "arrows"] as const;

/** Every open slot of an element, verb parts included. */
export const holes = (e: Element): string[] => [
  ...(isHole(e.verb.generic) ? ["verb.generic"] : []),
  ...(isHole(e.verb.content) ? ["verb.content"] : []),
  ...SLOTS.filter((s) => isHole(e[s])),
];

/** Every slot of an element that holds a proposal no method has verified. */
export const proposals = (e: Element): string[] => [
  ...(isProposed(e.verb.generic) ? ["verb.generic"] : []),
  ...(isProposed(e.verb.content) ? ["verb.content"] : []),
  ...SLOTS.filter((s) => isProposed(e[s])),
];

/** A problem one of the rules found. */
export type Problem = {
  element: string,
  rule: "one-type-per-step" | "step-type-matches-output" | "granted" | "phantom" | "undeclared" | "level" | "contract-by-person" | "outside-contract",
  detail: string,
};

const declared = (e: Element): readonly OutputType[] | undefined => settled(e.output_types);

/** A step has exactly one output type, and its outputs all have that type. */
export const stepRule = (e: Element): Problem[] => {
  if (e.level !== 6) return [];
  const types = declared(e);
  const out: Problem[] = [];
  if (types && types.length !== 1) out.push({ element: e.id, rule: "one-type-per-step", detail: `declares ${types.length} output types` });
  const outputs = settled(e.outputs);
  if (types && types.length === 1 && outputs) {
    for (const o of outputs) if (o.type !== types[0]) out.push({ element: e.id, rule: "step-type-matches-output", detail: `${o.record_type} is ${o.type}, the step is ${types[0]}` });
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

/** The ICOM slots of the level 1 contract, the ones that cross the function boundary. */
export const CONTRACT_SLOTS = ["inputs", "outputs", "controls", "mechanism"] as const;

/** The level 1 contract is authored: a slot of it is verified only by a person, never by a structural proof. */
export const personRule = (e: Element): Problem[] =>
  e.level !== 1 ? [] : CONTRACT_SLOTS.flatMap((s) => {
    const v = e[s];
    return isVerified(v) && v.method !== "person" ? [{ element: e.id, rule: "contract-by-person" as const, detail: `${s} is verified by ${v.method}; a level 1 slot is verified only by a person` }] : [];
  });

/** A slot's value when a person or a proof verified it, else undefined. */
const verified = <A>(slot: unknown): A | undefined => isVerified(slot) ? slot.value as A : undefined;

/** A process group's ICOM, computed from its processes' settled inputs and outputs. A process with an open slot adds nothing to it. */
export const computedIcom = (processes: readonly Element[]): { inputs: Input[], outputs: Output[] } => ({
  inputs: processes.flatMap((p) => [...(settled(p.inputs) ?? [])]),
  outputs: processes.flatMap((p) => [...(settled(p.outputs) ?? [])]),
});

/**
 * Level 2 is computed and checked against level 1 (B1). Once the function's inputs and outputs are both verified, each
 * process group's ICOM is computed from its level 3 processes. An input no process of the function produces crosses the
 * boundary, so it must be among level 1's inputs; every process output must be among level 1's outputs. Anything else is
 * outside the contract: fix it with a need and an amendment (B5), or change the process.
 */
export const contractRule = (fn: Element, groups: readonly Element[], processesOf: (_group: string) => readonly Element[]): Problem[] => {
  if (fn.level !== 1) return [];
  const ins = verified<readonly Input[]>(fn.inputs), outs = verified<readonly Output[]>(fn.outputs);
  if (!ins || !outs) return [];
  const declaredIn = new Set(ins.map((i) => i.record_type)), declaredOut = new Set(outs.map((o) => o.record_type));
  const icoms = groups.map((g) => ({ group: g.id, ...computedIcom(processesOf(g.id)) }));
  const produced = new Set(icoms.flatMap((c) => c.outputs.map((o) => o.record_type)));
  const out: Problem[] = [];
  for (const c of icoms) {
    for (const i of new Set(c.inputs.map((x) => x.record_type))) {
      if (!produced.has(i) && !declaredIn.has(i)) out.push({ element: c.group, rule: "outside-contract", detail: `reads ${i}, which no process of ${fn.id} produces and ${fn.id}'s inputs do not supply` });
    }
    for (const o of new Set(c.outputs.map((x) => x.record_type))) {
      if (!declaredOut.has(o)) out.push({ element: c.group, rule: "outside-contract", detail: `writes ${o}, which ${fn.id}'s outputs do not declare` });
    }
  }
  return out;
};

/** Every rule over a whole tree of elements, keyed by id. */
export const treeProblems = (elements: readonly Element[]): Problem[] => {
  const kids = new Map<string, Element[]>();
  for (const e of elements) if (e.parent !== null) kids.set(e.parent, [...(kids.get(e.parent) ?? []), e]);
  const of = (id: string) => kids.get(id) ?? [];
  return elements.flatMap((e) => [...stepRule(e), ...familyRule(e, of(e.id)), ...personRule(e), ...contractRule(e, of(e.id), of)]);
};

export const decodeElement = Schema.decodeUnknownSync(Element);

/** An element with every slot open: the starting point a generated element module fills in by pull request. */
export const open = (head: Pick<Element, "id" | "level" | "parent" | "apqc">, reason = "not derived yet"): Element => ({
  ...head,
  verb: { generic: hole(reason), content: hole(reason) },
  outputs: hole(reason), output_types: hole(reason), inputs: hole(reason), controls: hole(reason),
  mechanism: hole(reason), trigger: hole(reason), conditions: hole(reason), purpose: hole(reason),
  arrows: hole(reason),
});

/** A proposal for a slot. */
export const proposed = <A>(value: A, source: string, p: number | null = null, grades: readonly Grade[] = []): { _tag: "Proposed", value: A, source: string, p: number | null, grades: readonly Grade[] } =>
  ({ _tag: "Proposed", value, source, p, grades });

/** The grades a proposal's evidence earns, worked out by code from APQC's words, the slot and the model's probability. */
export const gradesOf = (apqc: Element["apqc"], slot: string, value: unknown, p: number | null): Grade[] => {
  const name = (apqc?.name ?? "").toLowerCase();
  const words = `${name} ${(apqc?.definition ?? "").toLowerCase()}`;
  const out: Grade[] = [];
  if (slot === "verb.content") {
    if (typeof value === "string" && value.length >= 3 && name.includes(value.slice(0, Math.max(3, value.length - 2)).toLowerCase())) out.push("grounded");
  } else if (slot === "verb.generic") {
    if ((p ?? 0) >= 0.7) out.push("stable");
  } else {
    const t = texts(value);
    if (t.length > 0 && t.every((x) => words.includes(x.toLowerCase()))) out.push("grounded");
  }
  return out;
};

const texts = (v: unknown): string[] =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(texts) : typeof v === "object" && v !== null
    ? Object.entries(v).filter(([k]) => k === "ref" || k === "role" || k === "record_type").flatMap(([, x]) => texts(x)) : [];

/** Every proposal of an element that claims a grade its evidence no longer earns. */
export const wrongGrades = (e: Element): string[] =>
  ([["verb.generic", e.verb.generic], ["verb.content", e.verb.content], ...SLOTS.map((s) => [s, e[s]])] as [string, unknown][])
    .filter(([s, v]) => isProposed(v) && v.grades.some((g) => !gradesOf(e.apqc, s, v.value, v.p).includes(g)))
    .map(([s]) => s);

/** Every slot an element holds verified. */
export const verifiedSlots = (e: Element): string[] =>
  ([["verb.generic", e.verb.generic], ["verb.content", e.verb.content], ...SLOTS.map((s) => [s, e[s]])] as [string, unknown][])
    .filter(([, v]) => isVerified(v)).map(([s]) => s);
