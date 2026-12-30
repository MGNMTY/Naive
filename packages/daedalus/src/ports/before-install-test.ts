// A workflow starts some of our files before it installs anything, so nothing those files import may be a package.
// The list of files is read from the workflows: whatever a job names before its `npm ci` or `npm install`.
//
//   node packages/daedalus/src/ports/before-install-test.ts
import { deepEqual, ok } from "node:assert/strict";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { runMain } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

/** The TypeScript files a workflow's jobs name before they install packages. A comment names nothing. Pure. */
export const beforeInstall = (workflow: string): readonly string[] => {
  const found = new Set<string>();
  let installed = false;
  for (const line of workflow.split("\n")) {
    if (/^ {2}[\w-]+:\s*$/.test(line)) installed = false;
    if (/^\s*#/.test(line)) continue;
    if (/\bnpm (ci|install)\b/.test(line)) installed = true;
    if (installed || !/\bnode |\bRULES: /.test(line)) continue;
    for (const m of line.matchAll(/\b((?:packages|scripts)\/[\w./-]+\.ts)\b/g)) found.add(m[1]!);
  }
  return [...found];
};

/** What a file imports when it is loaded. An `import type` is erased, so it is left out. Pure. */
export const importsOf = (code: string): readonly string[] =>
  [...code.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^"';]*?\bfrom\s+)?"([^"]+)";?/gm)].map((m) => m[1]!);

runMain(Effect.gen(function* () {
  const fs = yield* Files;
  deepEqual(beforeInstall("jobs:\n  a:\n    - run: node packages/x.ts\n    # node packages/no.ts\n    - run: npm ci\n    - run: node packages/y.ts\n  b:\n    RULES: ${{ w }}/packages/z.ts\n"), ["packages/x.ts", "packages/z.ts"]);
  deepEqual(importsOf('import type { A } from "a";\nimport { b } from "b";\nimport {\n  c,\n} from "./c.ts";\nimport "d";\nexport { e } from "./e.ts";\n'), ["b", "./c.ts", "d", "./e.ts"]);

  const dir = join(ROOT, ".github/workflows");
  const texts = yield* Effect.forEach((yield* fs.list(dir)).filter((f) => f.endsWith(".yml")), (f) => fs.readText(join(dir, f)));
  const started = [...new Set(texts.flatMap(beforeInstall))];
  ok(started.includes("packages/daedalus/src/checks/check-docs-claims.ts"), "the workflows no longer start check-docs-claims.ts before an install, or this test no longer reads them");

  const packages: string[] = [], seen = new Set<string>(), left = [...started];
  for (let file = left.pop(); file !== undefined; file = left.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const what of importsOf(yield* fs.readText(join(ROOT, file)))) {
      if (what.startsWith(".")) left.push(normalize(join(dirname(file), what)));
      else if (!what.startsWith("node:")) packages.push(`${file} imports ${what}`);
    }
  }
  deepEqual(packages, [], "a workflow starts these files, or a file that imports them, before anything is installed");
  console.log(`PASS  ${started.length} files start before an install, and nothing they import is a package`);
}));
