// Checks the catalog of standards (EE-150): packages/naive/src/terms/standards/<id>.json holds one outside standard per
// file, with what we take from it, its status, the nouns and record types that use it and the gaps found in it.
//
//   node packages/naive/src/terms/standards-test.ts               fixture cases, then the repository
//   node packages/naive/src/terms/standards-test.ts --root <dir>  one tree only, exit 1 on any problem
//
// The schema (packages/naive/src/records/standard.schema.json) is checked by packages/naive/src/records/validate.ts.
// This checks what crosses files:
//   S1 every file parses and its id is its file name;
//   S2 every noun it names is a noun in packages/naive/src/terms/ontology.json that is not retired;
//   S3 every record type it names is a record type in packages/naive/src/records/data-model.json;
//   S4 an adopted or mapped standard names at least one noun, record type or view that uses it, or the master design
//      (docs/master/**/*.md) names it, since a standard such as arc42 or MDA is used by the design and by no record, or
//      a pair of a verb and a noun imports it, since what an element's work is held to is written in its pair (EE-522);
//   S5 a standard not yet confirmed at its url (checked is null) says why in note;
//   S6 no record holds used_by.views: the views that cite a standard are one shard per view in
//      packages/naive/src/terms/standards/views/ (standards-view-shards), and every shard is well formed, names a view
//      folder of docs/master with a README.md, and lists only standards the catalog holds, each once.
// Fails closed: a file that cannot be read or parsed is a failure, never a pass. It decides references and shape,
// never whether a thing falls under a term, so it does not reach the EE-095 engine.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { namedIn } from "./standards/check-adopted.ts";
import type { DataModel, OntologyMetamodel, Standard } from "../records/types/records.d.ts";

const STANDARDS = "packages/naive/src/terms/standards";
const ONTOLOGY = "packages/naive/src/terms/ontology.json";
const DATA_MODEL = "packages/naive/src/records/data-model.json";

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, "utf8"));

const VIEW_SHARDS = `${STANDARDS}/views`;

/** A view's shard file name: the view with every character outside [A-Za-z0-9._-] written as ~xx. */
const viewShardName = (view: string): string =>
  view.replace(/[^A-Za-z0-9._-]/g, (c) => "~" + c.charCodeAt(0).toString(16).padStart(2, "0")) + ".json";

interface ViewShard { readonly file: string; readonly view: string; readonly standards: readonly string[] }

/** Every view shard (standards-view-shards): one file per view, { view, standards }, named by its view. Throws on a
 *  shard that does not parse or has another shape, or whose file name is not its view's. */
function readViewShards(root: string): ViewShard[] {
  const dir = join(root, VIEW_SHARDS);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((file) => {
    const path = `${VIEW_SHARDS}/${file}`;
    const body = readJson(join(dir, file)) as { view?: unknown; standards?: unknown } | null;
    if (body === null || typeof body !== "object" || Array.isArray(body)) throw new Error(`${path}: a view shard is a JSON object`);
    const { view, standards } = body;
    if (typeof view !== "string" || !Array.isArray(standards) || !standards.every((s) => typeof s === "string")) {
      throw new Error(`${path}: a view shard is { "view": <view>, "standards": [<standard id>, ...] }`);
    }
    if (file !== viewShardName(view)) throw new Error(`${path}: is not the shard of view ${view}, which is ${viewShardName(view)}`);
    return { file: path, view, standards: standards as string[] };
  });
}

/** Standard id to the views whose shards list it. */
function viewsByStandard(shards: readonly ViewShard[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const s of shards) for (const id of s.standards) out.set(id, [...(out.get(id) ?? []), s.view]);
  return out;
}

/** The text of every Markdown file under docs/master in one tree, joined; empty when the tree has none. */
function masterText(root: string): string {
  try {
    return readdirSync(join(root, "docs/master"), { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".md")).map((f) => readFileSync(join(root, "docs/master", f), "utf8")).join("\n");
  } catch {
    return "";
  }
}

const PAIRS = "packages/naive/src/functions/metamodel";

/** The id of every standard a pair module imports in one tree; empty when the tree has none. */
function namedByPairs(root: string): Set<string> {
  const files = [join(root, PAIRS, "pairs.ts")];
  try {
    files.push(...readdirSync(join(root, PAIRS, "pairs")).filter((f) => f.endsWith(".ts")).map((f) => join(root, PAIRS, "pairs", f)));
    return new Set(files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/^import \w+ from "[./]+\/terms\/standards\/([^/"]+)\.json"/gm)].map((m) => m[1]!)));
  } catch {
    return new Set();
  }
}

