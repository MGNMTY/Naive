/**
 * Ready first, then rank, then age (Torian, 2026-12-28 09:19Z): a pull request is ready when its base is main and every
 * decision and plan line its build records name is on main. The line says what each of the others waits on.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { rankViews } from "../../scripts/claims.ts";
import { linesOfLine, readyFirst, readyLine, waitsOn } from "./line.ts";

const RANK = rankViews([{ from: "D2", to: "D1" }, { from: "D3", to: "D2" }]);
const ON_MAIN = { decisions: new Set(["EE-1"]), planLines: new Set(["p1"]) };
const need = (over: object = {}) => ({ base: "main", decisions: ["EE-1"], planLines: ["p1"], ...over });

test("a pull request waits on nothing when its base is main and its decisions and plan lines are on main", () => {
  assert.deepEqual(waitsOn(need(), "main", ON_MAIN), []);
});

test("it waits on each decision and plan line that is not on main, and on its base when that is another branch", () => {
  assert.deepEqual(waitsOn(need({ decisions: ["EE-1", "EE-9"], planLines: ["p2"] }), "main", ON_MAIN), ["decision EE-9", "plan line p2"]);
  assert.deepEqual(waitsOn(need({ base: "claude/other" }), "main", ON_MAIN), ["its base claude/other"]);
});

test("ready goes first whatever its rank; among the ready, and among the waiting, rank and then the lower number decide", () => {
  const row = (pr: number, rank: number, waits: readonly string[]) => ({ pr, rank, waits });
  assert.deepEqual(readyFirst([row(5, 9, ["decision EE-9"]), row(8, 0, []), row(3, 0, []), row(7, 2, []), row(2, 9, ["plan line p2"])]).map((r) => r.pr), [7, 3, 8, 2, 5]);
});

const ok = (stdout: string): Scripted => ({ status: 0, stdout, stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
const record = (id: string, realizes: readonly string[], decisions: readonly string[], five_step: string) => JSON.stringify({ content: Buffer.from(JSON.stringify({ id, realizes, five_step, decisions, no_design: "x" })).toString("base64") });
const pull = (number: number, base = "main") => ({ number, title: `pull ${number}`, draft: false, head: { sha: `s${number}` }, base: { ref: base } });
/** 12 has the highest rank but its decision is not on main; 30 is stacked on 12's branch; 20 has rank 0 and waits on nothing. */
const github = (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (asked.endsWith("repos/o/n")) return ok(JSON.stringify({ default_branch: "main" }));
  if (asked.includes("/pulls?state=open&per_page=100&page=1")) return ok(JSON.stringify([pull(30, "claude/twelve"), pull(12), pull(20)]));
  if (asked.includes("/pulls/30/files")) return ok(JSON.stringify([{ filename: "docs/master/builds/b30.json" }]));
  if (asked.includes("/pulls/12/files")) return ok(JSON.stringify([{ filename: "docs/master/builds/b12.json" }]));
  if (asked.includes("/pulls/20/files")) return ok(JSON.stringify([{ filename: "docs/master/builds/b20.json" }]));
  if (asked.includes("/contents/docs/master/builds/b30.json?ref=s30")) return ok(record("b30", ["D2"], ["EE-1"], "p1"));
  if (asked.includes("/contents/docs/master/builds/b12.json?ref=s12")) return ok(record("b12", ["D1"], ["EE-1", "EE-9"], "p1"));
  if (asked.includes("/contents/docs/master/builds/b20.json?ref=s20")) return ok(record("b20", ["D3"], ["EE-1"], "p1"));
  if (asked.includes("/contents/docs/decisions/EE-1.json?ref=main") || asked.includes("/contents/docs/master/five-step/p1.json?ref=main")) return ok(JSON.stringify({ content: "" }));
  if (asked.includes("/contents/docs/decisions/EE-9.json?ref=main")) return no("gh: Not Found (HTTP 404)");
  if (asked.includes("/contents/")) return no("HTTP 502");
  return no(`not scripted: ${asked}`);
};
const read = () => Effect.runPromise(readyLine("/repo", "o/n", RANK).pipe(Effect.provide(ProcessFake(github))));

test("read from GitHub: the one that waits on nothing is first, and each of the others says what it waits on", async () => {
  const line = await read();
  assert.deepEqual(line.waiting.map((w) => [w.pr, w.waits]), [[20, []], [12, ["decision EE-9"]], [30, ["its base claude/twelve"]]]);
  assert.deepEqual(linesOfLine(line), [
    "1. #20 rank 0: b20, realizes D3",
    "2. #12 rank 2: b12, realizes D1, waits on decision EE-9",
    "3. #30 rank 1: b30, realizes D2, waits on its base claude/twelve",
  ]);
});

test("only an answer of not found means a decision is not on main: any other failed read gives no line", async () => {
  const down = (spec: ProcessRun): Scripted => (spec.args ?? []).join(" ").includes("/contents/docs/decisions/EE-9.json") ? no("HTTP 502") : github(spec);
  await assert.rejects(Effect.runPromise(readyLine("/repo", "o/n", RANK).pipe(Effect.provide(ProcessFake(down)))));
});
