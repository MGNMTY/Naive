// Writes one TypeScript module per element group of APQC's framework, every slot a proposal from the evidence or a hole (EE-336, EE-337).
//
//   node scripts/generate-pcf-elements.ts           write the modules that are missing, and the indexes
//   node scripts/generate-pcf-elements.ts --check   exit 1 when a module or index is missing or an index differs, writing nothing
//
// It reads packages/naive/src/functions/pcf.json (the hierarchy), pcf-definitions/definitions.json (each
// definition verbatim) and metamodel/proposals.json (each slot's proposal from the evidence, with its source). Under packages/naive/src/functions/<function>/pcf/ it writes
// p<n>-0.ts for the function element (the level 1 contract, authored and verified by a person), p<group>.ts for each process
// group, p<process>.ts for each process with its activities and tasks, and index.ts with the list of them all; packages/naive/src/functions/metamodel/pcf-elements.ts lists the business (level 0) and the 13.
// A module that exists is never overwritten: once written it is source, and a function pass fills its holes by
// pull request. The indexes are rewritten on every run, and a rerun writes the same bytes.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../packages/naive/src/core/effect/errors.ts";
import { VentureFs } from "../packages/naive/src/core/effect/fs.ts";
import { out } from "../packages/naive/src/core/effect/print.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";
import { gradesOf } from "../packages/naive/src/functions/metamodel/element.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FN = "packages/naive/src/functions";

type Pcf = { elements: { id: string, name: string, pcf: number, level: number }[] };
type Defs = { definitions: Record<string, string> };
type Dept = { departments: { id: string, apqc: { id: string } }[] };
type Prop = { value: unknown, source: string, p: number | null };
type Props = { proposals: Record<string, Record<string, Prop>> };
const SLOT_ORDER = ["outputs", "output_types", "inputs", "controls", "mechanism", "trigger", "conditions", "purpose", "arrows"] as const;

/** The module name of a group or process: p plus its hierarchy id with dashes. */
export const fileOf = (id: string): string => `p${id.replaceAll(".", "-")}.ts`;
/** The export name of an element: e plus its hierarchy id with underscores. */
export const nameOf = (id: string): string => `e${id.replace(/\.0$/, "").replaceAll(".", "_")}`;
/** The parent's hierarchy id: a category's is null (the business), a group's is its category N.0. */
export const parentOf = (id: string, level: number): string => {
  if (level === 1) return "0";
  const parts = id.split(".");
  return level === 2 ? `${parts[0]}.0` : parts.slice(0, -1).join(".");
};

const HEADER = "// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.\n// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.\n";

/** A slot as code: a proposal naming its source, its probability and the grades its evidence earns, or a hole. */
const slotCode = (slot: string, p: Prop | undefined, apqc: { pcf_id: number, name: string, definition: string }): string => {
  if (!p) return `hole("not derived yet")`;
  const grades = gradesOf(apqc, slot, p.value, p.p);
  return `proposed(${JSON.stringify(p.value)}, ${p.source}, ${p.p === null ? "null" : p.p}${grades.length ? `, ${JSON.stringify(grades)}` : ""})`;
};

/** One element as code: its head, then every slot, each a proposal from the evidence or a hole. */
export const elementCode = (e: Pcf["elements"][number], definition: string, props: Record<string, Prop> = {}): string => {
  const apqc = { pcf_id: e.pcf, name: e.name, definition };
  return [
  `export const ${nameOf(e.id)}: Element = {`,
  `  id: ${JSON.stringify(e.id)}, level: ${e.level}, parent: ${JSON.stringify(parentOf(e.id, e.level))},`,
  `  apqc: { pcf_id: ${e.pcf}, name: ${JSON.stringify(e.name)}, definition: ${JSON.stringify(definition)} },`,
  `  verb: { generic: ${slotCode("verb.generic", props["verb.generic"], apqc)}, content: ${slotCode("verb.content", props["verb.content"], apqc)} },`,
  ...SLOT_ORDER.map((s) => `  ${s}: ${slotCode(s, props[s], apqc)},`),
  `};`,
  ``,
  ].join("\n");
};

/** The imports a module of elements needs: the helpers and the source constants its proposals name. */
const importsFor = (body: string, metamodel: string): string => {
  const used = ["JEV_GENERIC_VERB", "NAME_PARSE", "VERB_CLASS", "DEFINITION_CUE", "PAIRWISE_ARROWS"].filter((c) => new RegExp(`, ${c}\\b`).test(body));
  const helpers = ["hole", "proposed"].filter((h) => body.includes(`${h}(`));
  return `import { ${[...helpers, "type Element"].join(", ")} } from "${metamodel}/element.ts";\n${used.length ? `import { ${used.join(", ")} } from "${metamodel}/sources.ts";\n` : ""}`;
};

