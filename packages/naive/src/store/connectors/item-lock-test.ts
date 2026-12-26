#!/usr/bin/env node
// The lock the file system connector holds beside an item while it compares and writes: a lock whose process died is
// taken over at once, a lock whose process lives is not, and a lock that names no process, or one on another host, is
// taken over only once it is thirty seconds old.
//
//   node packages/naive/src/store/connectors/item-lock-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { blobSha } from "./contract.ts";
import { connect } from "./filesystem.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const root = mkdtempSync(join(tmpdir(), "item-lock-"));
const store = connect({ root });
/** One compared write of an item whose lock file already holds `text`: what it answered, and how long it took. */
const against = async (item: string, text: string, age = 0) => {
  writeFileSync(join(root, item), "before");
  writeFileSync(join(root, `.${item}.lock`), text);
  const made = new Date(Date.now() - age);
  utimesSync(join(root, `.${item}.lock`), made, made);
  const t = Date.now();
  const answer = await store.write(item, "after", { base: blobSha("before") }).then(() => "written", (e: { rule?: string }) => `refused ${e.rule}`);
  return { answer, ms: Date.now() - t, stored: readFileSync(join(root, item), "utf8"), lock: existsSync(join(root, `.${item}.lock`)) };
};
try {
  const gone = spawnSync(process.execPath, ["-e", ""]).pid;
  const away = `${gone}\nanother-host\n`;
  const [dead, live, unnamed, far, farOld] = await Promise.all([against("dead.json", String(gone)), against("live.json", String(process.pid)), against("unnamed.json", ""), against("far.json", away), against("far-old.json", away, 31_000)]);
  const kept = (r: typeof dead) => r.answer === "refused locked" && r.stored === "before" && r.lock;
  expect("a lock whose process died is taken over at once", dead.answer === "written" && dead.stored === "after" && dead.ms < 1000 && !dead.lock, dead);
  expect("a lock whose process lives is not taken: the write is refused and the lock stays", kept(live), live);
  expect("a new lock that names no process, or one on another host, is not taken", kept(unnamed) && kept(far), { unnamed, far });
  expect("a lock from another host is taken over once it is thirty seconds old", farOld.answer === "written" && farOld.stored === "after" && !farOld.lock, farOld);

  writeFileSync(join(root, "many.json"), "0");
  const add = async (): Promise<void> => { for (;;) { const at = readFileSync(join(root, "many.json"), "utf8"); if (await store.write("many.json", String(Number(at) + 1), { base: blobSha(at) }).then(() => true, () => false)) return; } };
  await Promise.all(Array.from({ length: 8 }, add));
  expect("eight writers at once each add one, and none is lost", readFileSync(join(root, "many.json"), "utf8") === "8", readFileSync(join(root, "many.json"), "utf8"));
  expect("no lock and no half-written file is left behind", readdirSync(root).filter((f) => /\.lock|\.tmp-/.test(f)).join() === ".far.json.lock,.live.json.lock,.unnamed.json.lock", readdirSync(root));
} finally { rmSync(root, { recursive: true, force: true }); }
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
