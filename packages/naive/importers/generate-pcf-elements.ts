// Writes one TypeScript module per element group of APQC's framework, every slot a proposal from the evidence or a hole (EE-336, EE-337).
//
//   node packages/naive/importers/generate-pcf-elements.ts           write the modules that are missing, and the indexes
//   node packages/naive/importers/generate-pcf-elements.ts --check   exit 1 when a module or index is missing or an index differs, writing nothing
//
// It reads packages/naive/src/functions/pcf.json (the hierarchy), pcf-definitions/definitions.json (each
// definition verbatim) and metamodel/proposals.json (each slot's proposal from the evidence, with its source). Under packages/naive/src/functions/<function>/pcf/ it writes
// p<n>-0.ts for the function element (the level 1 contract, authored and verified by a person), p<group>.ts for each process
// group, p<process>.ts for each process with its activities and tasks, and index.ts with the list of them all; packages/naive/src/functions/metamodel/pcf-elements.ts lists the business (level 0) and the 13.
// A module that exists is never overwritten: once written it is source, and a function pass fills its holes by
// pull request. The indexes are rewritten on every run, and a rerun writes the same bytes.
// Our name and definition are printed from the slots (EE-483): after the modules, it reads every element back and
// prints our two comment lines above each rewritten element, under APQC's, and writes
// packages/naive/src/functions/metamodel/our-definitions.ts, every rewritten element's name and definition by id.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../src/core/effect/errors.ts";
import { VentureFs } from "../src/core/effect/fs.ts";
import { out } from "../src/core/effect/print.ts";
import { runMain } from "../src/core/effect/run.ts";
import { gradesOf } from "../src/functions/metamodel/element.ts";
import { apqcComment, nameOf } from "../src/functions/metamodel/apqc-comment.ts";
import { OURS_FILE, oursSource, withOurs } from "../src/functions/metamodel/prose.ts";
export { apqcComment, nameOf };

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const FN = "packages/naive/src/functions";

type Pcf = { elements: { id: string, name: string, pcf: number, level: number }[] };
type Defs = { definitions: Record<string, string> };
type Dept = { departments: { id: string, apqc: { id: string } }[] };
type Prop = { value: unknown, source: string, p: number | null };
type Props = { proposals: Record<string, Record<string, Prop>> };
const SLOT_ORDER = ["outputs", "output_types", "inputs", "controls", "mechanism", "trigger", "conditions", "purpose", "arrows"] as const;

/** The module name of a group or process: p plus its hierarchy id with dashes. */
export const fileOf = (id: string): string => `p${id.replaceAll(".", "-")}.ts`;
/** The parent's hierarchy id: a category's is null (the business), a group's is its category N.0. */
export const parentOf = (id: string, level: number): string => {
  if (level === 1) return "0";
  const parts = id.split(".");
  return level === 2 ? `${parts[0]}.0` : parts.slice(0, -1).join(".");
};

const HEADER = "// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.\n// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.\n";

/**
 * A proposal's value as code. A proposed input names a phrase of APQC's definition, never a record type, so it is
 * written as an owed name carrying the phrase (EE-483): it compiles, and it is counted until a record type replaces it.
 */
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** A phrase a model proposed for a role, a control or a trigger: an owed name carrying the phrase, never a bare string. */
const owedCode = (words: string, kind: "role" | "control" | "trigger"): string => `owed(${JSON.stringify(slug(words))}, "${kind}", "a phrase of APQC's definition, not a ${kind}", ${JSON.stringify(words)})`;
export const valueCode = (slot: string, value: unknown): string =>
  slot === "inputs" && Array.isArray(value)
    ? `[${(value as { record_type: string, place: string }[]).map((v) => `{ record: owed(${JSON.stringify(slug(v.record_type))}, "record-type", "a phrase of APQC's definition, not a record type", ${JSON.stringify(v.record_type)}), "place":${JSON.stringify(v.place)}}`).join(",")}]`
    : slot === "arrows" && Array.isArray(value)
    ? `[${(value as { to: string, kind: string }[]).map((v) => `{"to":${handleOf(v.to)},"kind":${JSON.stringify(v.kind)}}`).join(",")}]`
    : slot === "controls" && Array.isArray(value)
    ? `[${(value as { ref: string, source: string }[]).map((v) => `{"ref":${owedCode(v.ref, "control")},"source":${JSON.stringify(v.source)}}`).join(",")}]`
    : slot === "mechanism" && typeof value === "object" && value !== null
    ? `{"role":${owedCode((value as { role: string }).role, "role")},"place":${JSON.stringify((value as { place: string }).place)}}`
    : slot === "trigger" && typeof value === "object" && value !== null
    ? `[{"kind":${JSON.stringify((value as { kind: string }).kind)},"ref":${owedCode((value as { ref: string }).ref, "trigger")}}]`
    : JSON.stringify(value);

