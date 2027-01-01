// The assurance case of one build (EE-801), in the words and shapes of OMG SACM 2.3: what each claim is declared, what it
// rests on, and who made that evidence, when and where.
//   node packages/daedalus/src/rules/build-case-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ArgumentationElement, ArtifactElement, AssuranceCase, Claim } from "./assurance.ts";
import { buildCaseOf, caseLines, type BuildSeen, type Evidence, type Made, type Source } from "./build-case.ts";
import { itemsOf, JUDGED, type BuildFacts } from "../essence/build-things.ts";

const STATE = fileURLToPath(new URL("../../scripts/essence-state.ts", import.meta.url));
const NO_DESIGN = "The Requirement Item does not specify a design or solution.", DEFINED = "A target completion date for the task has been agreed.";
const facts: BuildFacts = {
  record: true, decisions: ["EE-1"], planLine: true, realizes: ["D11"], acceptance: 1, readiness: "ready", recordedBeforeTheRule: false, recordedBeforeTheItems: false,
  buildOrBuy: { explored: "a library", decided: "build" }, rank: 3, outside: [], claimed: false, testsPass: true, verifier: "pass", merged: true, about: "a sum", specified: true,
  shown: { changes: ["packages/x/a.ts"], unnamed: [], undescribed: [], neededBy: [], reaches: [], untested: [], stubs: [], records: 1 },
  told: { constraints: [], outcomes: [], task: { doneBy: "one individual", tokens: 9, finishBy: "2027-01-02", agreedBy: "EE-1" }, judged: Object.fromEntries(JUDGED.map((item) => [item, { holds: true, by: "TEST reviewer", because: "read", void: null }])) },
  report: "https://example.test/report", joins: true, checksWaited: [], testedJoined: true, tokensSpent: 8,
};
const made = (name: string, more: Partial<Made> = {}): Made => ({ name, version: "a".repeat(40), date: "2026-12-31T10:00:00Z", location: `at/${name}`, by: [`maker of ${name}`], ...more });
const NAMES: readonly Source[] = ["record", "plan line", "git", "views", "preflight", "test", "verifier", "pull request", "joined test", "method"];
const evidence: Evidence = Object.fromEntries(NAMES.map((n) => [n, made(n)]));
const RULES = [{ source: "EE-1", case: "it adds", test: "packages/x/a-test.ts" }, { source: "EE-1", case: "it refuses", test: "packages/x/b-test.ts" }];
const seen = (change: Partial<BuildFacts> = {}, found: Evidence = evidence): BuildSeen => ({ id: "b1", facts: { ...facts, ...change }, rules: RULES, evidence: found, judgedAt: { [NO_DESIGN]: "2026-12-30" } });
const elements = (c: AssuranceCase): readonly ArgumentationElement[] => c.argumentPackage.argumentationElement;
const claimOf = (c: AssuranceCase, says: string): Claim => { const e = elements(c).find((x): x is Claim => x.type === "Claim" && (x.description === says || x.gid === says)); assert.ok(e !== undefined, says); return e; };
/** The names of the evidence a claim cites, and whether it counts against it. */
const cites = (c: AssuranceCase, says: string): { readonly counter: boolean; readonly names: readonly string[] } | null => {
  const { gid } = claimOf(c, says), link = elements(c).find((e) => e.type === "AssertedEvidence" && e.target === gid);
  return link?.type !== "AssertedEvidence" ? null : { counter: link.isCounter, names: link.source.map((s) => elements(c).find((e) => e.gid === s)!.name) };
};
const LIVE = "Software System Element is available for use in the live environment.", ALL_TESTED = "All the required testing on the Software System Element is complete.", PASSED = "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests.";

test("a build with every fact has its main claim asserted, and one claim for each checklist item and each rule", () => {
  const c = buildCaseOf(seen()), items = itemsOf(facts);
  assert.equal(claimOf(c, "claim:top").assertionDeclaration, "asserted");
  assert.deepEqual(elements(c).filter((e) => e.gid.startsWith("claim:item:")).map((e) => (e.type === "Claim" ? e.description : "")), items.map((i) => i.item));
  assert.deepEqual(elements(c).filter((e) => e.gid.startsWith("claim:rule:")).map((e) => (e.type === "Claim" ? e.description : "")), RULES.map((r) => r.case));
});

