// An element's name and definition (EE-483), printed by code from its slots. Neither is stored in the element: we
// write only the slots. The name is the verb and the object read out. The definition is the name and the head noun's
// purpose, then each part of the object in the sentence the head noun's template gives for it, then the same for each
// other object of a name that joins two nouns, then what starts the work, what it reads, what holds it, who performs it
// and what it writes or computes. A slot that is a hole adds no sentence. No model takes part, so the same slots always
// print the same words.
//
// The generator (packages/naive/importers/generate-pcf-elements.ts) prints both into two comment lines above each
// rewritten element, under APQC's two, and into one file of every definition by element id (our-definitions.ts).
// check-pcf-elements prints them again on every pull request and fails when either differs (`oursProblems`).
import type { ElementId } from "../../core/element-id.ts";
import { isOwed, type RecordRef } from "../../records/record-type.ts";
import type { ComputationRef } from "../../records/computation.ts";
import { isHole, LEVELS, valueOf, type Element, type ElementObject, type PartRef, type Subject } from "./element.ts";
import { resolvedAll } from "./derivations.ts";
import { isHeadNoun, type AnyHeadNoun } from "./head-nouns.ts";
import { nameOf } from "./apqc-comment.ts";

export { valueOf, type Filled } from "./element.ts";

/** A piece of a printed definition: connecting text, or a thing the slots hold, kept whole so a page can link it. */
export type Piece = { readonly text: string } | { readonly element: ElementId } | { readonly thing: RecordRef | ComputationRef | AnyHeadNoun | Subject };

/** An element as prose names it: its level and its id ("activity 5.1.1.2"). */
const elementWords = (id: string): string => `${LEVELS[id === "0" ? 0 : id.endsWith(".0") ? 1 : id.split(".").length] ?? "element"} ${id}`;
/** A template's noun as a person reads it: the ontology's name without the sense in brackets that tells two nouns apart ("strategy (choice)"). */
const wordOf = (h: AnyHeadNoun): string => h.noun.replace(/ \([^)]*\)$/, "");
/** A named thing's words: a template's noun, a subject's words, an owed name's own words, else its id with spaces. */
const thingWords = (t: RecordRef | ComputationRef | AnyHeadNoun | Subject): string =>
  isHeadNoun(t) ? wordOf(t) : "of" in t ? t.words : isOwed(t) && t.words !== undefined ? t.words : t.id.replaceAll("-", " ");

/** The words a person reads for one piece. */
export const pieceWords = (p: Piece): string => "text" in p ? p.text : "element" in p ? elementWords(p.element) : thingWords(p.thing);

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Our name: the verb and the object read out. Undefined while the verb or the object is a hole. */
export const ourName = (e: Element): string | undefined => {
  const verb = valueOf(e.verb.content), o = valueOf(e.object);
  return verb === undefined || o === undefined ? undefined : capital(`${verb} ${o.head.phrase.replace("{subject}", o.subject.words)}`);
};

/** A list read out: "a, b and c". */
const listed = (xs: readonly (readonly Piece[])[], join: "and" | "or" = "and"): Piece[] =>
  xs.flatMap((x, i) => [...(i === 0 ? [] : [{ text: i === xs.length - 1 ? ` ${join} ` : ", " }]), ...x]);
/** The words of an owed request that begin with what is asked to be done, which read as "a request to open the matter". */
const ASKS: ReadonlySet<string> = new Set("add adopt agree amend answer bill buy close commit communicate connect consider deliver end engage establish file fix fulfil fund harvest inform notify obtain open pay plan prepare protect provision publish realign receive record recover refine reflect refund register replace retire review revise revoke route secure send set ship start stop tell tighten update".split(" "));
const requestPieces = (r: RecordRef, first = ""): Piece[] => {
  const [ask = ""] = thingWords(r).split(" ");
  return ASKS.has(ask) ? [{ text: `${first === "" ? "" : "a "}request to ` }, { thing: r }] : [{ text: first }, { thing: r }, { text: " request" }];
};
const article = (words: string): string => /^(?!one\b)[aeiou]/i.test(words) ? "an" : "a";
/** One part's value read out. */
const partPieces = (p: PartRef): Piece[] =>
  "record" in p ? [{ text: "the " }, { thing: p.record }, { text: /record$/.test(thingWords(p.record)) ? "" : " record" }, ...(p.writer === undefined ? [] : [{ text: " that " }, { element: p.writer }, { text: " writes" }])]
  : "decision" in p ? [{ text: "the " }, { thing: p.decision }, { text: " decision" }]
  : "computed" in p ? [{ thing: p.computed }, ...(p.from === undefined ? [] : [{ text: ", which " }, { element: p.from }, { text: " computes" }])]
  : "request" in p ? [...requestPieces(p.request, `${article(thingWords(p.request))} `), { text: " that " }, { element: p.raised_by }, { text: " raises" }]
  : [{ text: `nothing, because ${p.none}` }];