/** Every problem in one tree, as lines; an empty list is a pass. */
export function check(root: string): string[] {
  const problems: string[] = [];
  let nouns: Set<string>;
  let types: Set<string>;
  try {
    const ontology = readJson(join(root, ONTOLOGY)) as OntologyMetamodel;
    nouns = new Set(ontology.nouns.filter((n) => n.status !== "retired").map((n) => n.noun));
    const model = readJson(join(root, DATA_MODEL)) as DataModel;
    types = new Set(model.records.map((r) => r.id));
  } catch (error) {
    return [`cannot read the ontology or the data model: ${error instanceof Error ? error.message : String(error)}`];
  }
  let files: string[];
  try {
    files = readdirSync(join(root, STANDARDS)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return [`${STANDARDS} cannot be read`];
  }
  if (files.length === 0) problems.push(`${STANDARDS} holds no standard`);
  const master = masterText(root);
  const inPairs = namedByPairs(root);
  let viewShards: ReturnType<typeof readViewShards>;
  try {
    viewShards = readViewShards(root);
  } catch (error) {
    problems.push(`S6 ${error instanceof Error ? error.message : String(error)}`);
    viewShards = [];
  }
  const standardViews = viewsByStandard(viewShards);
  const ids = new Set(files.map((f) => f.replace(/\.json$/, "")));
  for (const shard of viewShards) {
    if (!existsSync(join(root, "docs/master", shard.view, "README.md"))) problems.push(`S6 ${shard.file}: names view ${shard.view}, which is not a folder of docs/master with a README.md`);
    if (shard.standards.length === 0) problems.push(`S6 ${shard.file}: lists no standard`);
    if (new Set(shard.standards).size !== shard.standards.length) problems.push(`S6 ${shard.file}: lists a standard twice`);
    for (const id of shard.standards) if (!ids.has(id)) problems.push(`S6 ${shard.file}: lists ${JSON.stringify(id)}, which is not a standard in ${STANDARDS}`);
  }
  for (const file of files) {
    const where = `${STANDARDS}/${file}`;
    let s: Standard;
    try {
      s = readJson(join(root, where)) as Standard;
    } catch (error) {
      problems.push(`${where}: does not parse (${error instanceof Error ? error.message : String(error)})`);
      continue;
    }
    if (s.id !== file.replace(/\.json$/, "")) problems.push(`S1 ${where}: id ${JSON.stringify(s.id)} is not its file name`);
    const used = s.used_by ?? { nouns: [], record_types: [] };
    if ("views" in used) problems.push(`S6 ${where}: holds used_by.views; the views that cite a standard are one shard per view in ${VIEW_SHARDS}/`);
    const views = standardViews.get(s.id) ?? [];
    for (const noun of used.nouns ?? []) {
      if (!nouns.has(noun)) problems.push(`S2 ${where}: names noun ${JSON.stringify(noun)}, which is not a live noun in ${ONTOLOGY}`);
    }
    for (const type of used.record_types ?? []) {
      if (!types.has(type)) problems.push(`S3 ${where}: names record type ${JSON.stringify(type)}, which is not in ${DATA_MODEL}`);
    }
    if ((s.status === "adopted" || s.status === "mapped") && (used.nouns ?? []).length + (used.record_types ?? []).length + views.length === 0 && !inPairs.has(s.id) && !namedIn(master, s)) {
      problems.push(`S4 ${where}: is ${s.status} but names no noun, record type or view that uses it, no pair imports it, and the master design does not name it`);
    }
    if (s.checked === null && !s.note) problems.push(`S5 ${where}: is not confirmed at its url and its note does not say why`);
  }
  return problems;
}

/** A copy of the three inputs in a temporary tree, with one standard replaced or added. */
function fixture(repo: string, name: string, record: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), "standards-"));
  for (const path of [ONTOLOGY, DATA_MODEL]) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), readFileSync(join(repo, path)));
  }
  mkdirSync(join(dir, STANDARDS), { recursive: true });
  for (const file of readdirSync(join(repo, STANDARDS)).filter((f) => f.endsWith(".json"))) {
    writeFileSync(join(dir, STANDARDS, file), readFileSync(join(repo, STANDARDS, file)));
  }
  writeFileSync(join(dir, STANDARDS, name), typeof record === "string" ? record : JSON.stringify(record));
  return dir;
}

function main(): void {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  if (at >= 0) {
    const problems = check(args[at + 1] ?? ".");
    for (const p of problems) console.log(p);
    process.exit(problems.length === 0 ? 0 : 1);
  }
  const repo = process.cwd();
  const base = readJson(join(repo, STANDARDS, "prov-o.json")) as Standard;
  const cases: [string, string, unknown, string][] = [
    ["S1 an id that is not the file name fails", "other.json", { ...base, id: "not-other" }, "S1"],
    ["S2 a noun that does not exist fails", "prov-o.json", { ...base, used_by: { nouns: ["no-such-noun"], record_types: [] } }, "S2"],
    ["S3 a record type that does not exist fails", "prov-o.json", { ...base, used_by: { nouns: [], record_types: ["no-such-type"] } }, "S3"],
    ["S4 a mapped standard with no user fails", "prov-o.json", { ...base, used_by: { nouns: [], record_types: [] } }, "S4"],
    ["S5 an unconfirmed standard with no note fails", "prov-o.json", { ...base, checked: null, note: undefined }, "S5"],
    ["a file that does not parse fails", "broken.json", "{ not json", "does not parse"],
  ];
  let failed = 0;
  for (const [title, name, record, expect] of cases) {
    const dir = fixture(repo, name, record);
    try {
      const problems = check(dir);
      const ok = problems.some((p) => p.includes(expect));
      console.log(`${ok ? "ok" : "FAIL"} fixture: ${title}`);
      if (!ok) failed++;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  const problems = check(repo);
  for (const p of problems) console.log(`FAIL ${p}`);
  console.log(`${problems.length === 0 ? "ok" : "FAIL"} repository: ${STANDARDS}`);
  if (failed > 0 || problems.length > 0) process.exit(1);
}

main();
