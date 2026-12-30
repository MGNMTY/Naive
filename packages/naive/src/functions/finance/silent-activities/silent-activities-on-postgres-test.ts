// The Finance activities of silent-activities-acceptance-test.ts, run again where a business really keeps its records:
// on a real Postgres, with its tables, its rights and its door. The cases are the same ones, and so is what must stand
// after each of them. A record that is right in a folder and lost, refused or changed in a table is found here.
//
// The time of a run is NAIVE_NOW, which a whole process shares, so no two activities run at once inside one process.
// Three processes share them instead, each with a Postgres of its own, and this file is what each of them runs.
//   node packages/naive/src/functions/finance/silent-activities/silent-activities-on-postgres-test.ts
//   node packages/naive/src/functions/finance/silent-activities/silent-activities-on-postgres-test.ts 9.2.1.3   only that one
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { onPostgres, problemsOf } from "./run-one-activity-for-tests.ts";
import { elements } from "../elements.ts";
import { programs } from "../programs.ts";
import { EXAMPLES } from "./examples/index.ts";
import { SILENT_ACTIVITIES } from "./index.ts";
import { resolvedAll } from "../../metamodel/derivations.ts";

const PROCESSES = 3, SHARE = "--share", FOUND = "found ";
/** Said whole up to a point, as in the other file. */
const SHOWN = 4;

/** Runs some activities one after another on one Postgres, and prints a line for each with everything that came out wrong. */
const share = async (ids: readonly string[]): Promise<void> => {
  const elementOf = new Map(resolvedAll(elements).map((e) => [String(e.id), e])), { place, stop } = await onPostgres();
  try {
    for (const a of SILENT_ACTIVITIES.filter((x) => ids.includes(x.activity))) {
      const id = String(a.activity), e = elementOf.get(id), program = programs.find((p) => p.id === id || id in p.activities), example = EXAMPLES[id];
      const wrong = !e || !program || !example ? ["its element, its program or its example is not there"] : await problemsOf(a, example, e, program, place).catch((x: unknown) => [`it broke: ${String(x)}`]);
      console.log(`${FOUND}${JSON.stringify([id, wrong])}`);
    }
  } finally { await stop(); }
};

/** What each activity of one share came to. An activity its process never reached is not in it, and its test says why. */
const runShare = (ids: readonly string[]): Promise<{ readonly found: ReadonlyMap<string, readonly string[]>; readonly ended: string }> => new Promise((done, failed) => {
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), SHARE, ...ids], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  let out = "", err = "";
  child.stdout.on("data", (d: Buffer) => { out += d.toString(); });
  child.stderr.on("data", (d: Buffer) => { err += d.toString(); });
  child.on("error", failed);
  child.on("close", (code) => { done({ found: new Map(out.split("\n").filter((l) => l.startsWith(FOUND)).map((l) => JSON.parse(l.slice(FOUND.length)) as [string, string[]])), ended: `the process ended with ${code}: ${err.slice(-2000)}` }); });
});

const [first, ...rest] = process.argv.slice(2);
if (first === SHARE) await share(rest);
else {
  const only = [first, ...rest].filter((x) => x !== undefined), ids = SILENT_ACTIVITIES.map((a) => String(a.activity)).filter((id) => !only.length || only.includes(id));
  const shares = Array.from({ length: Math.min(PROCESSES, ids.length) }, (_, n) => { const mine = ids.filter((_id, i) => i % PROCESSES === n); return { mine, ran: runShare(mine) }; });
  for (const id of ids) test(`${id} leaves on Postgres what its specification says`, async () => {
    const ran = await shares.find((s) => s.mine.includes(id))?.ran, wrong = ran?.found.get(id);
    assert.ok(wrong, `it did not run, because ${ran?.ended}`);
    assert.ok(!wrong.length, `${wrong.slice(0, SHOWN).join("\n")}${wrong.length > SHOWN ? `\nand ${wrong.length - SHOWN} more` : ""}`);
  });
}