/** A template sentence with its mark (`{x}` or `{subject}`) replaced by pieces. */
const around = (pattern: string, mark: string, inner: readonly Piece[]): Piece[] =>
  pattern.split(mark).flatMap((t, i) => [...(i === 0 ? [] : inner), { text: t }]);

/** What an object is for, then each part of it in the sentence its template gives. */
const objectPieces = (o: ElementObject, subject: readonly Piece[]): Piece[] => {
  const out: Piece[] = [{ text: ", so that " }, ...around(o.head.purpose, "{subject}", subject), { text: "." }];
  for (const [part, spec] of Object.entries(o.head.parts)) {
    const slot = o.parts[part];
    const v = slot === undefined ? undefined : valueOf(slot);
    if (v === undefined) continue;
    const values: readonly PartRef[] = Array.isArray(v) ? v : [v as PartRef];
    out.push({ text: " " }, ...around(values.every((x) => "none" in x) ? spec.says.replace(/\bonly (by|from) \{x\}/, "$1 {x}") : spec.says, "{x}", listed(values.map(partPieces))));
  }
  return out;
};
/** An object as its template names it: the phrase with the noun and the subject kept whole. */
const phrasePieces = (o: ElementObject, subject: readonly Piece[]): Piece[] => {
  const [before = "", after = ""] = o.head.phrase.split(wordOf(o.head));
  return [...around(before, "{subject}", subject), { thing: o.head }, ...around(after, "{subject}", subject)];
};

/** What starts the work, read out: an owed trigger already says what happened, and anything else is a thing somebody makes. */
const startPieces = (r: RecordRef): Piece[] =>
  !isOwed(r) ? [{ text: "the " }, { thing: r }, { text: " record is written" }]
  : r.owed === "trigger" ? [{ thing: r }]
  : [{ text: "the " }, { thing: r }, { text: r.owed === "decision" ? " decision is taken" : r.owed === "request" ? " request is raised" : " record is written" }];

/** Our definition as pieces. Undefined while the name is. */
export const definitionPieces = (e: Element): readonly Piece[] | undefined => {
  const verb = valueOf(e.verb.content), o = valueOf(e.object);
  if (verb === undefined || o === undefined) return undefined;
  const subject: Piece[] = [{ thing: o.subject }];
  const out: Piece[] = [{ text: `${verb} ` }, ...phrasePieces(o, subject), ...objectPieces(o, subject)];
  // A name that joins two nouns has a second object. The first gives the name; each other one is named here, then says its own parts.
  for (const x of (e.also === undefined ? undefined : valueOf(e.also)) ?? []) {
    const about: Piece[] = [{ thing: x.subject }];
    out.push({ text: " Its other object is " }, ...phrasePieces(x, about), ...objectPieces(x, about));
  }
  const things = (lead: string, xs: readonly (RecordRef | ComputationRef)[] | undefined, tail: string, join: "and" | "or" = "and") => {
    if (xs !== undefined && xs.length > 0) out.push({ text: lead }, ...listed(xs.map((x) => [{ thing: x }]), join), { text: tail });
  };
  const records = (lead: string, xs: readonly RecordRef[] | undefined) => things(lead, xs, xs?.length === 1 ? " record." : " records.");
  // A control that says a whole rule is read out as the rule, after the records and named lines that hold the work.
  const held = (xs: readonly RecordRef[]) => {
    const rules = xs.filter((x) => /^rule that /.test(thingWords(x))), named = xs.filter((x) => !rules.includes(x));
    if (xs.length === 0) return;
    out.push({ text: " It is held to the " }, ...listed([
      ...(named.length === 0 ? [] : [[...listed(named.map((x) => [{ thing: x }])), { text: named.length === 1 ? " record" : " records" }]]),
      ...rules.map((x, i): Piece[] => [...(i > 0 || named.length > 0 ? [{ text: "the " }] : []), { thing: x }]),
    ]), { text: "." });
  };
  const starts = valueOf(e.trigger) ?? [];
  if (starts.length > 0) out.push({ text: " It starts when " }, ...listed(starts.map((t) => startPieces(t.ref)), "or"), { text: "." });
  records(" It reads the ", valueOf(e.inputs)?.map((i) => i.record));
  held((valueOf(e.controls) ?? []).map((c) => c.ref));
  const m = valueOf(e.mechanism);
  if (m !== undefined) things(" The ", [m.role], " performs it.");
  const made = valueOf(e.outputs) ?? [];
  const stored = made.filter((x) => x.type === "stored").map((x) => x.record);
  const asks = stored.filter((r) => isOwed(r) && r.owed === "request"), choices = stored.filter((r) => isOwed(r) && r.owed === "decision");
  records(" It writes the ", stored.filter((r) => !asks.includes(r) && !choices.includes(r)));
  things(" It records the ", choices, choices.length === 1 ? " decision." : " decisions.");
  if (asks.length > 0) out.push({ text: " It raises " }, ...listed(asks.map((r) => requestPieces(r, `${article(thingWords(r))} `))), { text: "." });
  things(" It computes ", made.filter((x) => x.type === "computed").map((x) => x.record), ".");
  things(" It compiles ", made.filter((x) => x.type === "compiled").map((x) => x.record), ".");
  return out.filter((p) => !("text" in p) || p.text !== "");
};

