// Breaks each rule of check-removals.ts on small inventories, holds the reading of a path to what it claims on a real
// git repository in a temporary folder, and runs the check on this repository.
//
//   node packages/daedalus/src/checks/check-removals-test.ts
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { byBaseOf, checkRemovals, findings, meaningOf, REMOVALS, usersOf, type Ground, type Thing, type Users } from "./check-removals.ts";

const thing = (over: Partial<Thing>): Thing =>
  ({ id: "old", group: "safe", what: "An old thing.", replaced_by: ["EE-1"], paths: ["src/old.ts"], passages: [], names: [], used_by: [], pulls: [], note: "", ...over });
const ground = (over: Partial<Ground> = {}): Ground =>
  ({ files: ["src/old.ts", "src/new.ts"], users: new Map(), decisions: new Map([["EE-1", "in-force"], ["EE-2", "superseded"]]), pages: new Map([["docs/a.md", "The old\nrule stands."]]), ...over });
const usedBy = (...users: string[]): Pick<Ground, "users"> => ({ users: new Map<string, Users>([["old", { users, edits: [] }]]) });
const of = (t: Thing, g: Ground = ground()) => findings({ says: "", things: [t] }, g);

test("a thing a decision replaced and nothing uses is safe", () => {
  assert.deepEqual(of(thing({})), []);
});

test("a safe thing that something uses is refused, and its user is named", () => {
  assert.deepEqual(of(thing({}), ground(usedBy("src/new.ts"))), ["old: is not safe to remove: src/new.ts uses it"]);
});

test("a safe thing needs a decision that is on main and in force", () => {
  assert.match(of(thing({ replaced_by: [] })).join(), /safe to remove only when a decision on main replaced it/);
  assert.match(of(thing({ awaiting: "said, not written" })).join(), /safe to remove only when a decision on main replaced it/);
  assert.match(of(thing({ replaced_by: ["EE-2"] })).join(), /EE-2 is superseded, so it replaces nothing/);
  assert.match(of(thing({ replaced_by: ["EE-9"] })).join(), /EE-9 is not in docs\/decisions/);
});

test("a path or a passage that is gone comes off the list, and a passage is found across a line break", () => {
  assert.match(of(thing({ paths: ["src/gone.ts"] })).join(), /src\/gone\.ts is not on main any more/);
  assert.match(of(thing({ paths: ["src/gone/"] })).join(), /src\/gone\/ is not on main any more/);
  assert.deepEqual(of(thing({ paths: [], passages: [{ file: "docs/a.md", says: "old rule" }] })), []);
  assert.match(of(thing({ paths: [], passages: [{ file: "docs/a.md", says: "new rule" }] })).join(), /does not say "new rule" any more/);
  assert.match(of(thing({ paths: [], passages: [{ file: "docs/b.md", says: "old rule" }] })).join(), /docs\/b\.md does not say/);
});

test("a used thing names a user that is one, and says so when the last user is gone", () => {
  const used = thing({ group: "used", used_by: ["src/new.ts"] });
  assert.deepEqual(of(used, ground(usedBy("src/new.ts"))), []);
  assert.deepEqual(of(used, ground(usedBy("src/other.ts"))), ["old: src/new.ts does not use it any more; name another user: src/other.ts"]);
  assert.deepEqual(of(used), ["old: src/new.ts does not use it any more; nothing does, so decide its group again"]);
  assert.deepEqual(of(thing({ group: "used" })), ["old: has no user"]);
  assert.deepEqual(of(thing({ group: "used" }), ground(usedBy("src/new.ts"))), ["old: names no user: src/new.ts"]);
});

test("a used thing says what replaced it, and an open one has nothing that did", () => {
  assert.match(of(thing({ group: "used", replaced_by: [], used_by: ["src/new.ts"] }), ground(usedBy("src/new.ts"))).join(), /belongs in the group open/);
  assert.match(of(thing({ group: "open" })).join(), /does not belong in the group open/);
  assert.deepEqual(of(thing({ group: "open", replaced_by: [] })), []);
});

test("an id listed twice and a thing that names nothing are refused", () => {
  assert.deepEqual(findings({ says: "", things: [thing({}), thing({})] }, ground()), ["old: is listed twice"]);
  assert.match(of(thing({ paths: [] })).join(), /names no path and no passage/);
});

test("a written path means the file it reaches, and a name several files share means none without a path", () => {
  const byBase = byBaseOf(["src/a/index.ts", "src/b/index.ts", "src/b/one.ts", "src/b/stores/x.ts"]);
  const means = (path: string, file = "src/a/user.ts") => meaningOf({ file, path }, byBase);
  assert.equal(means("./index.ts"), "src/a/index.ts");
  assert.equal(means("../b/index.ts"), "src/b/index.ts");
  assert.equal(means("index.ts"), null);
  assert.equal(means("b/index.ts"), "src/b/index.ts");
  assert.equal(means("one.ts"), "src/b/one.ts");
  assert.equal(means("b/stores"), "src/b/stores");
  assert.equal(means("stores"), null, "one word is a word, not a folder");
  assert.equal(means("other/one.ts"), null, "a path to another folder is another file");
});

test("prose and ledgers are edits, and a skill, a workflow and a list of runs are users", () => {
  const target = "src/old.ts";
  const files = ["README.md", "docs/decisions/EE-1.json", "skills/x/SKILL.md", ".github/workflows/a.yml", "test.ts", "src/old.ts"];
  assert.deepEqual(usersOf(thing({}), files.map((file) => ({ file, target })), new Map()),
    { users: [".github/workflows/a.yml", "skills/x/SKILL.md", "test.ts"], edits: ["README.md", "docs/decisions/EE-1.json"] });
  assert.deepEqual(usersOf(thing({ paths: ["src/old-test.ts"] }), [{ file: "test.ts", target: "src/old-test.ts" }], new Map()), { users: [], edits: ["test.ts"] });
});

test("on a real repository a use is found by import, by a path in a string, by a script and by name", async () => {
  const root = mkdtempSync(join(tmpdir(), "removals-"));
  try {
    const put = (file: string, text: string) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
    put("src/old.ts", "export const old = 1;\n");
    put("src/plays/first.json", "{}\n");
    put("src/imports.ts", 'import { old } from "./old.ts";\n');
    put("src/reads.ts", 'join(root, "src/plays");\n');
    put("package.json", '{ "scripts": { "old": "node src/old.ts" } }\n');
    put("src/named.ts", 'const type = "pillar";\n');
    put("docs/decisions/EE-1.json", '{ "id": "EE-1", "status": "in-force" }\n');
    put(REMOVALS, JSON.stringify({ says: "", things: [
      thing({ id: "code" }),
      thing({ id: "folder", paths: ["src/plays/"] }),
      thing({ id: "type", group: "open", replaced_by: [], paths: ["docs/decisions/EE-1.json"], names: ['"pillar"'] }),
    ] }));
    execFileSync("git", ["init", "-q"], { cwd: root });
    const r = await runPromise(checkRemovals(root));
    assert.deepEqual(r.users.get("code")?.users, ["package.json", "src/imports.ts"]);
    assert.deepEqual(r.users.get("folder")?.users, ["src/reads.ts"]);
    assert.deepEqual(r.users.get("type")?.users, ["src/named.ts"]);
    assert.deepEqual(r.findings, ["code: is not safe to remove: package.json, src/imports.ts uses it", "folder: is not safe to remove: src/reads.ts uses it"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the inventory on this repository has no finding", async () => {
  const r = await runPromise(checkRemovals(join(import.meta.dirname, "../../../..")));
  assert.deepEqual(r.findings, []);
});
