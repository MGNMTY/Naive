// Checks Naive's version of APQC's framework as code (EE-337): every element of packages/naive/src/functions/pcf.json
// has exactly one Element module export, it keeps APQC's id and carries APQC's name and definition as the comment above it, word for word (EE-483), it decodes against
// the metamodel, the output-type rules and the level 1 contract rules (a person verifies level 1; each process group's ICOM,
// computed from its processes, fits inside it) hold over the tree, and per function neither the holes nor the slots not yet
// verified (holes plus proposals) grow past packages/naive/src/functions/metamodel/holes.json, a baseline that only shrinks.
// For a rewritten element (EE-483) it holds the conditions of the rewritten element page: its verb and object hold no
// hole and its object fills its head noun's template (EL-3, EL-5), every head noun template is keyed to a noun of
// packages/naive/src/terms/ontology.json (EL-4), and our name and definition, printed from the slots, are exactly the
// comment above it and its entry in packages/naive/src/functions/metamodel/our-definitions.ts (EL-7, EL-8).
//
//   node packages/naive/src/checks/check-pcf-elements.ts         check
//   node packages/naive/src/checks/check-pcf-elements.ts --fix   lower the baseline to today's counts, never raise it
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Schema } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { computedOutputProblems, Element, holes, proposals, treeProblems, verifiedSlots, wrongGrades } from "../functions/metamodel/element.ts";
import { apqcComment, nameOf } from "../functions/metamodel/apqc-comment.ts";
import { stateCounts } from "../functions/metamodel/element-nodes.ts";
import { HEAD_NOUNS, headNounProblems, type AnyHeadNoun, type OntologyEntry } from "../functions/metamodel/head-nouns.ts";
import { resolvedAll, unmadeParts } from "../functions/metamodel/derivations.ts";
import { OURS, OURS_FILE, oursProblems, valueOf, type ModuleText } from "../functions/metamodel/prose.ts";
import { rewriteProblems } from "../functions/metamodel/rewritten.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const BASELINE = "packages/naive/src/functions/metamodel/holes.json";

type PcfEl = { id: string, name: string, pcf: number, level: number };
export type Baseline = { says: string, holes: Record<string, number>, unverified: Record<string, number> };

/** The function an element counts under: its category number, or "0" for the business. */
export const functionOf = (id: string): string => id === "0" ? "0" : id.split(".")[0] ?? "0";

const countBy = (elements: readonly Element[], n: (_e: Element) => number): Record<string, number> => {
  const c: Record<string, number> = {};
  for (const e of elements) c[functionOf(e.id)] = (c[functionOf(e.id)] ?? 0) + n(e);
  return c;
};
/** Open slots per function. */
export const holeCounts = (elements: readonly Element[]): Record<string, number> => countBy(elements, (e) => holes(e).length);
/** Slots not verified per function: holes and proposals together. A hole that gets a proposal keeps it; a verification lowers it. */
export const unverifiedCounts = (elements: readonly Element[]): Record<string, number> =>
  countBy(elements, (e) => holes(e).length + proposals(e).length);

/** Every rule, pure, so a test can break each one on a copy. */
/**
 * APQC's words above each element (EE-483): every element of pcf.json has, in some element module, its two comment
 * lines exactly as APQC's source gives them, directly above its export, and no module carries an APQC comment line the
 * source does not give. Pure: sources are the element modules' texts.
 */
export const commentProblems = (sources: readonly string[], pcf: readonly PcfEl[], defs: Record<string, string>): string[] => {
  // Our two printed lines sit between APQC's and the export; oursProblems holds them, so they are set aside here.
  const all = sources.join("\n").split("\n").filter((l) => !l.startsWith(OURS)).join("\n");
  const problems: string[] = [];
  const wanted = new Set<string>();
  for (const p of pcf) {
    const [name, definition] = apqcComment(p.pcf, p.name, defs[p.id] ?? "");
    wanted.add(name as string); wanted.add(definition as string);
    if (!all.includes(`${name}\n${definition}\nexport const ${nameOf(p.id)}: Element = {`)) problems.push(`${p.id}: APQC's name and definition are not the comment above the element, word for word`);
  }
  for (const line of all.split("\n")) if (line.startsWith("// APQC PCF 8.0, element ") && !wanted.has(line)) problems.push(`an APQC comment line APQC's source does not give: ${line.slice(0, 80)}`);
  return problems;
};

export const elementProblems = (elements: readonly unknown[], pcf: readonly PcfEl[], defs: Record<string, string>, baseline: Baseline): string[] => {
  const problems: string[] = [];
  const decoded: Element[] = [];
  for (const raw of elements) {
    const r = Schema.decodeUnknownExit(Element)(raw);
    if (r._tag === "Failure") { problems.push(`${(raw as { id?: string }).id ?? "?"}: does not decode as an Element`); continue; }
    decoded.push(r.value);
  }
  const byId = new Map<string, Element>();
  for (const e of decoded) {
    if (byId.has(e.id)) problems.push(`${e.id}: exported twice`);
    byId.set(e.id, e);
  }
  if (!byId.has("0")) problems.push("0: the business (level 0) is missing");
  const known = new Set(["0", ...pcf.map((p) => p.id)]);
  for (const p of pcf) {
    const e = byId.get(p.id);
    if (!e) { problems.push(`${p.id}: no element module exports it`); continue; }
    if (e.level !== p.level) problems.push(`${p.id}: level ${e.level}, pcf.json says ${p.level}`);
    if (e.pcf_id !== p.pcf) problems.push(`${p.id}: pcf_id is ${e.pcf_id}, APQC's id is ${p.pcf}`);
  }
  for (const e of decoded) if (!known.has(e.id)) problems.push(`${e.id}: not an element of pcf.json (ours are numbered parent plus N, not built)`);
  const apqc = new Map(pcf.map((p) => [p.id, { name: p.name, definition: defs[p.id] ?? "" }]));
  for (const e of decoded) for (const slot of wrongGrades(e, apqc.get(e.id) ?? null)) problems.push(`${e.id}: ${slot} claims a grade its evidence no longer earns`);
  for (const p of treeProblems(decoded)) problems.push(`${p.element}: ${p.rule}: ${p.detail}`);
  for (const [what, now, caps] of [["holes", holeCounts(decoded), baseline.holes], ["unverified slots", unverifiedCounts(decoded), baseline.unverified]] as const) {
    for (const [f, n] of Object.entries(now)) {
      const cap = caps[f];
      if (cap === undefined || n > cap) problems.push(`function ${f}: ${n} ${what}, more than the baseline ${cap ?? 0} in ${BASELINE}`);
    }
  }
  return problems;
};

