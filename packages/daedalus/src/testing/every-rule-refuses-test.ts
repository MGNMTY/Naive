// Every rule owes the corpus a check entry, with a known-good case and one it must refuse (the Testing and releases view,
// EE-359): a check that passes without reading anything is found by the fault it lets through. The canary runs the cases.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { RULES } from "../rules/registry.ts";
import type { Rule } from "../rules/schema.ts";
import type { CheckEntry } from "./case.ts";
import { rulesUnproven } from "./coverage.ts";
import { loadCorpus } from "./runner.ts";

const repository = fileURLToPath(new URL("../../../../", import.meta.url));
const rule = (id: string, over: Partial<Rule> = {}): Rule => ({
  id: `daedalus:${id}`, about: "a", subject: "tree", move: "in-kit", file: "a.ts", run: { _tag: "command", argv: ["node", "a.ts"] }, says: "a",
  lands: "required", severity: "error", before_required: [], decisions: [], ...over,
});
const entry = (id: string): CheckEntry => ({ id: `daedalus:${id}`, file: "a.ts", about: "a", run: { _tag: "command", argv: ["node", "a.ts"] } });
const owed = (rules: readonly Rule[], entries: readonly CheckEntry[]): readonly string[] => rulesUnproven(rules, entries).map((g) => g.about);

test("a rule whose check is written and that the corpus does not hold is a gap, and one it holds is none", () => {
  assert.deepEqual(owed([rule("held"), rule("missing")], [entry("held")]), ["daedalus:missing"]);
});

test("a rule whose check is not written yet, or that is retired, owes nothing", () => {
  assert.deepEqual(owed([
    rule("unwritten", { run: { _tag: "command", argv: [] } }),
    rule("retired", { retired: { on: "2026-12-31", why: "a", by: "EE-1" } }),
  ], []), []);
});

test("every rule of the registry whose check is written has its check entry", async () => {
  const corpus = await Effect.runPromise(loadCorpus(repository).pipe(Effect.provide(NodeFs)));
  assert.deepEqual(rulesUnproven(RULES, corpus.entries), []);
});
