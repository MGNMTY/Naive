// Writes one program module per level 3 process from the element tree (B15, EE-340, plan row B4).
//
//   node packages/naive/importers/generate-programs.ts           write the program modules that are missing, every index, functions/programs.ts,
//                                               programs-graph.json and programs-facts.json
//   node packages/naive/importers/generate-programs.ts --check   exit 1 when a module or index is missing or an index differs, writing nothing
//
// For each level 3 element of packages/naive/src/functions/<function>/pcf/ it writes
// packages/naive/src/functions/<function>/programs/p<process>.ts, or program.ts in the process's own folder for a
// function in NESTED: one activity per level 4 child, its entry guard and
// exit check unwritten, a task per level 5 child as a hole, and the hand-written code steps of
// packages/naive/src/functions/code-steps.ts attached by the element they serve: a test to its activity's `when`, a body
// as a rule task numbered <activity>.N<k>, and one that names the process itself to the program's `unplaced` list.
// A process with no level 4 child gets no activity, which the check counts as a hole. Code steps that name no element
// (the intakes and reviews) wait on the intake and review mapping and are listed in packages/naive/src/checks/programs.json.
//
// programs-facts.json is the programs as due, the loop, prerequisites, skipped, phase proof and the function agents'
// briefs read them (B15 section 9). Its `renamed` maps each old workflow key to the program it became; it is history,
// carried from the file as it stands, and a key it maps to that is no program fails the run.
//
// A module that exists is never overwritten: once written it is source, and its holes are filled by pull request,
// Strategy 1.1.1 first. The indexes are rewritten on every run, and a rerun writes the same bytes.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../src/core/effect/errors.ts";
import { VentureFs } from "../src/core/effect/fs.ts";
import { out } from "../src/core/effect/print.ts";
import { runMain } from "../src/core/effect/run.ts";
import { hole, isDerived, isHole, isProposed, isVerified, type Element } from "../src/functions/metamodel/element.ts";
import { APQC_NAME } from "../src/functions/metamodel/apqc-names.ts";
import { pcfElements } from "../src/functions/metamodel/pcf-elements.ts";
import type { Program } from "../src/engine/program/program.ts";
import { graphWorkflowOf } from "../src/engine/program/graph.ts";
import { factOf, placeRouteOf, writeRouteOf, type Names, type ProgramFacts } from "../src/engine/program/facts.ts";
import { isOwed } from "../src/records/record-type.ts";
import { routes } from "../src/records/routes/routes.ts";
import { loadRoles } from "../src/roles/roles.ts";
import type { CodeStep } from "../src/engine/program/code.ts";
import { ALL_CODE_STEPS } from "../src/functions/code-steps.ts";

// A generated module imports the engine from `depth` folders below src/; the path is built so no literal import sits in this script.
const engineFrom = (depth: number) => (file: string): string => JSON.stringify([...Array<string>(depth).fill(".."), "engine", file].join("/"));

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const FN = "packages/naive/src/functions";

/** The 13 functions by APQC category number. */
export const FUNCTIONS = ["strategy", "products", "marketing-and-sales", "supply-chain", "service-delivery", "customer-service", "human-capital", "it", "finance", "assets", "risk-and-compliance", "external-relationships", "capabilities"] as const;

/** The function folder an element belongs to. Pure. */
export const folderOf = (id: string): string => FUNCTIONS[Number(id.split(".")[0]) - 1] ?? "strategy";
/**
 * The functions whose programs and rules live in folders nested by level: a folder per process group, process and
 * activity, the program beside its process and a file per task. The others keep `programs/p<process>.ts` until each is
 * merged with its engine code.
 */
