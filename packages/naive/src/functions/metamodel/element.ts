// The explicit element: what every element of levels 0 to 6 states, as Effect Schema.
// APQC's name and definition are a comment above the element, printed from APQC's source by the element's pcf_id and
// checked against it (EE-483). Our own name and definition are not stored: code prints them from the slots (prose.ts).
// Every slot the text does not prove is a typed hole,
// so "not known yet" is data a check can count instead of a silence.
// The rules below are pure: code decides whether an element's output types fit its parent and its children.
import { Schema } from "effect";
import { ElementId } from "../../core/element-id.ts";
import { isOwed, isRecordRef, type RecordRef as RecordRefType } from "../../records/record-type.ts";
import { definitionProblems, isComputationRef, type ComputationRef as ComputationRefType } from "../../records/computation.ts";
import { isHeadNoun, type AnyHeadNoun, type HeadNoun } from "./head-nouns.ts";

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

/** A rule that works a slot out from the other slots of the tree. Its function is in derivations.ts; a slot names the rule by import. */
export interface Derivation { readonly id: string; readonly states: string }
const isDerivation = (u: unknown): u is Derivation =>
  typeof u === "object" && u !== null && typeof (u as { id?: unknown }).id === "string" && typeof (u as { states?: unknown }).states === "string";
/**
 * A slot code works out and nobody writes: it names the rule and holds no value, because the value follows from other
 * slots and a copy would go stale when they change. `resolved` in derivations.ts gives the value, or a hole that says
 * exactly what the rule lacks.
 */
export const Derived = Schema.TaggedStruct("Derived", { rule: Schema.declare<Derivation>(isDerivation, { identifier: "Derivation" }) });
export type Derived = typeof Derived.Type;
export const derived = (rule: Derivation): Derived => ({ _tag: "Derived", rule });
export const isDerived = (u: unknown): u is Derived =>
  typeof u === "object" && u !== null && (u as { _tag?: unknown })._tag === "Derived";

/**
 * A slot's states follow the element anatomy's cell states (EE-302): absent (a hole), proposed (the evidence suggests a
 * value), declared (a value written by pull request: a choice its author makes and answers for), and verified (a declared
 * value a structural proof holds). Only a structural proof verifies; a quote or a model's answer only grades a proposal.
 * The rules below read declared and verified values only.
 */
export const Slot = <S extends Schema.Top>(schema: S) => Schema.Union([schema, Hole, Proposed(schema), Verified(schema)]);
/** A slot that may also name the rule that works it out. */
export const RuledSlot = <S extends Schema.Top>(schema: S) => Schema.Union([schema, Hole, Derived, Proposed(schema), Verified(schema)]);

/** The value type of a slot type: the hole and the rule dropped, a proposal or a verified value unwrapped. */
export type Filled<S> = S extends { readonly _tag: "Hole" | "Derived" } ? never : S extends { readonly _tag: "Proposed" | "Verified", readonly value: infer V } ? V : S;

/** A slot's value when it holds one (declared, proposed or verified), else undefined for a hole or a rule nobody has resolved (derivations.ts). */
export const valueOf = <S>(slot: S): Filled<S> | undefined =>
  (isHole(slot) || isDerived(slot) ? undefined : isProposed(slot) || isVerified(slot) ? slot.value : slot) as Filled<S> | undefined;

/** A list slot's value when it is declared or verified, else undefined: a hole or a proposal is not settled. */
export const settled = <A>(slot: readonly A[] | Hole | Derived | { readonly _tag: "Proposed" } | { readonly _tag: "Verified", readonly value: readonly A[] }): readonly A[] | undefined =>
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

/**
 * A record type as an element names it: the handle its module exports (packages/naive/src/records/types/<id>.record.ts),
 * imported, or an owed name (EE-483). Never a string, so a record type that does not exist does not compile.
 */
export const RecordRef = Schema.declare<RecordRefType>(isRecordRef, { identifier: "RecordRef" });
export type RecordRef = RecordRefType;

