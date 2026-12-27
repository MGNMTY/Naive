// Tests that the recipe sandbox starts in a checkout whose node_modules is a link to another folder, as a git worktree
// that shares its packages has, and as the merge check runs a build's tests. Node looks a package up by name
// through the link, which the child may not read. A copy of the sandbox's own code runs in such a checkout.
//
//   node packages/naive/src/engine/recipes/sandbox-linked-packages-test.ts

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };

const SRC = fileURLToPath(new URL("../../", import.meta.url)), PACKAGES = join(SRC, "../..");
/** The folder the packages this repository runs on are really in. */
const installed = ((): string => {
  for (let dir = SRC; dir !== dirname(dir); dir = dirname(dir)) if (existsSync(join(dir, "node_modules/quickjs-emscripten-core"))) return realpathSync(join(dir, "node_modules"));
  throw new Error("quickjs-emscripten-core is not installed");
})();

const tree = realpathSync(mkdtempSync(join(tmpdir(), "linked-packages-")));
try {
  for (const part of ["naive/src/core", "naive/src/engine/recipes", "effect-base"]) cpSync(join(PACKAGES, part), join(tree, "packages", part), { recursive: true });
  writeFileSync(join(tree, "package.json"), `{ "type": "module" }\n`);
  symlinkSync(installed, join(tree, "node_modules"));
  mkdirSync(join(tree, "work"));
  writeFileSync(join(tree, "work/run.ts"), `
    import { spawnSync } from "node:child_process";
    import { runPromise } from "../packages/naive/src/core/effect/run.ts";
    import { childArgs, realmReads, runRecipe } from "../packages/naive/src/engine/recipes/sandbox.ts";
    const recipe = "export const hears = { signals: [] };\\nexport const knobs = {};\\nexport default function render() { return { record: { v: 1 + 1 }, receptions: [] }; }\\n";
    const ran = await runRecipe(recipe, { signals: [] }, null, {});
    const reads = await runPromise(realmReads("quickjs"));
    const elsewhere = [${JSON.stringify(join(tree, "package.json"))}, ${JSON.stringify(join(tree, "node_modules/effect/package.json"))}, ${JSON.stringify(join(installed, "effect/package.json"))}, "/etc/passwd"];
    // The environment the sandbox gives its child: a preload named in NODE_OPTIONS, as main's read trace is, is a file it may not read.
    const child = spawnSync(process.execPath, [...childArgs(64, reads), "-e", "process.stdout.write(JSON.stringify(" + JSON.stringify(elsewhere) + ".map((p) => process.permission.has('fs.read', p))))"], { env: { TZ: "UTC" }, encoding: "utf8" });
    console.log(JSON.stringify({ ran, reads, elsewhere: child.stdout }));
  `);
  const r = spawnSync(process.execPath, [join(tree, "work/run.ts")], { encoding: "utf8", cwd: tree });
  const line = r.stdout.trim().split("\n").at(-1) ?? "";
  const said = (line.startsWith("{") ? JSON.parse(line) : {}) as { ran?: { ok: boolean; output?: { record: unknown } }; reads?: string[]; elsewhere?: string };
  expect("a recipe renders where node_modules is a link", said.ran?.ok === true && JSON.stringify(said.ran.output?.record) === `{"v":2}`, said.ran ?? r.stderr);
  expect("the child reads the realm's file and the three QuickJS packages and no other file",
    new Set(said.reads?.map((p) => realpathSync(p))).size === 4 && said.elsewhere === "[false,false,false,false]", { reads: said.reads, elsewhere: said.elsewhere });
}
finally { rmSync(tree, { recursive: true, force: true }); }
if (failed) { console.error(`${failed} failed`); process.exit(1); }
