// Tests that a Daedalus rule which arrives with a change is no growth of the list of rules that give one result for a
// whole run, and that a rule main already has still cannot join it (EE-784).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINES } from "./preflight-baselines.ts";

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));
const LIST = "packages/daedalus/src/rules/sarif-whole-run.json", RULES = "packages/daedalus/src/rules/registry.ts", OTHER = "packages/daedalus/src/placement.json";
const list = (...rules: string[]) => JSON.stringify({ says: "The list may only shrink.", rules });
const registry = (...ids: string[]) => `export const RULES = [${ids.map((id) => `{ id: "${id}" }`).join(", ")}];\n`;
type Write = (_path: string, _text: string) => void;

/** A temporary repository whose main holds the rules a, b and c, with a and b on the list; `edit` makes the change. */
function change(edit: (_write: Write) => void, onMain: string = registry("daedalus:a", "daedalus:b", "daedalus:c")): { status: number; out: string } {
  const dir = mkdtempSync(join(tmpdir(), "new-rules-"));
  const write: Write = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
  const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd: dir, stdio: "pipe" }).toString();
  const commit = (message: string) => { git("add", "-A"); git("commit", "-qm", message); };
  try {
    git("init", "-q");
    for (const x of BASELINES) write(x.file.endsWith("/") ? `${x.file}a.json` : x.file, JSON.stringify({ says: "may only shrink", entries: ["a.ts"] }));
    write(LIST, list("daedalus:a", "daedalus:b"));
    write(RULES, onMain);
    commit("main");
    const base = git("rev-parse", "HEAD").trim();
    edit(write);
    commit("change");
    try {
      return { status: 0, out: execFileSync(process.execPath, [SCRIPT, "--root", dir, "--base", base], { cwd: dir, stdio: "pipe" }).toString() };
    } catch (e) {
      const err = e as { status: number; stdout: Buffer; stderr: Buffer };
      return { status: err.status, out: `${err.stdout}${err.stderr}` };
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const four = registry("daedalus:a", "daedalus:b", "daedalus:c", "daedalus:new");

test("a rule that arrives with the change joins the list, and the check passes", () => {
  const r = change((write) => { write(RULES, four); write(LIST, list("daedalus:a", "daedalus:b", "daedalus:new")); });
  assert.equal(r.status, 0, r.out);
});

test("a rule main already has is refused, by name", () => {
  const r = change((write) => write(LIST, list("daedalus:a", "daedalus:b", "daedalus:c")));
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /daedalus:c is new under rules/);
  assert.match(r.out, /sarif-whole-run\.json: grew from 2 to 3/);
});

test("beside a new rule, a rule main already has is still refused", () => {
  const r = change((write) => { write(RULES, four); write(LIST, list("daedalus:a", "daedalus:b", "daedalus:c", "daedalus:new")); });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /daedalus:c is new under rules/);
  assert.doesNotMatch(r.out, /daedalus:new/);
});

test("a rule main already has is refused also when another one leaves the list", () => {
  const r = change((write) => write(LIST, list("daedalus:a", "daedalus:c")));
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /daedalus:c is new under rules/);
});

test("a new rule lets no other list grow", () => {
  const r = change((write) => { write(RULES, four); write(LIST, list("daedalus:a", "daedalus:b", "daedalus:new")); write(OTHER, JSON.stringify({ says: "may only shrink", entries: ["a.ts", "b.ts"] })); });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /placement\.json: grew from 1 to 2/);
});

test("where main has no registry to compare with, every entry counts", () => {
  const r = change((write) => { write(RULES, four); write(LIST, list("daedalus:a", "daedalus:b", "daedalus:new")); }, "");
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /grew from 2 to 3/);
});

test("the list of rules with one result for a whole run is the only one that leaves new entries out", () => {
  assert.deepEqual(BASELINES.filter((x) => x.namedIn !== undefined).map((x) => [x.file, x.namedIn, x.moves]), [[LIST, RULES, ["rules"]]]);
});