/**
 * The function behind a computed output: the computation its module exports, imported, or an owed name of kind
 * computation. Never a string, so a computed output cannot claim a function that no code holds.
 */
export const ComputationRef = Schema.declare<ComputationRefType>(isComputationRef, { identifier: "ComputationRef" });
export type ComputationRef = ComputationRefType;

/** One output: one record type, one output type, one place, and for a computed output the function that works it out (`computedOutputProblems`). */
export const Output = Schema.Struct({ record: RecordRef, type: OutputType, place: Place, by: Schema.optionalKey(ComputationRef) });
export type Output = typeof Output.Type;

/**
 * A computed output names its function, and only a computed output does (the output types view: Computed is made of a
 * function and typed inputs). Read on every filled outputs slot, a proposal included: a computed output with no `by`,
 * a stored or compiled output with one, a `by` owed as anything but a computation, a computed output whose record
 * type is not a derived one, and a named computation whose definition is wrong. Pure.
 */
export const computedOutputProblems = (e: Element): string[] => {
  const slot: unknown = e.outputs;
  const outputs: readonly Output[] = Array.isArray(slot) ? slot
    : (isVerified(slot) || isProposed(slot)) && Array.isArray(slot.value) ? slot.value : [];
  const say = (text: string) => `${e.id}: computed-names-function: ${text}`;
  return outputs.flatMap((o) => {
    if (o.type !== "computed") return o.by === undefined ? [] : [say(`${o.record.id} is ${o.type} and names the computation ${o.by.id}`)];
    if (o.by === undefined) return [say(`${o.record.id} is computed and names no computation`)];
    const kept = !isOwed(o.record) && o.record.data !== "derived"
      ? [say(`${o.record.id} is a ${o.record.data} record type, which is kept as written, not computed`)] : [];
    if (isOwed(o.by)) return [...kept, ...(o.by.owed === "computation" ? [] : [say(`${o.record.id} names ${o.by.id}, owed as a ${o.by.owed}, not a computation`)])];
    return [...kept, ...definitionProblems(o.by).map(say)];
  });
};

/** A control: a record type or rule that governs the work, and where it comes from. */
/** What governs the work, and where it comes from: the element that hands it down, by its handle, or APQC's definition for a phrase a model proposed. */
export const Control = Schema.Struct({ ref: RecordRef, source: Schema.Union([ElementId, Schema.Literal("APQC definition")]) });

/**
 * What an element does when a record it read gets a new version. Proposed, and nothing reads it yet (not built: the
 * build record run-again-on-change holds the open choices, and record-changed.ts the shape).
 * - raise-at-gate: the change is put in front of a person at the next phase gate, beside the gate's revisit (C1 3.1);
 * - run-again: the element runs again at once, for an input where acting on a stale fact costs money or breaks a commitment;
 * - leave: nothing is done, because the read was a snapshot by design, and that is recorded as an answer.
 */
export const ON_CHANGE = ["raise-at-gate", "run-again", "leave"] as const;
export const OnChange = Schema.Literals(ON_CHANGE);
export type OnChange = typeof OnChange.Type;

/**
 * One input: a record type the work reads, where it is, and for an outside input how its bytes reach the box
 * (original: Naive fetched them; relayed: a harness carried them; stated: a person signed them). It never names a connector.
 */
export const Input = Schema.Struct({
  record: RecordRef,
  place: Place,
  origin: Schema.optionalKey(Schema.Literals(["original", "relayed", "stated"])),
});
export type Input = typeof Input.Type;

/**
 * An input that says beside itself what its element does when that record gets a new version (EE-543): the input,
 * and `changed`, which is optional. Proposed. It is not yet the shape of an element's inputs slot, because a field of
 * the element that no running code reads is refused (check-unread-fields.ts): the build makes `changed` a field of
 * Input in the change that first reads it. Until then no element can state it and every element reads as it did.
 */
