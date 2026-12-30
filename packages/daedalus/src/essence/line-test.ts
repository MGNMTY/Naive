/**
 * The waiting line, read from GitHub (EE-742): every open pull request that carries a build record, in turn by the
 * rank of the views its builds realize, a tie to the lower number. A read that fails gives no line.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { rankViews } from "../../scripts/claims.ts";
import { linesOfLine, waitingLine } from "./line.ts";

const ok = (stdout: string): Scripted => ({ status: 0, stdout, stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
const RANK = rankViews([{ from: "D2", to: "D1" }, { from: "D3", to: "D2" }]);
const record = (id: string, realizes: readonly string[]) => JSON.stringify({ content: Buffer.from(JSON.stringify({ id, realizes, five_step: "e", decisions: [], no_design: "x" })).toString("base64") });
const pull = (number: number, draft = false) => ({ number, title: `pull ${number}`, draft, head: { sha: `s${number}` } });
/** GitHub with four open pull requests: 30 realizes D2, 12 realizes D1, 20 realizes D3 in two builds, 40 carries no build record. */
const github = (down?: string) => (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (down !== undefined && asked.includes(down)) return no("HTTP 502");
  if (asked.includes("/pulls?state=open&per_page=100&page=1")) return ok(JSON.stringify([pull(30), pull(12, true), pull(20), pull(40)]));
  if (asked.includes("/pulls?state=open&per_page=100&page=")) return ok("[]");
  if (asked.includes("/pulls/30/files")) return ok(JSON.stringify([{ filename: "docs/master/builds/b30.json" }, { filename: "packages/a/x.ts" }]));
  if (asked.includes("/pulls/12/files")) return ok(JSON.stringify([{ filename: "docs/master/daedalus/builds/b12.json" }]));
  if (asked.includes("/pulls/20/files")) return ok(JSON.stringify([{ filename: "docs/master/builds/b20.json" }, { filename: "docs/master/builds/c20.json" }]));
  if (asked.includes("/pulls/40/files")) return ok(JSON.stringify([{ filename: "README.md" }]));
  if (asked.includes("/contents/docs/master/builds/b30.json?ref=s30")) return ok(record("b30", ["D2"]));
  if (asked.includes("/contents/docs/master/daedalus/builds/b12.json?ref=s12")) return ok(record("b12", ["D1"]));
  if (asked.includes("/contents/docs/master/builds/b20.json?ref=s20")) return ok(record("b20", ["D3"]));
  if (asked.includes("/contents/docs/master/builds/c20.json?ref=s20")) return ok(record("c20", ["D3"]));
  return no(`not scripted: ${asked}`);
};
const read = (script: (spec: ProcessRun) => Scripted) => Effect.runPromise(waitingLine("/repo", "o/n", RANK).pipe(Effect.provide(ProcessFake(script))));

test("the line is every open pull request with a build record, in turn by rank, each with its builds", async () => {
  const line = await read(github());
  assert.deepEqual(line.waiting.map((w) => [w.pr, w.rank, w.builds, w.draft]), [[12, 2, ["b12"], true], [30, 1, ["b30"], false], [20, 0, ["b20", "c20"], false]]);
});

test("a pull request with no build record is left out and counted, never ranked", async () => {
  assert.deepEqual((await read(github())).noRecord, [40]);
});

test("a read that fails gives no line", async () => {
  for (const down of ["/pulls?state=open", "/pulls/20/files", "/contents/docs/master/builds/b30.json"]) await assert.rejects(read(github(down)));
});

test("the line prints one row per pull request, first in turn first, and says what it left out", async () => {
  assert.deepEqual(linesOfLine(await read(github())), [
    "1. #12 (draft) rank 2: b12, realizes D1",
    "2. #30 rank 1: b30, realizes D2",
    "3. #20 rank 0: b20, c20, realizes D3",
    "Left out, no build record: #40",
  ]);
});