/** Our definition as prose: the pieces read out, spaces folded, each sentence starting with a capital. Undefined while the name is. */
export const ourDefinition = (e: Element): string | undefined => {
  const d = definitionPieces(e);
  return d === undefined ? undefined
    : d.map(pieceWords).join("").replace(/\s+/g, " ").trim().replace(/(^|[.] )([a-z])/g, (_m, a: string, b: string) => `${a}${b.toUpperCase()}`);
};

/** The prefix of our two comment lines. */
export const OURS = "// Ours, printed from the slots below, ";

/** Our name and definition for one element as the two comment lines above it, under APQC's; none while it is not rewritten. Pure. */
export const oursComment = (e: Element): string[] => {
  const name = ourName(e), definition = ourDefinition(e);
  return name === undefined || definition === undefined ? [] : [`${OURS}name: ${JSON.stringify(name)}`, `${OURS}definition: ${JSON.stringify(definition)}`];
};

/** Every element with the slots a rule works out filled in, kept for each list so a run over the modules works it out once. Pure. */
const settledLists = new WeakMap<readonly Element[], readonly Element[]>();
const settledOf = (elements: readonly Element[]): readonly Element[] => {
  const known = settledLists.get(elements);
  if (known !== undefined) return known;
  const now = resolvedAll(elements);
  settledLists.set(elements, now);
  return now;
};

/** An element module's text with our comment lines printed again above each rewritten element, and every other such line removed. Pure. */
export const withOurs = (source: string, elements: readonly Element[]): string => {
  let text = source.split("\n").filter((l) => !l.startsWith(OURS)).join("\n");
  for (const e of settledOf(elements)) {
    const at = `\nexport const ${nameOf(e.id)}: Element = {`;
    if (!text.includes(at)) continue;
    const lines = oursComment(e);
    if (lines.length > 0) text = text.replace(at, `\n${lines.join("\n")}${at}`);
  }
  return text;
};

/** Where the one file of definitions lives, from the repository root. */
export const OURS_FILE = "packages/naive/src/functions/metamodel/our-definitions.ts";

/** The one file of every rewritten element's name and definition, by element id, and no other element. Pure. */
export const oursSource = (elements: readonly Element[]): string =>
  `// Written by packages/naive/importers/generate-pcf-elements.ts from the element modules. Never edited by hand.\n// Our name and definition for every rewritten element, by element id, printed by code from the element's slots (EE-483). An element not rewritten yet has no entry.\nexport const OUR_DEFINITIONS: Readonly<Record<string, { readonly name: string, readonly definition: string }>> = {\n${settledOf(elements).flatMap((e) => {
    const name = ourName(e), definition = ourDefinition(e);
    return name === undefined || definition === undefined ? [] : [`  ${JSON.stringify(e.id)}: { name: ${JSON.stringify(name)}, definition: ${JSON.stringify(definition)} },\n`];
  }).join("")}};\n`;

/** One element module: its path from the repository root and its text. */
export interface ModuleText { readonly path: string; readonly text: string }

const REGENERATE = "run node packages/naive/importers/generate-pcf-elements.ts";
/** Each element module and the file of definitions that is not what the slots print (EL-7, EL-8). Pure. */
export const oursProblems = (modules: readonly ModuleText[], file: string, elements: readonly Element[]): string[] => [
  ...modules.flatMap((m) => withOurs(m.text, elements) === m.text ? [] : [`${m.path}: our name and definition above its elements are not what the slots print; ${REGENERATE}`]),
  ...(file === oursSource(elements) ? [] : [`${OURS_FILE} is not what the slots print; ${REGENERATE}`]),
];
