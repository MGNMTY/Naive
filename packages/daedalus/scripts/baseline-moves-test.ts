// A baseline that names the order its entries move along is held entry by entry: an entry may leave, or move to a later
// list, and nothing joins and nothing moves back, even when the number of entries stays the same.
//   node packages/daedalus/scripts/baseline-moves-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINES, moveProblems } from "./preflight-baselines.ts";

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));
const PLACEMENT = "packages/naive/src/checks/record-placement.json";
const ORDER = ["no_writer", "unproved"];
const lists = (no_writer: readonly string[], unproved: readonly string[]) => ({ says: "Both lists may only shrink.", no_writer, unproved });
const main = lists(["bug", "decision-record", "goal"], ["request"]);

test("the record placement baseline names its order: from no writer known to some writers known", () => {
  assert.deepEqual(BASELINES.find((b) => b.file === PLACEMENT)?.moves, ORDER);
});

test("an entry may leave, stay, or move to a later list", () => {
  assert.deepEqual(moveProblems(ORDER, main, main), []);
  assert.deepEqual(moveProblems(ORDER, main, lists(["bug"], [])), []);
  assert.deepEqual(moveProblems(ORDER, main, lists(["bug", "goal"], ["decision-record", "request"])), []);
});

test("an entry main does not hold is refused by name in either list, also when another one leaves", () => {
  assert.match(moveProblems(ORDER, main, lists(["bug", "goal", "new-type"], ["request"])).join("\n"), /new-type .*no_writer/);
  assert.match(moveProblems(ORDER, main, lists(["bug", "goal"], ["new-type", "request"])).join("\n"), /new-type .*unproved/);
  assert.equal(moveProblems(ORDER, main, lists(["bug", "goal", "one", "two"], [])).length, 2);
});

test("an entry that moves back is refused by name", () => {
  const back = moveProblems(ORDER, main, lists(["bug", "goal", "request"], []));
  assert.equal(back.length, 1);
  assert.match(back.join("\n"), /request .*unproved.*no_writer/);
});

/** What the check says of a small repository whose placement baseline goes from `main` to `head`. */
const run = (head: unknown, more: (write: (path: string, value: unknown) => void) => void = () => {}): { readonly status: number | null, readonly out: string } => {
  const dir = mkdtempSync(join(tmpdir(), "baseline-moves-"));
  const write = (path: string, value: unknown): void => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(value, null, 2)); };
  const git = (...args: readonly string[]): string => execFileSync("git", args, { cwd: dir, stdio: "pipe" }).toString().trim();
  const commit = (message: string): string => { git("add", "-A"); git("-c", "user.email=t@example.com", "-c", "user.name=t", "commit", "-qm", message); return git("rev-parse", "HEAD"); };
  try {
    git("init", "-q");
    for (const b of BASELINES) write(b.file.endsWith("/") ? `${b.file}a.json` : b.file, b.file === PLACEMENT ? main : { says: "may only shrink", entries: ["a.ts"] });
    const base = commit("base");
    write(PLACEMENT, head);
    more(write);
    commit("head");
    const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--base", base], { cwd: dir, encoding: "utf8" });
    return { status: r.status, out: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test("on a repository: the honest move passes, and a new entry in the place of one that left fails", () => {
  const moved = run(lists(["bug", "goal"], ["decision-record", "request"]));
  assert.equal(moved.status, 0, moved.out);
  const swapped = run(lists(["bug", "goal", "new-type"], ["request"]));
  assert.equal(swapped.status, 1, swapped.out);
  assert.match(swapped.out, /record-placement\.json: new-type/);
  const back = run(lists(["bug", "goal", "request"], []));
  assert.equal(back.status, 1, back.out);
});

test("a baseline reset a person signed still lets an entry in, as it does for growth", () => {
  const signed = run(lists(["bug", "goal", "new-type"], ["request"]), (write) => write("docs/decisions/EE-900.json", { id: "EE-900", status: "in-force", decision: "Baseline reset of the placement list.", why: "Agreed in message cmsg_01ABC." }));
  assert.equal(signed.status, 0, signed.out);
});
