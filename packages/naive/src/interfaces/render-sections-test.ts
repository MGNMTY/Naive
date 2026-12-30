// Tests two faults of the document render: a section that named a record and no field could never show a fact, and a
// path with a folder wildcard (competitors/*/signals.json) found nothing.
//
//   node --test packages/naive/src/interfaces/render-sections-test.ts
//
// Every business here is held in memory (MemoryFs), except the last two cases, which read the shipped coaching example.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Effect, type Layer } from "effect";
import { MemoryFs, NodeFs } from "../core/effect/fs.ts";
import { sectionErrors, type Known } from "../checks/check-documents.ts";
import { readFolders } from "./folders.ts";
import { AUDIENCES, catalog, renderMarkdown, unfootnoted } from "../engine/documents.ts";
import { recordPaths } from "../engine/document-sources.ts";
import { compose, pathsOf } from "../engine/render-document.ts";
import type { Alignment, Constraints, DecisionRecord, Evidence, Glossary, Handoff, Requirement, TeamPlan } from "../records/types/records.d.ts";

const repo = new URL("../../../../", import.meta.url).pathname;
const DIR = "/no-such-business";
const AT = "2026-12-21T00:00:00Z";

const alignment: Alignment = { venture: "v", principles: [{ id: "a", statement: "Agents draft and a person sends", source: "Ana, 2026-01-02" }] };
const constraints: Constraints = { venture: "v", must_not: [{ id: "a", statement: "Never sell a client's data" }] };
const glossary: Glossary = { package: "delivery", terms: [{ term: "missed week", meaning: "a week with no session" }] };
const requirement: Requirement = { id: "one-step", statement: "The installer shall finish in one step", derives_from: ["scale"], verified_by: { kind: "check", ref: "npm test" } };
const handoff: Handoff = {
  id: "fix-flags", title: "Fix the flags", venture: "v", role: "builder", brief: "fix-flags.md", decision_classes: [], status: "ready",
  done_criteria: [{ id: "suite", kind: "conformance", check: "npm run suite" }], attempts: 0, max_attempts: 2, run_cap: "2h",
};
const evidence: Evidence = {
  id: "fix-flags-1", subject: { kind: "handoff", id: "fix-flags" }, ran_at: "2026-11-01T09:00:00Z", runner: "ci", passed: true,
  results: [{ criterion: "suite", kind: "conformance", passed: true }],
};
const teamPlan: TeamPlan = { venture: "v", roles: [{ id: "tester", occupant: "agent", needed_by: "validation", status: "filled", why: "Runs the suite before each release" }] };
const decision: DecisionRecord = { id: "store", question: "Which store do we use?", status: "open", reasons: [{ claim: "Two people write at once", kind: "context" }] };

const at = (rel: string): string => `${DIR}/${rel}`;
const json = (files: Record<string, unknown>): Record<string, string> => Object.fromEntries(Object.entries(files).map(([rel, body]) => [at(rel), JSON.stringify(body)]));
const written: Record<string, unknown> = {
  "venture.json": { name: "Steady" },
  "strategy/alignment.json": alignment,
  "strategy/constraints.json": constraints,
  "glossary/delivery.json": glossary,
  "strategy/requirements/one-step.json": requirement,
  "operations/handoffs/fix-flags.json": handoff,
  "evidence/results/fix-flags-1.json": evidence,
  "people/team-plan.json": teamPlan,
  "decisions/store.decision.json": decision,
};
const run = <A, E>(e: Effect.Effect<A, E, "kernel/Files">, layer: Layer.Layer<"kernel/Files">): Promise<A> => Effect.runPromise(e.pipe(Effect.provide(layer)));
const audiences = { [join(repo, AUDIENCES)]: readFileSync(join(repo, AUDIENCES), "utf8") };
const memory = (files: Record<string, unknown>): Layer.Layer<"kernel/Files"> => MemoryFs({ ...audiences, ...json(files) });
const copyOf = async (kindId: string, files: Record<string, unknown>, audience?: string): Promise<string> =>
  unfootnoted((await run(compose(DIR, kindId, { at: AT, ...(audience ? { audience } : {}) }), memory(files))).md);