export const NESTED: ReadonlySet<string> = new Set(["customer-service"]);
/** An element's own folder name: its id and APQC's name. Pure. */
export const elementFolder = (id: string): string => `${id}-${(APQC_NAME[id] ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
/** An element's folder below its function's folder, a folder per level from level 2 down. Pure. */
export const nestedPath = (id: string): string => id.split(".").slice(1).map((_, i) => elementFolder(id.split(".").slice(0, i + 2).join("."))).join("/");
/** A process's file name in the flat folders. Pure. */
export const flatFile = (id: string): string => `p${id.replaceAll(".", "-")}.ts`;
/** A process's program module, below its function's folder. Pure. */
export const programFile = (id: string): string => NESTED.has(folderOf(id)) ? `${nestedPath(id)}/program.ts` : `programs/${flatFile(id)}`;
/** A function's index of programs, below its folder. Pure. */
export const indexFile = (fn: string): string => NESTED.has(fn) ? "programs.ts" : "programs/index.ts";
/** A program's export name in an index. Pure. */
export const programName = (id: string): string => `p${id.replaceAll(".", "_")}`;
/** An element's export name in its pcf module. Pure, the same rule as packages/naive/importers/generate-pcf-elements.ts. */
const elementName = (id: string): string => `e${id.replaceAll(".", "_")}`;

const quote = (s: string): string => JSON.stringify(s);

/** The source of a new program module for one process. Pure. */
export const programSource = (p: Element, elements: readonly Element[], steps: readonly CodeStep[]): string => {
  const kids = (id: string) => elements.filter((e) => e.parent === id);
  const fn = folderOf(p.id);
  const below = programFile(p.id).split("/").length - 1, engine = engineFrom(below + 2);
  const mine = steps.filter((c) => c.element !== null && (c.element === p.id || c.element.startsWith(`${p.id}.`)));
  const ref = (c: CodeStep) => `codeStep(CODE_STEPS, ${quote(c.from)}, ${quote(c.step)}, ${quote(c.kind)})`;
  const activities = kids(p.id).map((a) => {
    const tests = mine.filter((c) => c.kind === "test" && c.element === a.id);
    const bodies = mine.filter((c) => c.kind === "body" && c.element === a.id);
    const tasks = [
      ...kids(a.id).map((t) => `        ${quote(t.id)}: task.hole(${quote(APQC_NAME[t.id] ?? t.id)}, "not written yet"),`),
      ...bodies.map((c, i) => `        ${quote(`${a.id}.N${i + 1}`)}: task.code.rule(${quote(c.step.replaceAll("-", " "))}, ${ref(c)}),`),
    ];
    return [
      `    ${quote(a.id)}: activity({`,
      `      title: ${quote(APQC_NAME[a.id] ?? a.id)},`,
      "      entry: unwritten,",
      "      exit: unchecked,",
      ...(tests.length ? [`      when: [${tests.map((c) => `asWhen(${ref(c)})`).join(", ")}],`] : []),
      tasks.length ? `      tasks: {\n${tasks.join("\n")}\n      },` : "      tasks: {},",
      "    }),",
    ].join("\n");
  });
  const unplaced = mine.filter((c) => c.element === p.id || !kids(p.id).some((a) => a.id === c.element));
  const usesCode = mine.length > 0;
  const usesWhen = mine.some((c) => c.kind === "test" && kids(p.id).some((a) => a.id === c.element));
  const names = ["process", ...(activities.length ? ["activity", "task", "unchecked", "unwritten"] : []), ...(usesWhen ? ["asWhen"] : [])].toSorted();
  return [
    `// ${fn} ${p.id} "${APQC_NAME[p.id] ?? p.id}". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).`,
    "// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.",
    "",
    `import { ${elementName(p.id)} } from "${"../".repeat(below)}pcf/${flatFile(p.id)}";`,
    ...(usesCode ? [`import { CODE_STEPS } from ${engine(`element-code/${fn}.ts`)};`, `import { codeStep } from ${engine("program/code.ts")};`] : []),
    `import { ${names.join(", ")} } from ${engine("program/program.ts")};`,
    "",
    `export const program = process(${elementName(p.id)}, {`,
    ...(APQC_NAME[p.id] ? [`  title: ${quote(APQC_NAME[p.id] as string)},`] : []),
    activities.length ? `  activities: {\n${activities.join("\n")}\n  },` : "  activities: {},",
    ...(unplaced.length ? [`  unplaced: [${unplaced.map(ref).join(", ")}],`] : []),
    "});",
    "",
  ].join("\n");
};