/** A slot as code: a proposal naming its source, its probability and the grades its evidence earns, or a hole. */
const slotCode = (slot: string, p: Prop | undefined, apqc: { name: string, definition: string }): string => {
  if (!p) return `hole("not derived yet")`;
  const grades = gradesOf(apqc, slot, p.value, p.p);
  return `proposed(${valueCode(slot, p.value)}, ${p.source}, ${p.p === null ? "null" : p.p}${grades.length ? `, ${JSON.stringify(grades)}` : ""})`;
};

/** The name of an element's handle (EE-483): E5_1_1 for 5.1.1, E9 for 9.0, BUSINESS for the business. Pure. */
export const handleOf = (id: string): string => id === "0" ? "BUSINESS" : nameOf(id).toUpperCase();

/** One function's handles module: a handle per element, importing no element. Pure. */
export const handlesSource = (ids: readonly string[]): string =>
  `// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (packages/naive/src/functions/pcf.json). Never edited by hand.\n// One handle per element of this function (EE-483). An element names another element by importing its handle; this module imports no element, so two elements can name each other.\nimport { elementId } from "../../../core/element-id.ts";\n\n${ids.map((i) => `export const ${handleOf(i)} = elementId(${JSON.stringify(i)});\n`).join("")}`;


/** One element as code: its head, then every slot, each a proposal from the evidence or a hole. */
export const elementCode = (e: Pcf["elements"][number], definition: string, props: Record<string, Prop> = {}): string => {
  const apqc = { pcf_id: e.pcf, name: e.name, definition };
  return [
  ...apqcComment(e.pcf, e.name, definition),
  `export const ${nameOf(e.id)}: Element = {`,
  `  id: ${JSON.stringify(e.id)}, level: ${e.level}, parent: ${handleOf(parentOf(e.id, e.level))},`,
  `  pcf_id: ${e.pcf},`,
  `  verb: { generic: ${slotCode("verb.generic", props["verb.generic"], apqc)}, content: ${slotCode("verb.content", props["verb.content"], apqc)} },`,
  `  object: hole("not derived yet"),`,
  ...SLOT_ORDER.map((s) => `  ${s}: ${slotCode(s, props[s], apqc)},`),
  `};`,
  ``,
  ].join("\n");
};

