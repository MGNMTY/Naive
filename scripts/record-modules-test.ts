// Tests the record type modules against the schemas they replaced (master design section 13, item M1). For each
// type with a module, every example record the repository held when the hand-written schema was retired, each leaf of
// it deleted or replaced by a palette of bad values and by every enum and const value that schema named, is a case.
// The oracle is the verdict the hand-written schema gave each case in packages/naive/src/records/validate.ts, kept in
// scripts/fixtures/record-modules/<type>.json. Two readers must give the same verdict on every case: validate.ts on the
// generated <type>.schema.json, as an outside reader sees the type, and the module's own decoder.
//
//   node scripts/record-modules-test.ts                    run the comparison
//   node scripts/record-modules-test.ts --snapshot <ref>   write a missing fixture from the schema at git <ref>
//
// The snapshot reads the hand-written schema out of git, so the oracle is that schema and never the generated one. It
// refuses to overwrite a fixture that exists.
import { Schema } from "effect";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { Validator, registryOf, recordFiles, type Json, type Schema as JsonSchema } from "../packages/naive/src/records/validate.ts";
import { RECORDS } from "../packages/naive/src/records/index.ts";
import { MODULES, decodeOptions } from "../packages/naive/src/records/modules/index.ts";
import type { Bet } from "../packages/naive/src/records/modules/bet.ts";

const root = new URL("..", import.meta.url).pathname;
const FIXTURES = join(root, "scripts/fixtures/record-modules");

type Fixture = {
  schema: string;
  oracle: string;
  examples: Json[];
  literals: Json[];
  cases: number;
  sha256: string;
  verdicts: string;
};

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const isObj = (x: unknown): x is Record<string, Json> => x !== null && typeof x === "object" && !Array.isArray(x);

/** Every enum and const value a schema names, in the order it names them, once each. Pure. */
export function literals(s: unknown, out: Json[] = []): Json[] {
  if (Array.isArray(s)) for (const x of s) literals(x, out);
  else if (isObj(s)) for (const [k, v] of Object.entries(s)) {
    if (k === "enum" && Array.isArray(v)) { for (const x of v) if (!out.some((y) => JSON.stringify(y) === JSON.stringify(x))) out.push(x); }
    else if (k === "const") { if (!out.some((y) => JSON.stringify(y) === JSON.stringify(v))) out.push(v); }
    else literals(v, out);
  }
  return out;
}

function* paths(x: Json, at: (string | number)[] = []): Generator<(string | number)[]> {
  if (at.length) yield at;
  if (Array.isArray(x)) for (let i = 0; i < x.length; i++) yield* paths(x[i], [...at, i]);
  else if (isObj(x)) for (const k of Object.keys(x)) yield* paths(x[k], [...at, k]);
}

const setAt = (x: Json, p: (string | number)[], f: (_parent: Json[] | Record<string, Json>, _key: string | number) => void): Json => {
  const y = clone(x);
  let o = y as Json[] | Record<string, Json>;
  for (const k of p.slice(0, -1)) o = (o as Record<string, Json>)[k] as Json[] | Record<string, Json>;
  f(o, p[p.length - 1]);
  return y;
};

const PALETTE: Json[] = [null, "", "x", "Not A Slug", "2026-02-30", "2026-12-14T00:00:00Z", -1, 0, 0.5, 1, 2, 1.5, true, false, [], {}];

/** The cases for one record: it as it is, with an excess key, and each leaf deleted or replaced. Pure. */
export function mutations(rec: Json, lits: readonly Json[]): Json[] {
  const palette = [...PALETTE, ...lits];
  const out: Json[] = [rec, { ...(rec as Record<string, Json>), zz_excess: 1 }];
  for (const p of paths(rec)) {
    out.push(setAt(rec, p, (o, k) => { if (Array.isArray(o)) o.splice(Number(k), 1); else delete o[k]; }));
    for (const v of palette) out.push(setAt(rec, p, (o, k) => { (o as Record<string, Json>)[k as string] = clone(v); }));
  }
  return out;
}

const casesOf = (f: Pick<Fixture, "examples" | "literals">): Json[] => f.examples.flatMap((ex) => mutations(ex, f.literals));
const digest = (cases: readonly Json[]) => createHash("sha256").update(cases.map((c) => JSON.stringify(c)).join("\n")).digest("hex");