export const InputOnChange = Schema.Struct({ ...Input.fields, changed: Schema.optionalKey(OnChange) });
export type InputOnChange = typeof InputOnChange.Type;

/** Who or what performs the work, and where: a role in the box, or an outside system reached through a connection. */
export const Mechanism = Schema.Struct({ role: RecordRef, place: Place });
export type Mechanism = typeof Mechanism.Type;

/** What starts the work. */
export const Trigger = Schema.Struct({ kind: Schema.Literals(["event", "schedule", "request"]), ref: RecordRef });

/** A declared IDEF0 arrow to a sibling, carried through the parent. */
export const Arrow = Schema.Struct({
  to: ElementId,
  kind: Schema.Literals(["input", "control", "mechanism"]),
  record_type: Schema.optionalKey(Schema.String),
});

/**
 * What one part of an element's object holds (EE-483): a record type, a decision of the Decisions view, a computation
 * over records, a request raised to another element, or none with the reason the part does not apply here. Every name
 * is an import: a record type's handle or an owed name, a computation or an owed one, and an element's handle. A
 * record's owner is not written here, because the placement rule computes it from the writers. A computation another
 * function makes names no element: code finds the one that computes it (`computedBy` in derivations.ts), because an
 * element below level 1 does not name another function's elements.
 */
export const PartRef = Schema.Union([
  Schema.Struct({ record: RecordRef, writer: Schema.optionalKey(ElementId) }),
  Schema.Struct({ decision: RecordRef }),
  Schema.Struct({ computed: ComputationRef, from: Schema.optionalKey(ElementId) }),
  Schema.Struct({ request: RecordRef, raised_by: ElementId }),
  Schema.Struct({ none: Schema.String }),
]);
export type PartRef = typeof PartRef.Type;
const PartSlot = Slot(Schema.Union([PartRef, Schema.Array(PartRef)]));
export type PartSlot = typeof PartSlot.Type;

/** A head noun's template (head-nouns.ts), imported, so a head noun with no template does not compile. */
export const HeadNounRef = Schema.declare<AnyHeadNoun>(isHeadNoun, { identifier: "HeadNoun" });

/** What an object is about: the element or record type its modifiers name, by import, and the words a person reads for it. */
export const Subject = Schema.Struct({ of: Schema.Union([ElementId, RecordRef]), words: Schema.String });
export type Subject = typeof Subject.Type;

/**
 * The object of an element's verb, parsed: the head noun's template, the subject its modifiers name, and the parts the
 * template asks for ("service delivery governance" is governance, of service delivery). A part is its own slot, so one
 * part can be our suggestion while the others are facts.
 */
export const ElementObject = Schema.Struct({
  head: HeadNounRef,
  subject: Subject,
  parts: Schema.Record(Schema.String, PartSlot),
});
export type ElementObject = typeof ElementObject.Type;

/** Builds an object from a head noun's template. TypeScript refuses a part the template lacks and a part left out. */
export const objectOf = <Part extends string>(head: HeadNoun<Part>, subject: Subject, parts: { readonly [K in Part]: PartSlot }): ElementObject =>
  ({ head, subject, parts });

export const Element = Schema.Struct({
  id: Schema.String,
  level: Level,
  /** The element one level up, named by its handle, never by a string (EE-483). */
  parent: Schema.NullOr(ElementId),
  /** APQC's id for the element, the one thing of APQC's the element keeps as data; null for the business and for an element of ours. */
  pcf_id: Schema.NullOr(Schema.Number),
  verb: Schema.Struct({ generic: Slot(GenericVerb), content: Slot(Schema.String) }),
  object: Slot(ElementObject),
  /**
   * The other objects of a name that joins two nouns ("the business concept and long-term vision"), in the name's order
   * (the rewritten element page, section 2). `object` holds the first, which gives the name. Left out when there is one.
   */
  also: Schema.optionalKey(Slot(Schema.Array(ElementObject))),
  outputs: RuledSlot(Schema.Array(Output)),
  output_types: Slot(Schema.Array(OutputType)),
  inputs: RuledSlot(Schema.Array(Input)),
  controls: RuledSlot(Schema.Array(Control)),
  mechanism: RuledSlot(Mechanism),
  /** Every way the work starts: an element may start on more than one event, schedule or request. */
  trigger: RuledSlot(Schema.Array(Trigger)),
  conditions: RuledSlot(Schema.Array(Schema.String)),
  purpose: RuledSlot(Schema.String),
  arrows: RuledSlot(Schema.Array(Arrow)),
});
export type Element = typeof Element.Type;