/** Every file the generator owns, as path and text; `fixed` files are rewritten each run, the rest only when missing. */
export const plan = (pcf: Pcf, defs: Defs, depts: Dept, props: Props = { proposals: {} }): { path: string, text: string, fixed: boolean }[] => {
  const files: { path: string, text: string, fixed: boolean }[] = [];
  const folderOf = new Map(depts.departments.map((d) => [d.apqc.id.split(".")[0], d.id]));
  const def = (id: string) => defs.definitions[id] ?? "";
  const code = (e: Pcf["elements"][number]) => elementCode(e, def(e.id), props.proposals[e.id]);
  const top: string[] = [];
  for (const cat of pcf.elements.filter((e) => e.level === 1)) {
    const n = cat.id.split(".")[0] ?? "";
    const folder = folderOf.get(n);
    if (!folder) continue;
    const dir = `${FN}/${folder}/pcf`;
    const mods: { file: string, names: string[] }[] = [];
    files.push({ path: `${dir}/${fileOf(cat.id)}`, text: `${HEADER}${importsFor(code(cat), "../../metamodel")}\n${code(cat)}`, fixed: false });
    mods.push({ file: fileOf(cat.id), names: [nameOf(cat.id)] });
    for (const g of pcf.elements.filter((e) => e.level === 2 && e.id.split(".")[0] === n)) {
      files.push({ path: `${dir}/${fileOf(g.id)}`, text: `${HEADER}${importsFor(code(g), "../../metamodel")}\n${code(g)}`, fixed: false });
      mods.push({ file: fileOf(g.id), names: [nameOf(g.id)] });
      for (const p of pcf.elements.filter((e) => e.level === 3 && parentOf(e.id, 3) === g.id)) {
        const kids = pcf.elements.filter((e) => e.level > 3 && e.id.startsWith(`${p.id}.`));
        const body = [p, ...kids].map(code).join("\n");
        files.push({ path: `${dir}/${fileOf(p.id)}`, text: `${HEADER}${importsFor(body, "../../metamodel")}\n${body}`, fixed: false });
        mods.push({ file: fileOf(p.id), names: [p, ...kids].map((e) => nameOf(e.id)) });
      }
    }
    const imports = mods.map((m) => `import { ${m.names.join(", ")} } from "./${m.file}";`).join("\n");
    const all = mods.flatMap((m) => m.names);
    files.push({ path: `${dir}/index.ts`, fixed: true, text: `${HEADER}import type { Element } from "../../metamodel/element.ts";\n${imports}\n\n/** Every element of this function, the function first, in hierarchy order. */\nexport const elements: readonly Element[] = [\n${all.map((x) => `  ${x},`).join("\n")}\n];\n` });
    top.push(folder);
  }
  files.push({ path: `${FN}/metamodel/pcf-elements.ts`, fixed: true, text: `${HEADER}import { open, type Element } from "./element.ts";\n${top.map((f) => `import { elements as ${f.replaceAll("-", "_")} } from "../${f}/pcf/index.ts";`).join("\n")}\n\n/** Level 0: the business itself, the root every function sits under. */\nexport const business: Element = open({ id: "0", level: 0, parent: null, apqc: null });\n\n/** Every element of levels 0 to 5, the business first, then the 13 functions in APQC's order. */\nexport const pcfElements: readonly Element[] = [\n  business,\n${top.map((f) => `  ...${f.replaceAll("-", "_")},`).join("\n")}\n];\n` });
  return files;
};

const generate = Effect.fnUntraced(function* (check: boolean): Effect.fn.Return<void, CannotRun, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const read = <T>(p: string) => fs.readText(join(ROOT, p)).pipe(
    Effect.flatMap((t) => Effect.try({ try: () => JSON.parse(t) as T, catch: () => new CannotRun({ message: `${p}: not JSON` }) })),
    Effect.mapError((e) => e instanceof CannotRun ? e : new CannotRun({ message: `${p}: ${String(e)}` })),
  );
  const files = plan(yield* read<Pcf>(`${FN}/pcf.json`), yield* read<Defs>(`${FN}/pcf-definitions/definitions.json`), yield* read<Dept>(`${FN}/departments.json`), yield* read<Props>(`${FN}/metamodel/proposals.json`));
  const wrong: string[] = [];
  let wrote = 0;
  for (const f of files) {
    const at = join(ROOT, f.path);
    const has = yield* fs.exists(at);
    const same = has && f.fixed ? (yield* fs.readText(at).pipe(Effect.orElseSucceed(() => ""))) === f.text : has;
    if (same) continue;
    if (check) { wrong.push(f.path); continue; }
    yield* fs.makeDirectory(join(at, "..")).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
    yield* fs.writeText(at, f.text).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
    wrote++;
  }
  if (check && wrong.length > 0) return yield* new CannotRun({ message: `${wrong.length} element files missing or stale, first ${wrong[0]}; run node scripts/generate-pcf-elements.ts` });
  yield* out(check ? `${files.length} element files present and indexes current` : `wrote ${wrote} of ${files.length} element files`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(generate(process.argv.includes("--check")));
}
