// The document control registers (EE-567, EE-706): what every register in the tree owes, whichever function it is.
//   node packages/naive/src/checks/document-registers-test.ts
import { join } from "node:path";
import { Effect } from "effect";
import { readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { checkDocumentContents, registersIn, type Register } from "./check-document-contents.ts";

const root = new URL("../../../..", import.meta.url).pathname;
// These two came to main with the check itself (EE-616), under another build record.
const CAME_WITH_THE_CHECK = ["strategy", "products"];

let fail = 0, n = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  n++;
  if (!cond) fail++;
  console.log(`${cond ? "ok" : "not ok"} ${n} - ${what}`);
  if (!cond && saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`);
};

await runMain(Effect.gen(function* () {
  const files = yield* registersIn(root);
  const functionOf = (file: string) => file.split("/").at(-2) ?? "";
  const landed = files.map(functionOf).filter((f) => !CAME_WITH_THE_CHECK.includes(f));
  ok("a register of a function other than Strategy and Products is here", landed.length > 0, files);
  for (const file of files) {
    const name = functionOf(file);
    const register = (yield* readJson(join(root, file))) as Register;
    ok(`${name}: the register says whose it is`, register.function === name, register.function);
    ok(`${name}: every activity, and every process with no activity, has a row, so none is allowed to be missing`, register.baseline.uncovered === 0, register.baseline);
    const ids = register.rows.map((r) => r.activity);
    ok(`${name}: no activity has two rows`, new Set(ids).size === ids.length);
    const unsaid = register.rows.filter((r) => r.basis === null || (r.basis !== "proposal" && r.source === null)).map((r) => r.activity);
    ok(`${name}: every row says it is sourced and from where, or that it is our proposal`, unsaid.length === 0, unsaid.slice(0, 5));
  }
  const checked = yield* checkDocumentContents();
  ok("every item called held names a field that a record the activity writes defines", checked.findings.length === 0, checked.findings.slice(0, 5));
  ok("no register is over its own counts", checked.grew.length === 0, checked.grew);
  ok("no activity of a function with a register lacks a row", checked.uncovered === 0, checked.uncovered);
}));
console.log(`${n - fail} of ${n} pass`);
process.exit(fail ? 1 : 0);