/** The source of one function's index of programs. Pure. */
export const indexSource = (fn: string, processes: readonly string[]): string => [
  `// Every program of ${fn}, one per level 3 process. Written by packages/naive/importers/generate-programs.ts on every run; do not edit.`,
  "",
  `import type { Program } from ${engineFrom(indexFile(fn).split("/").length + 1)("program/program.ts")};`,
  ...processes.map((id) => `import { program as ${programName(id)} } from "./${programFile(id).replace(/^programs\//, "")}";`),
  "",
  "/** Every program of this function, in hierarchy order. */",
  `export const programs: readonly Program[] = [${processes.length ? `\n${processes.map((id) => `  ${programName(id)},`).join("\n")}\n` : ""}];`,
  "",
].join("\n");

/** The source of the list of every program, the 13 indexes in APQC's order. Pure. */
export const allSource = (): string => [
  "// Every program of the 13 functions. Written by packages/naive/importers/generate-programs.ts on every run; do not edit.",
  "",
  `import type { Program } from "../engine/program/program.ts";`,
  ...FUNCTIONS.map((fn) => `import { programs as ${fn.replaceAll("-", "_")} } from "./${fn}/${indexFile(fn)}";`),
  "",
  "/** Every program, one per level 3 process, by function in APQC's order. */",
  `export const allPrograms: readonly Program[] = [${FUNCTIONS.map((fn) => `...${fn.replaceAll("-", "_")}`).join(", ")}];`,
  "",
].join("\n");

/**
 * The role an element's mechanism names, or null (EE-487). A hole, a rule and a proposal name none, because nothing settled
 * them, and neither does a mechanism outside the box. No role has a handle an element can import, so a declared
 * mechanism names one as an owed name, which counts once the role library has a role of that id. Pure.
 */
export const mechanismRole = (slot: Element["mechanism"], roles: ReadonlySet<string>): string | null => {
  if (isHole(slot) || isDerived(slot) || isProposed(slot)) return null;
  const { role, place } = isVerified(slot) ? slot.value : slot;
  return place === "inside" && isOwed(role) && role.owed === "role" && roles.has(role.id) ? role.id : null;
};

/** The roles the library has, which is what a mechanism is held to. */
const LIBRARY: ReadonlySet<string> = new Set(loadRoles().keys());
/** The mechanism slot of one process's element. Pure. */
const mechanismOf = (process: string): Element["mechanism"] => pcfElements.find((e) => e.id === process)?.mechanism ?? hole("no such element");

/** A record type handle as its route in the route table, and a process handle as its program key. A type with no route keeps its id, which check-programs refuses. */
export const NAMES: Names = { routeOf: (type) => writeRouteOf(routes(), type.id) ?? type.id, placeOf: (type) => placeRouteOf(routes(), type.id) ?? type.id, keyOf: (process) => `${folderOf(process)}/${process}`, roleOf: (process) => mechanismRole(mechanismOf(process), LIBRARY) };

/** The text of functions/programs-graph.json: every program as the element graph reads it. Pure. */
export const graphSource = (programs: readonly Program[]): string =>
  `${JSON.stringify({ workflows: programs.map((p) => graphWorkflowOf(p, NAMES.placeOf)) }, null, 2)}\n`;

/**
 * The text of functions/programs-facts.json: every program as due, the loop, prerequisites, skipped, phase proof and
 * the briefs read it, and the old workflow keys under the program each became. `renamed` is history: the run log,
 * meetings and time boxes still name old keys, so it is carried from the file as it stands and never derived again,
 * and every key it maps to must be a program. Pure.
 */
