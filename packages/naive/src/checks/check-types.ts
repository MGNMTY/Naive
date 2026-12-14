// Type-checks the code with tsc (EE-087). tsconfig.json checks every file (allowJs and checkJs),
// tsconfig.strict.json holds .ts files to strict mode, and no file may suppress an error.
//
//   node packages/naive/src/checks/check-types.ts            (needs npm install for typescript and @types/node)

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const SUPPRESS = "@ts-" + "(?:ignore|nocheck|expect-error)";

const tsc = join(root, "node_modules/.bin/tsc");
if (!existsSync(tsc)) {
  console.error("FAIL  typescript is not installed: run npm install");
  process.exit(1);
}

const run = (config: string) => {
  const r = spawnSync(tsc, ["-p", join(root, config), "--pretty", "false"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status, errors: r.stdout.split("\n").filter((l) => / error TS\d+:/.test(l)) };
};

const all = run("tsconfig.json");
const strict = run("tsconfig.strict.json");
const failing = [...all.errors, ...strict.errors];

// repos/ is vendored reference source (AGENTS.md, Vendored repositories), excluded in tsconfig.json too.
const tracked = spawnSync("git", ["ls-files", "*.mjs", "*.ts", ":!repos"], { cwd: root, encoding: "utf8" }).stdout.split("\n");
// The files that may carry the directive, each with its reason. The list may only shrink: a listed file that no longer
// carries one fails, so its line goes in the change that removes the directive. The APQC scaffold's compiler gate proves
// that an illegal write does not compile by expecting the error; replacing that proof waits for the fold that moves the
// scaffold into packages/naive/src.
const MAY_SUPPRESS: Readonly<Record<string, string>> = {
  "packages/apqc-scaffold/engine/tools/compile_gate.ts": "the scaffold's compiler gate: each expected error is a write that must not compile",
};
const textOf = (f: string): string | undefined => { try { return readFileSync(join(root, f), "utf8"); } catch { return undefined; } };
const carries = (text: string | undefined) => text !== undefined && new RegExp(SUPPRESS).test(text);
const suppressed = tracked.filter((f) => f && !f.startsWith("site/") && !(f in MAY_SUPPRESS) && carries(textOf(f)));
// A listed file that carries no directive, or that a git checkout no longer tracks, is a line to remove.
const stale = Object.keys(MAY_SUPPRESS).filter((f) => { const text = textOf(f); return text === undefined ? tracked.length > 1 : !carries(text); });

for (const l of failing) console.log(`FAIL  ${l}`);
for (const l of [...suppressed.map((f) => `${f}: suppresses a type error`), ...stale.map((f) => `${f}: listed in MAY_SUPPRESS but carries no directive; remove it (the list may only shrink)`)]) console.log(`FAIL  ${l}`);
console.log(`${failing.length} type errors`);
const broken = (all.status !== 0 && all.errors.length === 0) || (strict.status !== 0 && strict.errors.length === 0);
process.exit(failing.length || suppressed.length || stale.length || broken ? 1 : 0);
