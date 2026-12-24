// Every way a kernel model can break has a test that names it. A model ships one config for each rule it needs, with the
// rule taken out, and TLC finds the run that then goes wrong. That run says nothing about the code until a test walks
// it against the code and the rule holds.
//
//   node packages/daedalus/src/checks/check-failure-tests.ts            check, exit 1 on a finding
//   node packages/daedalus/src/checks/check-failure-tests.ts --report   every failing config with the tests that name it
//   node packages/daedalus/src/checks/check-failure-tests.ts --fix      lower the list; it never adds a line
//
// A failing config is a row of a model's README that starts "| `name.cfg` | Breaks". A test names one in its title,
// "(models/admit, nocas)", also where the title is the `it` of a row in a list of scenarios, and several of one model as "(models/pin-move, nocheck and stalecheck)". A name that is no
// failing config is a finding, so a title does not outlive the config it was written from. failure-tests.json lists the
// configs no test names yet. It may only shrink.
//
// What it does not prove: that the test really walks the config's run. The one who reviews the test reads that.

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files, readJson, writeJson } from "../../../kernel/src/ports/fs.ts";
import { describe, runMain } from "../../../kernel/src/ports/run.ts";

export const MODELS = "docs/master/kernel/models";
export const LIST = "packages/daedalus/src/checks/failure-tests.json";
/** A test file, or a contract whose cases several tests run. */
const TESTS = /(-test|-contract)\.ts$/;

/** The failing configs of one model's README, each `<model>/<config>`. Pure. */
export const failing = (model: string, readme: string): string[] =>
  [...readme.matchAll(/^\| `([\w-]+)\.cfg` \| Breaks\b/gm)].map((m) => `${model}/${m[1]}`);

/** The configs the titles of a test file name, each `<model>/<config>`. Pure. */
export const named = (code: string): string[] =>
  [...code.matchAll(/(?:^\s*(?:test|it)\(|^\s*\{.*?\bit: )(["'`])(.*?)\1,/gm)].flatMap(([, , title]) =>
    [...title!.matchAll(/models\/([\w-]+), ([\w-]+(?:(?:, | and )[\w-]+)*)/g)].flatMap(([, model, configs]) => configs!.split(/, | and /).map((c) => `${model}/${c}`)));

/** What is wrong, given every failing config, the test files that name each config, and the list. Pure. */
export const findings = (configs: readonly string[], tests: ReadonlyMap<string, readonly string[]>, listed: readonly string[]): string[] => [
  ...configs.filter((c) => !tests.has(c) && !listed.includes(c)).map((c) => `no test names models/${c.replace("/", ", ")}: write the test that walks its run against the code`),
  ...[...tests].filter(([c]) => !configs.includes(c)).map(([c, files]) => `${files.join(", ")} names models/${c.replace("/", ", ")}, which is no failing config of a kernel model`),
  ...listed.filter((c) => tests.has(c) || !configs.includes(c)).map((c) => `${LIST} lists ${c}, which ${tests.has(c) ? "a test names now" : "is no failing config"}: run --fix`),
];

const Listed = Schema.Struct({ says: Schema.String, configs: Schema.Array(Schema.String) });

export const readFailureTests = Effect.fn("readFailureTests")(function* (root: string) {
  const fs = yield* Files, configs: string[] = [], tests = new Map<string, string[]>();
  for (const { name, isDirectory } of yield* fs.listEntries(join(root, MODELS)))
    if (isDirectory) configs.push(...failing(name, yield* fs.readText(join(root, MODELS, name, "README.md"))));
  for (const unit of (yield* fs.listEntries(join(root, "packages"))).filter((e) => e.isDirectory)) for (const at of ["src", "test"]) {
    const under = join(root, "packages", unit.name, at);
    if (!(yield* fs.exists(under))) continue;
    for (const path of yield* fs.listTree(under)) {
      if (!TESTS.test(path)) continue;
      const file = `packages/${unit.name}/${at}/${path}`;
      for (const c of named(yield* fs.readText(join(root, file)))) tests.set(c, [...(tests.get(c) ?? []), file]);
    }
  }
  if (!configs.length) return yield* new CannotRun({ message: `${MODELS} holds no failing config, so there is nothing to check` });
  const list = yield* readJson(join(root, LIST)).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Listed)), Effect.mapError((e) => new CannotRun({ message: `${LIST}: ${e._tag === "SchemaError" ? e.message : describe(e)}`, cause: e })));
  return { configs, tests, list };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("../../../..", import.meta.url).pathname, args = process.argv.slice(2);
  await runMain(Effect.gen(function* () {
    const { configs, tests, list } = yield* readFailureTests(root);
    if (args.includes("--fix")) {
      const left = list.configs.filter((c) => configs.includes(c) && !tests.has(c));
      yield* writeJson(join(root, LIST), { ...list, configs: left });
      console.log(`failure tests: --fix took ${list.configs.length - left.length} line(s) off ${LIST}; it never adds one`);
      return;
    }
    if (args.includes("--report")) for (const c of configs) console.log(`  ${c}: ${tests.get(c)?.join(", ") ?? "no test"}`);
    const wrong = findings(configs, tests, list.configs);
    for (const w of wrong) console.log(`FAIL  ${w}`);
    console.log(`${wrong.length ? "FAIL" : "pass"}  failure tests: ${configs.length} ways a kernel model breaks, ${configs.filter((c) => tests.has(c)).length} named by a test, ${list.configs.length} listed in ${LIST}`);
    if (wrong.length) process.exitCode = 1;
  }));
}
