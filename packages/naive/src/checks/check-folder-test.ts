// Breaks each rule of check-folder.ts (B18 section 4) on copies, and runs it on a copy of the relay example.
//
//   node packages/naive/src/checks/check-folder-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { actsProblems, checkFolder, checkFolderWithWarnings, contactDetails, conventionsProblems, decisionProblems, folderWarnings, reachable, routeProblem, stateProblem, type KindView } from "./check-folder.ts";
import { runPromise } from "../core/effect/run.ts";

const kind: KindView = {
  id: "toy", record: "decision-record", parts: false, initial: "absent",
  read: (r) => (typeof r === "object" && r !== null && typeof (r as { status?: unknown }).status === "string" ? (r as { status: string }).status : null),
  moves: [{ from: "absent", on: "propose", to: "open" }, { from: "open", on: "decide", to: "decided" }, { from: "stranded", on: "decide", to: "decided" }],
};
const decision = "decisions/pick.decision.json";
const good = { version: "1", business: "relay" };

test("a known conventions version and a business id pass", () => assert.deepEqual(conventionsProblems(good), []));
test("no conventions file, an unknown version or a bad business id fails", () => {
  assert.match(conventionsProblems(undefined)[0].why, /no conventions file/);
  assert.match(conventionsProblems({ version: "9", business: "relay" })[0].why, /not a conventions version/);
  assert.match(conventionsProblems({ version: "1", business: "Relay Inc" })[0].why, /lower-case id/);
});
test("a path the data model does not claim fails the route rule, and a record path passes", () => {
  assert.equal(routeProblem("scratch/notes.xyz")?.rule, "route");
  assert.equal(routeProblem("venture.json"), null);
});
test("a state the kind never reaches from its first state fails, and a reachable one passes", () => {
  assert.ok(!reachable(kind).has("stranded") && reachable(kind).has("decided"));
  assert.match(stateProblem(decision, { status: "stranded" }, [kind])?.why ?? "", /claims stranded, which the toy kind never reaches from absent/);
  assert.equal(stateProblem(decision, { status: "decided" }, [kind]), null);
});
test("an acts log replays through the kind and must end where the record says", () => {
  const files = [{ path: decision, content: { status: "decided" } }];
  const line = (event: string, at: string) => JSON.stringify({ at, who: "torian", as: "person", event, record: decision });
  assert.deepEqual(actsProblems([line("propose", "2026-12-01T00:00:00Z"), line("decide", "2026-12-02T00:00:00Z")], files, [kind]), []);
  assert.match(actsProblems([line("decide", "2026-12-01T00:00:00Z")], files, [kind])[0].why, /toy has no decide from absent, so the act is refused/);
  assert.match(actsProblems([line("propose", "2026-12-01T00:00:00Z")], files, [kind])[0].why, /leaves it open, but the record claims decided/);
  assert.match(actsProblems([line("propose", "2026-12-02T00:00:00Z"), line("decide", "2026-12-01T00:00:00Z")], files, [kind])[0].why, /before the line above it/);
  assert.match(actsProblems(["not json"], files, [kind])[0].why, /not JSON/);
  assert.match(actsProblems([JSON.stringify({ at: "2026-12-01T00:00:00Z", who: "x", as: "robot", event: "propose", record: decision })], files, [kind])[0].why, /neither person nor agent/);
  assert.match(actsProblems([line("propose", "2026-12-01T00:00:00Z").replace(decision, "decisions/gone.decision.json")], files, [kind])[0].why, /no record of the folder/);
});
test("a draft or a private copy of a decision is not a second file of its id", () => {
  const files = [decision, "_drafts/decisions/pick.decision.json", "strategy/_private/decisions/pick.decision.json"].map((path) => ({ path, content: { id: "pick" } }));
  assert.deepEqual(decisionProblems(files), []);
});

test("on a copy of the relay example: it passes once it names its conventions, and a broken record fails", async () => {
  const dir = join(mkdtempSync(join(tmpdir(), "folder-check-")), "relay");
  cpSync("packages/naive/src/records/examples/software/ventures/relay", dir, { recursive: true });
  assert.match((await runPromise(checkFolder(dir))).map((f) => f.why).join("\n"), /no conventions file/);
  mkdirSync(join(dir, ".naive"), { recursive: true });
  writeFileSync(join(dir, ".naive/conventions.json"), JSON.stringify(good));
  assert.deepEqual(await runPromise(checkFolder(dir)), []);
  writeFileSync(join(dir, "decisions/statement-icp.decision.json"), JSON.stringify({ id: "statement-icp", status: "decided" }));
  const broken = await runPromise(checkFolder(dir));
  assert.ok(broken.some((f) => f.file === "decisions/statement-icp.decision.json" && f.rule === "schema"), JSON.stringify(broken));
  writeFileSync(join(dir, "stray.xyz"), "?");
  assert.ok((await runPromise(checkFolder(dir))).some((f) => f.file === "stray.xyz" && f.rule === "route"));
});

test("contact details: email addresses and phone numbers are found, dates and figures are not", () => {
  assert.deepEqual(contactDetails({ who: "Ana", reach: ["ana@example.com", "(512) 555-0100"], also: "+442071838750" }), { emails: ["ana@example.com"], phones: ["(512) 555-0100", "+442071838750"] });
  assert.deepEqual(contactDetails({ at: "2026-12-16", share: "34.7% of 2013 firms", id: "p-07" }), { emails: [], phones: [] });
});
test("the personal rule warns only in a git folder, and never on _private/", () => {
  const files = [{ path: "sales/opportunities/acme.json", content: { contact: "ana@example.com" } }, { path: "_private/people.json", content: { ana: "ana@example.com" } }];
  assert.deepEqual(folderWarnings({ files, conventions: good, acts: null, inGit: false }), []);
  const w = folderWarnings({ files, conventions: good, acts: null, inGit: true });
  assert.equal(w.length, 1);
  assert.equal(w[0].file, "sales/opportunities/acme.json");
  assert.match(w[0].why, /1 email address.*move the name and contact into _private\//);
});
test("on a copy in a git folder: contact details warn and the check still passes", async () => {
  const root = mkdtempSync(join(tmpdir(), "folder-git-"));
  mkdirSync(join(root, ".git"));
  const dir = join(root, "relay");
  cpSync("packages/naive/src/records/examples/software/ventures/relay", dir, { recursive: true });
  mkdirSync(join(dir, ".naive"), { recursive: true });
  writeFileSync(join(dir, ".naive/conventions.json"), JSON.stringify(good));
  const before = await runPromise(checkFolderWithWarnings(dir));
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ ...JSON.parse(readFileSync(join(dir, "venture.json"), "utf8")), note: "call 512-555-0100" }));
  const after = await runPromise(checkFolderWithWarnings(dir));
  assert.ok(after.warnings.some((x) => x.file === "venture.json" && /1 phone number/.test(x.why)), JSON.stringify(after.warnings));
  assert.equal(after.warnings.length, before.warnings.length + 1);
});