export const factsSource = (programs: readonly Program[], renamed: Readonly<Record<string, string>>): string | { readonly error: string } => {
  const facts = programs.map((p) => factOf(p, folderOf(p.id), NAMES));
  const keys = new Set(facts.map((f) => f.key));
  const lost = Object.entries(renamed).filter(([, to]) => !keys.has(to));
  if (lost.length) return { error: `programs-facts.json renames ${lost.map(([from, to]) => `${from} to ${to}`).slice(0, 5).join(", ")}, which ${lost.length === 1 ? "is" : "are"} no program` };
  const sorted = Object.fromEntries(Object.entries(renamed).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  return `${JSON.stringify({ programs: facts, renamed: sorted } satisfies ProgramFacts, null, 2)}\n`;
};

const generate = Effect.fnUntraced(function* (check: boolean) {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  let wrote = 0, kept = 0;
  const off: string[] = [];
  for (const fn of FUNCTIONS) {
    const processes = pcfElements.filter((e) => e.level === 3 && folderOf(e.id) === fn).map((e) => e.id);
    const dir = join(ROOT, FN, fn);
    for (const id of processes) {
      const path = join(dir, programFile(id));
      if (yield* io(fs.exists(path))) { kept++; continue; }
      if (check) { off.push(`${fn}/${programFile(id)} is missing`); continue; }
      yield* io(fs.writeText(path, programSource(pcfElements.find((e) => e.id === id) as Element, pcfElements, ALL_CODE_STEPS)));
      wrote++;
    }
    const index = join(dir, indexFile(fn));
    const text = indexSource(fn, processes);
    const was = (yield* io(fs.exists(index))) ? yield* io(fs.readText(index)) : null;
    if (was === text) continue;
    if (check) off.push(`${fn}/${indexFile(fn)} ${was === null ? "is missing" : "differs from the generator's"}`);
    else yield* io(fs.writeText(index, text));
  }
  const all = join(ROOT, FN, "programs.ts");
  const allWas = (yield* io(fs.exists(all))) ? yield* io(fs.readText(all)) : null;
  if (allWas !== allSource()) {
    if (check) off.push(`programs.ts ${allWas === null ? "is missing" : "differs from the generator's"}`);
    else yield* io(fs.writeText(all, allSource()));
  }
  // The engine reads the programs as data, by path, the way it read workflow files, so the units keep their order.
  const list = new URL(["..", "src", "functions", "programs.ts"].join("/"), import.meta.url).href;
  const loaded = yield* Effect.tryPromise({ try: () => import(list), catch: (cause) => new CannotRun({ message: `cannot load functions/programs.ts: ${String(cause)}`, cause }) });
  const graphPath = join(ROOT, FN, "programs-graph.json");
  const graphText = graphSource((loaded as { allPrograms: readonly Program[] }).allPrograms);
  const graphWas = (yield* io(fs.exists(graphPath))) ? yield* io(fs.readText(graphPath)) : null;
  if (graphWas !== graphText) {
    if (check) off.push(`programs-graph.json ${graphWas === null ? "is missing" : "differs from the generator's"}`);
    else yield* io(fs.writeText(graphPath, graphText));
  }
  const factsPath = join(ROOT, FN, "programs-facts.json");
  const factsWas = (yield* io(fs.exists(factsPath))) ? yield* io(fs.readText(factsPath)) : null;
  const renamed = factsWas === null ? {} : ((JSON.parse(factsWas) as Partial<ProgramFacts>).renamed ?? {});
  const factsText = factsSource((loaded as { allPrograms: readonly Program[] }).allPrograms, renamed);
  if (typeof factsText !== "string") return yield* new CannotRun({ message: factsText.error });
  if (factsWas !== factsText) {
    if (check) off.push(`programs-facts.json ${factsWas === null ? "is missing" : "differs from the generator's"}`);
    else yield* io(fs.writeText(factsPath, factsText));
  }
  if (off.length) {
    for (const o of off.slice(0, 30)) yield* out(`FAIL  ${o}`);
    return yield* new CannotRun({ message: `${off.length} program modules or indexes are not as the generator writes them: run node packages/naive/importers/generate-programs.ts` });
  }
  yield* out(check ? `pass  ${kept} program modules and 13 indexes, one per level 3 process` : `wrote ${wrote} program modules, kept ${kept}, and the 13 indexes`);
});

if (import.meta.url === `file://${process.argv[1]}`) runMain(generate(process.argv.includes("--check")));