function snapshot(ref: string): void {
  mkdirSync(FIXTURES, { recursive: true });
  for (const { type, file } of MODULES) {
    const out = join(FIXTURES, `${type}.json`);
    if (existsSync(out)) { console.log(`${out} exists: left as it is`); continue; }
    const old = JSON.parse(execFileSync("git", ["show", `${ref}:packages/naive/src/records/${file}`], { cwd: root, encoding: "utf8" })) as JsonSchema;
    const reg = registryOf(RECORDS);
    reg.set(file, old);
    const v = new Validator(reg);
    const examples = recordFiles(root).filter((f) => f.schema.endsWith(`/${file}`)).flatMap((f) => {
      const text = readFileSync(f.file, "utf8");
      return f.form === "json-lines" ? text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as Json) : [JSON.parse(text) as Json];
    });
    const lits = literals(old);
    const cases = casesOf({ examples, literals: lits });
    const verdicts = cases.map((c) => (v.validate(c, old, file).length === 0 ? "1" : "0")).join("");
    const fixture: Fixture = { schema: file, oracle: `the hand-written ${file} at git ${ref}, read by packages/naive/src/records/validate.ts`, examples, literals: lits, cases: cases.length, sha256: digest(cases), verdicts };
    writeFileSync(out, JSON.stringify(fixture, null, 1) + "\n");
    console.log(`${type}: ${examples.length} records, ${cases.length} cases, ${verdicts.replace(/1/g, "").length} rejected, oracle written`);
  }
}

// The bet's kind rule is a type as well as a check. Each line is checked by the type gate: a wrong literal does not type.
type Fits<T, U> = [T] extends [U] ? true : false;
type Rule = { back: string; do_not_back: string; observable_test: string };
const typed = {
  aSelectionRuleWithItsRuleTypes: true satisfies Fits<{ id: string; kind: "selection-rule"; statement: string; rule: Rule }, Bet>,
  aSelectionRuleWithoutItsRuleDoesNot: false satisfies Fits<{ id: string; kind: "selection-rule"; statement: string }, Bet>,
  aSelectionRuleWhoseRuleLacksItsTestDoesNot: false satisfies Fits<{ id: string; kind: "selection-rule"; statement: string; rule: { back: string; do_not_back: string } }, Bet>,
  aSelectionRuleWithAClaimDoesNot: false satisfies Fits<{ id: string; kind: "selection-rule"; statement: string; rule: Rule; claim: object }, Bet>,
  aForecastWithARuleDoesNot: false satisfies Fits<{ id: string; kind: "forecast"; statement: string; rule: Rule }, Bet>,
};

function compare(): number {
  let failed = 0;
  const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 1200)}`}`); if (!ok) failed++; };
  expect("bet: the kind rule is a type (a selection rule needs its whole rule and takes no claim; no other kind takes a rule)", Object.values(typed).length === 5);
  const reg = registryOf(RECORDS);
  const v = new Validator(reg);
  for (const { type, file, schema: module } of MODULES) {
    const path = join(FIXTURES, `${type}.json`);
    if (!existsSync(path)) { expect(`${type}: has an oracle`, false, `${path} is missing: node scripts/record-modules-test.ts --snapshot <ref of the hand-written schema>`); continue; }
    const f = JSON.parse(readFileSync(path, "utf8")) as Fixture;
    const cases = casesOf(f);
    expect(`${type}: the cases are the ones the oracle judged (${f.cases})`, cases.length === f.cases && digest(cases) === f.sha256, `${cases.length} cases, sha ${digest(cases)}`);
    if (cases.length !== f.cases) continue;
    const generated = reg.get(file);
    if (generated === undefined) { expect(`${type}: ${file} is generated`, false); continue; }
    const decode = Schema.decodeUnknownResult(module as Schema.Codec<unknown, unknown>, decodeOptions);
    const byJson: string[] = [], byModule: string[] = [];
    let rejected = 0;
    cases.forEach((c, i) => {
      const want = f.verdicts[i] === "1";
      if (!want) rejected++;
      const json = v.validate(c, generated, file).length === 0;
      const mod = decode(c)._tag === "Success";
      if (json !== want) byJson.push(`case ${i}: oracle ${want}, generated schema ${json}: ${JSON.stringify(c).slice(0, 200)}`);
      if (mod !== want) byModule.push(`case ${i}: oracle ${want}, module ${mod}: ${JSON.stringify(c).slice(0, 200)}`);
    });
    expect(`${type}: the generated ${file} gives the oracle's verdict on all ${cases.length} cases (${rejected} rejected)`, byJson.length === 0, `${byJson.length} differ\n${byJson.slice(0, 5).join("\n")}`);
    expect(`${type}: the module's decoder gives the oracle's verdict on all ${cases.length} cases`, byModule.length === 0, `${byModule.length} differ\n${byModule.slice(0, 5).join("\n")}`);
  }
  console.log(failed ? `\n${failed} failed` : "\nall passed");
  return failed ? 1 : 0;
}

const i = process.argv.indexOf("--snapshot");
if (i >= 0) snapshot(process.argv[i + 1] ?? "HEAD");
else process.exitCode = compare();