test("the evidence for an item is what its answer was read from, and nothing else", () => {
  const c = buildCaseOf(seen());
  assert.deepEqual(cites(c, LIVE), { counter: false, names: ["pull request"] });
  assert.deepEqual(cites(c, PASSED), { counter: false, names: ["test"] });
  assert.deepEqual(cites(c, ALL_TESTED)?.names, ["verifier", "pull request"]);
  assert.deepEqual(cites(c, "The activities that need to be done have been clearly described.")?.names, ["method"]);
});

test("an item nothing shows needs support and cites nothing, and the claims above it need support too", () => {
  const { task: _, ...rest } = facts.told, c = buildCaseOf(seen({ told: { ...rest, task: null } }));
  assert.equal(claimOf(c, DEFINED).assertionDeclaration, "needsSupport"); assert.equal(cites(c, DEFINED), null);
  assert.match(claimOf(c, DEFINED).note?.join() ?? "", /names no day/);
  assert.equal(claimOf(c, "claim:Task::In Progress").assertionDeclaration, "needsSupport"); assert.equal(claimOf(c, "claim:top").assertionDeclaration, "needsSupport");
});

test("a run that failed, a fault git shows and a reviewer who said no each defeat their item, and the main claim with it", () => {
  const failed = buildCaseOf(seen({ testsPass: false }, { ...evidence, test: made("test", { failed: true }) }));
  assert.equal(claimOf(failed, PASSED).assertionDeclaration, "defeated"); assert.deepEqual(cites(failed, PASSED), { counter: true, names: ["test"] });
  assert.equal(claimOf(failed, "it adds").assertionDeclaration, "needsSupport", "a run that failed does not say which test did");
  const stub = buildCaseOf(seen({ shown: { ...facts.shown, stubs: ["packages/x/a.ts"] } })), OPERATES = "The Software System Element implements the operations on its provided interfaces.";
  assert.deepEqual([claimOf(stub, OPERATES).assertionDeclaration, cites(stub, OPERATES)], ["defeated", { counter: true, names: ["git"] }]);
  const no = buildCaseOf(seen({ told: { ...facts.told, judged: { ...facts.told.judged, [NO_DESIGN]: { holds: false, by: "TEST reviewer", because: "it names a file", void: null } } } }));
  assert.deepEqual([claimOf(no, NO_DESIGN).assertionDeclaration, cites(no, NO_DESIGN)], ["defeated", { counter: true, names: ["what TEST reviewer judged"] }]);
  for (const c of [failed, stub, no]) assert.equal(claimOf(c, "claim:top").assertionDeclaration, "defeated");
});

test("a check that has not run defeats nothing, and a gate after the first that fails is not judged", () => {
  const { test: _, ...without } = evidence, waiting = buildCaseOf(seen({ testsPass: false }, without));
  assert.equal(claimOf(waiting, PASSED).assertionDeclaration, "needsSupport");
  const early = buildCaseOf(seen({ readiness: "designed" }, { ...evidence, preflight: made("preflight", { failed: true }) }));
  assert.equal(claimOf(early, "The Requirement Item is justified as necessary and achievable.").assertionDeclaration, "defeated");
  assert.equal(claimOf(early, "The development and developer testing of the code that implements the Requirement Item is complete.").assertionDeclaration, "needsSupport");
});

test("an item the build was planned too early to be asked is assumed, and what rests on it needs support and is never asserted", () => {
  const c = buildCaseOf(seen({ recordedBeforeTheItems: true, told: { ...facts.told, outcomes: null } }));
  assert.equal(claimOf(c, "All externally detectable outcomes are specified including data that is returned and events that may be raised.").assertionDeclaration, "assumed");
  assert.equal(claimOf(c, "claim:top").assertionDeclaration, "needsSupport");
});

test("a rule whose test is not there needs support, whatever the tests say", () => {
  const c = buildCaseOf(seen({ shown: { ...facts.shown, untested: ["it refuses"] } }));
  assert.equal(claimOf(c, "it refuses").assertionDeclaration, "needsSupport"); assert.equal(claimOf(c, "it adds").assertionDeclaration, "asserted");
});