/** The slot only we write (EE-483): no APQC text proves it, and an element is rewritten once it is no hole. The name and the definition are not slots: code prints them from the slots (prose.ts). */
export const AUTHORED = ["object"] as const;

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
    for (const o of outputs) if (o.type !== types[0]) out.push({ element: e.id, rule: "step-type-matches-output", detail: `${o.record.id} is ${o.type}, the step is ${types[0]}` });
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
  const declaredIn = new Set(ins.map((i) => i.record.id)), declaredOut = new Set(outs.map((o) => o.record.id));
  const icoms = groups.map((g) => ({ group: g.id, ...computedIcom(processesOf(g.id)) }));
  const produced = new Set(icoms.flatMap((c) => c.outputs.map((o) => o.record.id)));
  const out: Problem[] = [];
  for (const c of icoms) {
    for (const i of new Set(c.inputs.map((x) => x.record.id))) {
      if (!produced.has(i) && !declaredIn.has(i)) out.push({ element: c.group, rule: "outside-contract", detail: `reads ${i}, which no process of ${fn.id} produces and ${fn.id}'s inputs do not supply` });
    }
    for (const o of new Set(c.outputs.map((x) => x.record.id))) {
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
export const open = (head: Pick<Element, "id" | "level" | "parent" | "pcf_id">, reason = "not derived yet"): Element => ({
  ...head,
  verb: { generic: hole(reason), content: hole(reason) },
  object: hole(reason),
  outputs: hole(reason), output_types: hole(reason), inputs: hole(reason), controls: hole(reason),
  mechanism: hole(reason), trigger: hole(reason), conditions: hole(reason), purpose: hole(reason),
  arrows: hole(reason),
});

/** A proposal for a slot. */
export const proposed = <A>(value: A, source: string, p: number | null = null, grades: readonly Grade[] = []): { _tag: "Proposed", value: A, source: string, p: number | null, grades: readonly Grade[] } =>
  ({ _tag: "Proposed", value, source, p, grades });

/** The grades a proposal's evidence earns, worked out by code from APQC's words, the slot and the model's probability. */
/** APQC's words for one element, read from APQC's source, never from the element. */
export type ApqcText = { readonly name: string, readonly definition: string };

export const gradesOf = (apqc: ApqcText | null, slot: string, value: unknown, p: number | null): Grade[] => {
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
    ? Object.entries(v).flatMap(([k, x]) => (k === "ref" || k === "role" || k === "record") && isOwed(x) && x.words !== undefined ? [x.words] : []) : [];

/** Every proposal of an element that claims a grade its evidence no longer earns. */
export const wrongGrades = (e: Element, apqc: ApqcText | null): string[] =>
  ([["verb.generic", e.verb.generic], ["verb.content", e.verb.content], ...SLOTS.map((s) => [s, e[s]])] as [string, unknown][])
    .filter(([s, v]) => isProposed(v) && v.grades.some((g) => !gradesOf(apqc, s, v.value, v.p).includes(g)))
    .map(([s]) => s);

/** Every slot an element holds verified. */
export const verifiedSlots = (e: Element): string[] =>
  ([["verb.generic", e.verb.generic], ["verb.content", e.verb.content], ...SLOTS.map((s) => [s, e[s]])] as [string, unknown][])
    .filter(([, v]) => isVerified(v)).map(([s]) => s);
