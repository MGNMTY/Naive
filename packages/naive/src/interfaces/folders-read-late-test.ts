// The read-back test hears the watch's line however late it comes. The watch prints it once every page is drawn again,
// which takes a second on an idle machine and took 14 on a busy one. Here every line the watch prints is held back 15
// seconds, and folders-read-test.ts has to pass all the same.
//   node packages/naive/src/interfaces/folders-read-late-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** Runs in each Node process the test starts, and holds back only what the running watch prints. */
const late = `if (process.argv.includes("--every")) { const say = console.log; console.log = (...said) => { setTimeout(() => say(...said), 15_000); }; }`;

test("the read-back test passes when the watch's line comes 15 seconds late", () => {
  const ran = spawnSync(process.execPath, [fileURLToPath(new URL("./folders-read-test.ts", import.meta.url))], {
    encoding: "utf8", env: { ...process.env, NODE_OPTIONS: `--import data:text/javascript,${encodeURIComponent(late)}` },
  });
  assert.equal(ran.status, 0, ran.stdout.split("\n").filter((l) => !l.startsWith("pass")).join("\n") + ran.stderr);
});