test("each identifier is there once, every link points at something the case holds, and an inference says why (SACM 8.2, 11.12, 11.13)", () => {
  const c = buildCaseOf(seen({}, { ...evidence, test: made("test", { technique: "node", run: { name: "the check test", start: "1", end: "2" } }) }));
  const all: readonly (ArgumentationElement | ArtifactElement)[] = [...elements(c), ...c.artifactPackage.artifactElement], ids = new Set(all.map((e) => e.gid));
  assert.equal(ids.size, all.length);
  for (const e of all) {
    if (e.type === "AssertedEvidence" || e.type === "AssertedInference") for (const s of [...e.source, e.target]) assert.ok(ids.has(s), `${e.gid} ${s}`);
    if (e.type === "AssertedInference") assert.ok(e.reasoning !== undefined && ids.has(e.reasoning), e.gid);
    if (e.type === "ArtifactReference") for (const s of e.referencedArtifactElement) assert.ok(ids.has(s), s);
    if (e.type === "ArtifactAssetRelationship") for (const s of [...e.source, ...e.target]) assert.ok(ids.has(s), s);
  }
  for (const type of ["Artifact", "Resource", "Activity", "Technique", "Participant"]) assert.ok(all.some((e) => e.type === type), type);
});

test("a person reads what is in the way first, the evidence with its maker, and every claim when they ask for all", () => {
  const c = buildCaseOf(seen({ shown: { ...facts.shown, stubs: ["packages/x/a.ts"] } })), short = caseLines(c).join("\n"), all = caseLines(c, true).join("\n");
  assert.match(short, /no conformance is claimed/); assert.match(short, /a part is still a stub in packages\/x\/a\.ts \(counts against it\) \[\d+\]/);
  assert.match(short, /asserted {2}Task::Done: so is all it rests on \(1\)/); assert.ok(!short.includes(LIVE)); assert.ok(all.includes(LIVE));
  assert.match(short, /\[\d+\] verifier, a{11}, 2026-12-31T10:00:00Z\n {6}by maker of verifier\n {6}at\/verifier/);
});