/** The imports a module of elements needs: the helpers and the source constants its proposals name. */
const importsFor = (body: string, metamodel: string, own = "", folders: ReadonlyMap<string, string> = new Map()): string => {
  const used = ["JEV_GENERIC_VERB", "NAME_PARSE", "VERB_CLASS", "DEFINITION_CUE", "PAIRWISE_ARROWS"].filter((c) => new RegExp(`, ${c}\\b`).test(body));
  const helpers = ["hole", "proposed"].filter((h) => body.includes(`${h}(`));
  const order = (h: string) => h.slice(1).split("_").map(Number);
  const byNumber = (a: string, b: string) => { const x = order(a), y = order(b); for (let k = 0; k < Math.max(x.length, y.length); k++) if ((x[k] ?? -1) !== (y[k] ?? -1)) return (x[k] ?? -1) - (y[k] ?? -1); return 0; };
  const handles = [...new Set(body.match(/\bE\d+(?:_\d+)*\b/g) ?? [])];
  const groups = [...new Set(handles.map((h) => String(order(h)[0])))].sort((a, b) => Number(a) - Number(b));
  const handleImports = groups.filter((n) => n === own || folders.has(n)).map((n) =>
    `import { ${handles.filter((h) => String(order(h)[0]) === n).sort(byNumber).join(", ")} } from "${n === own ? "./handles.ts" : `../../${folders.get(n)}/pcf/handles.ts`}";\n`).join("");
  return `import { ${[...helpers, "type Element"].join(", ")} } from "${metamodel}/element.ts";\n${/\bBUSINESS\b/.test(body) ? `import { BUSINESS } from "../../../core/element-id.ts";\n` : ""}${handleImports}${body.includes("owed(") ? `import { owed } from "${metamodel.replace(/metamodel$/, "")}../records/record-type.ts";\n` : ""}${used.length ? `import { ${used.join(", ")} } from "${metamodel}/sources.ts";\n` : ""}`;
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
    files.push({ path: `${dir}/${fileOf(cat.id)}`, text: `${HEADER}${importsFor(code(cat), "../../metamodel", n, folderOf)}\n${code(cat)}`, fixed: false });
    mods.push({ file: fileOf(cat.id), names: [nameOf(cat.id)] });
    for (const g of pcf.elements.filter((e) => e.level === 2 && e.id.split(".")[0] === n)) {
      files.push({ path: `${dir}/${fileOf(g.id)}`, text: `${HEADER}${importsFor(code(g), "../../metamodel", n, folderOf)}\n${code(g)}`, fixed: false });
      mods.push({ file: fileOf(g.id), names: [nameOf(g.id)] });
      for (const p of pcf.elements.filter((e) => e.level === 3 && parentOf(e.id, 3) === g.id)) {
        const kids = pcf.elements.filter((e) => e.level > 3 && e.id.startsWith(`${p.id}.`));
        const body = [p, ...kids].map(code).join("\n");
        files.push({ path: `${dir}/${fileOf(p.id)}`, text: `${HEADER}${importsFor(body, "../../metamodel", n, folderOf)}\n${body}`, fixed: false });
        mods.push({ file: fileOf(p.id), names: [p, ...kids].map((e) => nameOf(e.id)) });
      }
    }
    files.push({ path: `${dir}/handles.ts`, fixed: true, text: handlesSource(pcf.elements.filter((e) => e.id.split(".")[0] === n).map((e) => e.id)) });
    const imports = mods.map((m) => `import { ${m.names.join(", ")} } from "./${m.file}";`).join("\n");
    const all = mods.flatMap((m) => m.names);
    files.push({ path: `${dir}/index.ts`, fixed: true, text: `${HEADER}${importsFor("", "../../metamodel")}${imports}\n\n/** Every element of this function, the function first, in hierarchy order. */\nexport const elements: readonly Element[] = [\n${all.map((x) => `  ${x},`).join("\n")}\n];\n` });
    top.push(folder);
  }
  files.push({ path: `${FN}/metamodel/apqc-names.ts`, fixed: true, text: `// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (packages/naive/src/functions/pcf.json). Never edited by hand.\n// APQC's name for each element, by the element's id, for the places that print APQC's own words: a title, a comment. An element holds only APQC's id (EE-483).\nexport const APQC_NAME: Readonly<Record<string, string>> = {\n${pcf.elements.map((e) => `  ${JSON.stringify(e.id)}: ${JSON.stringify(e.name)},`).join("\n")}\n};\n` });
  files.push({ path: `${FN}/metamodel/pcf-elements.ts`, fixed: true, text: `${HEADER}import { open, type Element } from "./element.ts";\n${top.map((f) => `import { elements as ${f.replaceAll("-", "_")} } from "../${f}/pcf/index.ts";`).join("\n")}\n\n/** Level 0: the business itself, the root every function sits under. */\nexport const business: Element = open({ id: "0", level: 0, parent: null, pcf_id: null });\n\n/** Every element of levels 0 to 5, the business first, then the 13 functions in APQC's order. */\nexport const pcfElements: readonly Element[] = [\n  business,\n${top.map((f) => `  ...${f.replaceAll("-", "_")},`).join("\n")}\n];\n` });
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
  if (check && wrong.length > 0) return yield* new CannotRun({ message: `${wrong.length} element files missing or stale, first ${wrong[0]}; run node packages/naive/importers/generate-pcf-elements.ts` });
  // Our name and definition, printed from the slots of every element as the modules now stand.
  const { pcfElements } = yield* Effect.tryPromise({
    try: () => import("../src/functions/metamodel/pcf-elements.ts"),
    catch: (e) => new CannotRun({ message: `pcf-elements.ts: ${String(e)}` }),
  });
  const ours = [
    { path: OURS_FILE, text: oursSource(pcfElements) },
    ...(yield* Effect.forEach(files.filter((f) => /\/p[0-9-]+\.ts$/.test(f.path)), (f) =>
      fs.readText(join(ROOT, f.path)).pipe(Effect.map((t) => ({ path: f.path, text: withOurs(t, pcfElements) })), Effect.mapError((e) => new CannotRun({ message: String(e) }))))),
  ];
  let printed = 0;
  for (const f of ours) {
    const at = join(ROOT, f.path);
    const now = (yield* fs.exists(at)) ? yield* fs.readText(at).pipe(Effect.orElseSucceed(() => "")) : null;
    if (now === f.text) continue;
    if (check) { wrong.push(f.path); continue; }
    yield* fs.writeText(at, f.text).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
    printed++;
  }
  if (check && wrong.length > 0) return yield* new CannotRun({ message: `${wrong.length} files do not hold our name and definition as the slots print them, first ${wrong[0]}; run node packages/naive/importers/generate-pcf-elements.ts` });
  yield* out(check ? `${files.length} element files present and indexes current; our names and definitions as the slots print them` : `wrote ${wrote} of ${files.length} element files; printed our name and definition into ${printed} files`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(generate(process.argv.includes("--check")));
}