const titleOf = (kindId: string, id: string): string => {
  const s = catalog().kinds.find((k) => k.id === kindId)?.sections.find((x) => x.id === id);
  assert.ok(s, `${kindId} has no section ${id}`);
  return s.title;
};
/** The words of one section of a rendered copy, without its heading, or null when the copy has no such heading. */
const words = (md: string, title: string): string | null => {
  const from = md.indexOf(`\n## ${title}\n`);
  if (from < 0) return null;
  const rest = md.slice(from + title.length + 5);
  return rest.slice(0, /\n(## |---\n)/.exec(rest)?.index ?? rest.length).trim();
};
const waiting = (md: string): string => md.split("**Still to prepare**")[1] ?? "";

// The 17 sections that named a record and no field, each with the words its record gives it.
const SHOWN: readonly { kind: string; section: string; says: readonly string[]; optional: boolean }[] = [
  { kind: "memo", section: "principles", says: ["- Agents draft and a person sends"], optional: true },
  { kind: "brief", section: "done", says: ["Fix the flags", "npm run suite"], optional: false },
  { kind: "board-update", section: "evidence", says: ["fix-flags", "Yes"], optional: true },
  { kind: "stakeholder-requirements-spec", section: "policies", says: ["- Agents draft and a person sends"], optional: true },
  { kind: "stakeholder-requirements-spec", section: "constraints", says: ["- Never sell a client's data"], optional: true },
  { kind: "system-requirements-spec", section: "definitions", says: ["missed week", "a week with no session"], optional: true },
  { kind: "system-requirements-spec", section: "verification", says: ["The installer shall finish in one step", "check", "npm test"], optional: false },
  { kind: "system-requirements-spec", section: "constraints", says: ["- Never sell a client's data"], optional: true },
  { kind: "software-requirements-spec", section: "definitions", says: ["missed week", "a week with no session"], optional: true },
  { kind: "software-requirements-spec", section: "design-constraints", says: ["- Never sell a client's data"], optional: true },
  { kind: "software-requirements-spec", section: "verification", says: ["The installer shall finish in one step", "check", "npm test"], optional: false },
  { kind: "software-requirements-spec", section: "principles", says: ["- Agents draft and a person sends"], optional: true },
  { kind: "test-plan", section: "verification", says: ["The installer shall finish in one step", "check", "npm test"], optional: false },
  { kind: "test-plan", section: "completion", says: ["Fix the flags", "npm run suite"], optional: true },
  { kind: "test-plan", section: "results", says: ["suite", "Yes"], optional: true },
  { kind: "test-plan", section: "staffing", says: ["tester", "agent", "Runs the suite before each release"], optional: true },
  { kind: "adr", section: "context", says: ["Which store do we use?", "Two people write at once"], optional: false },
];

for (const s of SHOWN) {
  test(`${s.kind} ${s.section}: shows its record's words, cited, and does not wait`, async () => {
    const title = titleOf(s.kind, s.section);
    const md = await copyOf(s.kind, written);
    const shown = words(md, title);
    assert.ok(shown, `no section ${title}`);
    for (const said of s.says) assert.ok(shown.includes(said), `${said} is not in: ${shown}`);
    assert.match(shown, /\nSource: `[^`]+`.* \(`[^`]+`/);
    assert.doesNotMatch(shown, /To be written from|Still to prepare/);
    assert.ok(!waiting(md).includes(`- ${title}:`), waiting(md));
  });
  test(`${s.kind} ${s.section}: with no record it is ${s.optional ? "left out, being optional" : "on the list of what is still to prepare"}`, async () => {
    const title = titleOf(s.kind, s.section);
    const md = await copyOf(s.kind, { "venture.json": { name: "Steady" } });
    if (s.optional) assert.equal(words(md, title), null);
    else assert.ok(waiting(md).includes(`- ${title}: the `), waiting(md));
  });
}

test("a record that is there and holds nothing for the section leaves it on the list", async () => {
  const { reasons: _reasons, ...bare } = decision;
  const md = await copyOf("adr", { ...written, "decisions/store.decision.json": bare });
  assert.ok(waiting(md).includes(`- ${titleOf("adr", "context")}: the `), waiting(md));
});

test("the fields these sections now read are withheld from an audience below their level", async () => {
  const shown = words(await copyOf("board-update", written, "investor"), titleOf("board-update", "evidence"));
  assert.doesNotMatch(shown ?? "", /fix-flags/);
  const none = words(await copyOf("board-update", { "venture.json": { name: "Steady" } }, "investor"), titleOf("board-update", "evidence"));
  assert.equal(shown, none, "a gathered record withheld whole reads as if it was never recorded: no row, no file name and no count");
});

test("a section that still names no field says it waits on the record, on the list too", () => {
  const c = catalog();
  const one = c.kinds.find((k) => k.id === "memo");
  assert.ok(one);
  c.kinds.push({ ...one, id: "whole", sections: [{ id: "limits", title: "Limits", from: "strategy/constraints.json" }] });
  const md = renderMarkdown(c, "whole", (path) => [{ path, body: constraints }], { at: AT });
  assert.ok(waiting(md).includes("- Limits: the constraints."), md);
});

test("the catalog check refuses a bound section that names no field, and takes one that names a field or columns", () => {
  const known: Known = { functions: new Set(), artifactKinds: new Set(), classes: new Set(), styleSchemas: new Map(), recordTypes: recordPaths() };
  const errors = (more: object): string[] => sectionErrors({ id: "x", title: "X", from: "strategy/constraints.json", ...more }, known);
  assert.equal(errors({}).length, 1);
  assert.match(errors({})[0] ?? "", /no field/);
  assert.equal(errors({ as: "text" }).length, 1);
  assert.deepEqual(errors({ field: "venture" }), []);
  assert.deepEqual(errors({ as: "list", items: "must_not", field: "statement" }), []);
  assert.deepEqual(errors({ as: "table", items: "must_not", columns: [{ title: "Limit", field: "statement" }] }), []);
});

// A folder wildcard.
const rival = (id: string) => ({ competitor: id, first_seen: "2026-10-01", last_seen: "2026-11-20" });
const rivals: Record<string, unknown> = {
  "venture.json": { name: "Steady" },
  "competitors/acme.json": { id: "acme", name: "Acme" },
  "competitors/zeta.json": { id: "zeta", name: "Zeta" },
  "competitors/acme/signals.json": rival("acme"),
  "competitors/zeta/signals.json": rival("zeta"),
  "competitors/quiet/notes.json": {},
  "competitors/_drafts/signals.json": rival("draft"),
  "competitors/acme/old/signals.json": rival("old"),
};
const signals = titleOf("competitive-analysis", "signals");
const paths = (from: string): Promise<string[]> => run(pathsOf(DIR, from), memory(rivals));

test("a * for a folder reads the named file in each folder, and no draft folder, deeper file or folder without it", async () => {
  assert.deepEqual(await paths("competitors/*/signals.json"), ["competitors/acme/signals.json", "competitors/zeta/signals.json"]);
});

test("a * for a file reads as it did, and a folder that is not there reads nothing", async () => {
  assert.deepEqual(await paths("competitors/*.json"), ["competitors/acme.json", "competitors/zeta.json"]);
  assert.deepEqual(await paths("markets/*/signals.json"), []);
  assert.deepEqual(await paths("markets/*.json"), []);
});

test("the competitive analysis shows a row per competitor with signals and cites each record", async () => {
  const copy = await run(compose(DIR, "competitive-analysis", { at: AT }), memory(rivals));
  const shown = words(unfootnoted(copy.md), signals) ?? "";
  assert.ok(shown.includes("| acme | 2026-10-01 | 2026-11-20 |") && shown.includes("| zeta | 2026-10-01 | 2026-11-20 |"), shown);
  assert.ok(copy.cited.has("competitors/acme/signals.json") && copy.cited.has("competitors/zeta/signals.json"));
  assert.ok(!waiting(copy.md).includes(`- ${signals}:`), waiting(copy.md));
});

const example = join(repo, "packages/naive/src/records/examples/coaching/ventures/steadfast");

test("the business folder's page of the shipped example's competitive analysis shows the signals it holds", async () => {
  const { pages } = await run(readFolders(example, { at: AT }), NodeFs);
  const page = pages.find((p) => p.text.includes("<!-- naive:document competitive-analysis -->"));
  assert.ok(page, "the page is not there");
  assert.ok((words(unfootnoted(page.text), signals) ?? "").includes("| big-fitness-app | 2026-11-02 | 2026-11-20 |"), page.text);
});

test("the shipped example's competitive analysis shows the signals it holds", async () => {
  const { md } = await run(compose(example, "competitive-analysis", { at: AT }), NodeFs);
  assert.ok((words(unfootnoted(md), signals) ?? "").includes("| big-fitness-app | 2026-11-02 | 2026-11-20 |"), md);
});