/** A repository with one finished build, and a stand-in for GitHub's command. */
const desk = (t: TestContext) => {
  const dir = mkdtempSync(join(tmpdir(), "build-case-test-")), repo = join(dir, "repo"), bin = join(dir, "bin"); t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(repo); mkdirSync(bin);
  const git = (...a: string[]): string => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...a], { cwd: repo, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  const write = (files: Record<string, string>): string => { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(repo, p)), { recursive: true }); writeFileSync(join(repo, p), text); } git("add", "-A"); git("commit", "-qm", "c\n\nClaim: b1 TEST:builder"); return git("rev-parse", "HEAD"); };
  git("init", "-q", "--initial-branch=main");
  const base = write({ "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n", "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }), "docs/master/no-spec-builds.json": JSON.stringify({ about: "none", builds: [] }) });
  const record = (skeleton: string): Record<string, string> => ({ "docs/master/daedalus/builds/b1.json": JSON.stringify({ id: "b1", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a", where: "a", outcome: "a" }], decided: "build", decided_by: "EE-1" }, outside: [],
    spec: { version: 1, kinds: [], effect: [], edge_cases: [{ source: "X-1", case: "it adds", test: "packages/x/sum-test.mjs" }], acceptance: ["packages/x/sum-test.mjs"], skeleton, frozen: [], agreed_by: "EE-1" } }) });
  const first = write({ "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-30", about: "A sum.", lines: [{ paths: "packages/x/**", verdict: "add", why: "a test" }] }), "packages/x/sum.mjs": "export const sum = () => 5;\n",
    "packages/x/sum-test.mjs": 'import assert from "node:assert/strict";\nimport { sum } from "./sum.mjs";\nassert.equal(sum(), 5);\n', ...record("") });
  const head = write(record(first));
  const ask = (answers: Record<string, unknown>, ...more: string[]) => {
    writeFileSync(join(bin, "answers.json"), JSON.stringify(answers));
    writeFileSync(join(bin, "gh"), `#!/usr/bin/env node\nconst asked = process.argv.at(-1), all = require(${JSON.stringify(join(bin, "answers.json"))});\nconst key = Object.keys(all).find((k) => asked.includes(k));\nif (key === undefined) { console.error("no answer for " + asked); process.exit(1); }\nconsole.log(JSON.stringify(all[key]));\n`); chmodSync(join(bin, "gh"), 0o755);
    const r = spawnSync(process.execPath, [STATE, "--root", repo, "--base", base, "--head", head, "--case", ...more], { encoding: "utf8", env: { ...process.env, PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}` } });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    return r.stdout;
  };
  return { head, ask, repo };
};

test("without a pull request the command says what git shows, and no claim rests on a run nobody read", (t) => {
  const said = desk(t).ask({}, "--items");
  assert.match(said, /^b1 can be relied on: an assurance case/); assert.match(said, /needsSupport {2}it adds/); assert.match(said, /its build record, .*\n {6}by TEST:builder\n {6}docs\/master\/daedalus\/builds\/b1\.json/);
  assert.doesNotMatch(said, /the tests' run|pull request 7/);
});

test("with one it says who ran each check, when, and where it is read, and the last run of a check is the one that counts", (t) => {
  const d = desk(t), at = "2026-12-31T10:0", run = (name: string, conclusion: string, n: number) => ({ name, conclusion, started_at: `${at}${n}:00Z`, completed_at: `${at}${n}:30Z`, html_url: `https://example.test/run/${n}`, app: { name: "TEST runner" } });
  const said = d.ask({
    "/pulls/7": { html_url: "https://example.test/pull/7", updated_at: `${at}9:00Z`, created_at: `${at}0:00Z`, merge_commit_sha: null, merged: false, draft: false, mergeable: true, body: "", user: { login: "TEST author" }, head: { sha: d.head } },
    [`/commits/${d.head}/check-runs`]: { check_runs: [run("test", "failure", 1), run("test", "success", 3), run("preflight", "success", 2)] },
    [`/commits/${d.head}/statuses`]: [{ context: "verifier", state: "failure", created_at: `${at}5:00Z`, target_url: "https://example.test/verdict", creator: { login: "TEST verifier" } }],
    [`/commits/${d.head}/status`]: { statuses: [{ context: "verifier", state: "failure" }] }, "/comments": [],
  }, "--repo", "o/n", "--pr", "7", "--items");
  assert.match(said, /the tests' run on its pushed head, .*\n {6}by TEST runner\n {6}from the check test, 2026-12-31T10:03:00Z to 2026-12-31T10:03:30Z\n {6}https:\/\/example\.test\/run\/3/);
  assert.match(said, /defeated {2}Tests showing that .*\n +the independent verifier has not passed its head \(counts against it\) \[\d+\]/); assert.match(said, /by TEST verifier\n {6}https:\/\/example\.test\/verdict/);
  assert.match(said, /asserted {2}it adds/); assert.match(said, /by TEST author/);
});

test("a check that was skipped or cancelled is no evidence, and a preflight that failed on GitHub is not what an item that holds rests on", (t) => {
  const d = desk(t), at = "2026-12-31T10:0", run = (name: string, conclusion: string, n: number) => ({ name, conclusion, started_at: `${at}${n}:00Z`, completed_at: `${at}${n}:30Z`, html_url: `https://example.test/run/${n}`, app: { name: "TEST runner" } });
  const said = d.ask({
    "/pulls/7": { html_url: "https://example.test/pull/7", updated_at: `${at}9:00Z`, created_at: `${at}0:00Z`, merge_commit_sha: null, merged: false, draft: true, mergeable: true, body: "", user: { login: "TEST author" }, head: { sha: d.head } },
    [`/commits/${d.head}/check-runs`]: { check_runs: [run("test", "skipped", 1), run("test", "cancelled", 3), run("preflight", "failure", 2)] },
    [`/commits/${d.head}/statuses`]: [], [`/commits/${d.head}/status`]: { statuses: [] }, "/comments": [],
  }, "--repo", "o/n", "--pr", "7", "--items");
  assert.doesNotMatch(said, /the tests' run on its pushed head|the preflight's run on its pushed head/);
  assert.match(said, /needsSupport {2}it adds/); assert.doesNotMatch(said, /the tests have not passed on its pushed head \(counts against it\)/);
});

test("the evidence that is a file of Daedalus is where it says, also for a repository that is not Daedalus's own", (t) => {
  const d = desk(t), where = /the activities of a build, .*\n {6}(\S+activities\.ts)/.exec(d.ask({}, "--items"))?.[1];
  assert.ok(where !== undefined && existsSync(join(d.repo, where)), where);
});

test("the case itself is printed on request, as the standard's elements", (t) => {
  const cases = JSON.parse(desk(t).ask({}, "--json")) as AssuranceCase[];
  assert.deepEqual(cases.map((c) => [c.type, c.argumentPackage.type, c.artifactPackage.type]), [["AssuranceCasePackage", "ArgumentPackage", "ArtifactPackage"]]);
});
