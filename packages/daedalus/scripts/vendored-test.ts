// Breaks packages/daedalus/scripts/vendored.ts on copies: a vendored version that differs from the pin, a missing copy, and an edited file.
// A copy carries every entry of VENDORED, so adding one to the list is tested here without a case of its own.
//
//   node packages/daedalus/scripts/vendored-test.ts
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { Effect } from "effect";
import { ProcessFake } from "../../kernel/src/ports/process.ts";
import { MemoryFs } from "../../kernel/src/ports/fs.ts";
import { check, edited, notUpstream, VENDORED } from "./vendored.ts";

const copy = (pin: string, vendored: string | null): string => {
  const root = mkdtempSync(join(tmpdir(), "vendored-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ dependencies: Object.fromEntries(VENDORED.map((v) => [v.dependency, pin])) }));
  if (vendored) for (const v of VENDORED) {
    const manifest = join(root, v.dir, v.manifest);
    mkdirSync(dirname(manifest), { recursive: true });
    writeFileSync(manifest, JSON.stringify({ version: vendored }));
  }
  return root;
};

const cases: [string, string, string | null, RegExp | null][] = [
  ["matching version passes", "4.1.5", "4.1.5", null],
  ["a newer vendored copy fails", "4.1.5", "4.2.0", /tools\/repos\/effect is 4\.2\.0 but package\.json pins effect 4\.1\.5/],
  ["a missing copy fails", "4.1.5", null, /missing packages\/effect\/package\.json/],
];
for (const [name, pin, vendored, expected] of cases) {
  const root = copy(pin, vendored);
  try {
    const errors = check(root);
    if (expected) assert.match(errors.join("\n"), expected, name);
    else assert.deepEqual(errors, [], name);
    console.log(`ok    ${name}`);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
const upstream = VENDORED.find((v) => v.upstream)!.upstream!;
const hashes = (tree: string): Promise<string[]> => Effect.runPromise(edited("/repo").pipe(Effect.provide(ProcessFake(() => ({ status: 0, stdout: `${tree}\n`, stderr: "" })))));
assert.deepEqual(await hashes(upstream.tree), [], "the release's own files pass");
assert.match((await hashes("0".repeat(40))).join("\n"), /is not the source of xstate@5\.33\.5/, "one edited file changes the folder's hash and fails");
console.log("ok    a vendored file that differs from the release fails");
const released = (tree: string): Promise<string[]> => Effect.runPromise(notUpstream().pipe(Effect.provide([MemoryFs({}), ProcessFake(({ args }) => ({ status: 0, stdout: args?.[0] === "rev-parse" ? tree : "", stderr: "" }))])));
assert.deepEqual(await released(upstream.tree), []);
assert.match((await released("0".repeat(40))).join("\n"), /statelyai\/xstate has packages\/core at xstate@5\.33\.5 as 0+, and VENDORED says/, "a hash that is not the release's fails");
console.log("ok    a hash the library's own repository does not have fails");
console.log("pass  vendored check breaks on copies");