/**
 * The rewritten elements (EE-483): each one's verb, object and template parts (EL-3, EL-5), and every head noun
 * template, the catalog's and every one an element uses, keyed to a live noun of the ontology (EL-4). Pure.
 */
export const rewrittenProblems = (elements: readonly Element[], ontology: readonly OntologyEntry[]): string[] => {
  const used = elements.flatMap((e): AnyHeadNoun[] => [valueOf(e.object) ?? [], (e.also === undefined ? undefined : valueOf(e.also)) ?? []].flat().map((o) => o.head));
  return [...elements.flatMap(rewriteProblems), ...headNounProblems([...new Set([...HEAD_NOUNS, ...used])], ontology)];
};

const check = Effect.fnUntraced(function* (fix: boolean): Effect.fn.Return<void, CannotRun, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const read = <T>(p: string) => fs.readText(join(ROOT, p)).pipe(
    Effect.flatMap((t) => Effect.try({ try: () => JSON.parse(t) as T, catch: () => new CannotRun({ message: `${p}: not JSON` }) })),
    Effect.mapError((e) => e instanceof CannotRun ? e : new CannotRun({ message: `${p}: ${String(e)}` })),
  );
  const { pcfElements } = yield* Effect.tryPromise({
    try: () => import("../functions/metamodel/pcf-elements.ts"),
    catch: (e) => new CannotRun({ message: `pcf-elements.ts: ${String(e)}` }),
  });
  const pcf = (yield* read<{ elements: PcfEl[] }>("packages/naive/src/functions/pcf.json")).elements;
  const defs = (yield* read<{ definitions: Record<string, string> }>("packages/naive/src/functions/pcf-definitions/definitions.json")).definitions;
  const baseline = yield* read<Baseline>(BASELINE);
  if (fix) {
    const lower = (caps: Record<string, number>, now: Record<string, number>) =>
      Object.fromEntries(Object.entries(caps).map(([f, cap]) => [f, Math.min(cap, now[f] ?? 0)]));
    const next = { ...baseline, holes: lower(baseline.holes, holeCounts(resolvedAll(pcfElements))), unverified: lower(baseline.unverified, unverifiedCounts(resolvedAll(pcfElements))) };
    yield* fs.writeText(join(ROOT, BASELINE), `${JSON.stringify(next, null, 2)}\n`).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
  }
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const modules: ModuleText[] = [];
  for (const fn of yield* io(fs.list(join(ROOT, "packages/naive/src/functions")))) {
    const dir = `packages/naive/src/functions/${fn}/pcf`;
    for (const f of yield* io(fs.list(join(ROOT, dir)))) if (/^p[0-9-]+\.ts$/.test(f)) modules.push({ path: `${dir}/${f}`, text: yield* io(fs.readText(join(ROOT, dir, f))) });
  }
  const sources = modules.map((m) => m.text);
  const ontology = (yield* read<{ nouns: OntologyEntry[] }>("packages/naive/src/terms/ontology.json")).nouns;
  const definitions = yield* io(fs.readText(join(ROOT, OURS_FILE)));
  const problems = [
    ...elementProblems(resolvedAll(pcfElements), pcf, defs, fix ? (yield* read<Baseline>(BASELINE)) : baseline), ...commentProblems(sources, pcf, defs), ...pcfElements.flatMap((e) => computedOutputProblems(e)),
    ...rewrittenProblems(pcfElements, ontology), ...unmadeParts(pcfElements), ...oursProblems(modules, definitions, pcfElements),
  ];
  if (problems.length > 0) {
    for (const p of problems.slice(0, 50)) yield* out(`FAIL  ${p}`);
    return yield* new CannotRun({ message: `${problems.length} element problems` });
  }
  const sum = (c: Record<string, number>) => Object.values(c).reduce((a, b) => a + b, 0);
  const h = sum(holeCounts(resolvedAll(pcfElements))), u = sum(unverifiedCounts(resolvedAll(pcfElements)));
  const v = pcfElements.reduce((n, e) => n + verifiedSlots(e).length, 0);
  const c = stateCounts(resolvedAll(pcfElements));
  const line = (r: Record<string, number>) => Object.entries(r).map(([s, n]) => `${n} ${s}`).join(", ");
  yield* out(`nodes ${pcfElements.length} element nodes (${line(c.elements)}); ${Object.values(c.slots).reduce((a, b) => a + b, 0)} element-slot nodes (${line(c.slots)})`);
  yield* out(`pass  ${pcfElements.length} elements: one per element of pcf.json and the business, APQC's words verbatim, the output-type and level 1 contract rules hold over declared and verified values, every proposal's grades rerun and hold, ${pcfElements.filter((e) => valueOf(e.object) !== undefined).length} rewritten with our name and definition printed from their slots; ${v} verified, ${u - h} proposed, ${h} holes, none past the baseline`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--fix")));
}
