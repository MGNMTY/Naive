// Every list of the kit registered in ../../scripts/preflight-baselines.ts is read from the place where.ts names, so a kit installed in another
// repository reads that repository's own list under .daedalus/ and never a folder of Naive's (EE-790).
//
//   node packages/daedalus/src/ports/list-paths-test.ts
import { deepEqual, equal, ok } from "node:assert/strict";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { BASELINES } from "../../scripts/preflight-baselines.ts";
import { ownPath } from "../where.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

const REGISTRY = "packages/daedalus/scripts/preflight-baselines.ts";

/** The files that name a list and open none: the registry, whose one maker asks where.ts for every path, the catalog of rules, Naive's own CI paths, and what `init` maps itself. */
const NAMES_ONLY = new Set([
  REGISTRY,
  "packages/daedalus/src/rules/registry.ts", "packages/daedalus/src/consumer-readiness/rule.ts",
  "packages/daedalus/scripts/ci-paths.ts", "packages/daedalus/src/ports/init.ts",
]);

/** The lists a file writes out as a path without asking where.ts for it. Pure. */
export const writtenOut = (text: string, lists: readonly string[]): readonly string[] =>
  lists.filter((list) => [list, `${list}/`, `${list}.json`].some((path) =>
    text.replaceAll(`listAt("${path}")`, "").match(new RegExp(`["\`:]${path.replaceAll(".", "\\.")}["\`]`)) !== null));

runMain(Effect.gen(function* () {
  const fs = yield* Files;
  const mine = BASELINES.map((b) => b.file).filter((f) => f.startsWith("packages/daedalus/"));
  ok(mine.length > 0);
  for (const file of mine) equal(ownPath(file, true).split("/")[0], ".daedalus", file);
  ok((yield* fs.readText(join(ROOT, REGISTRY))).includes("({ file: listAt(file), "), `${REGISTRY}: its maker no longer asks where.ts for the path`);
  const lists = [...new Set(mine.map((f) => f.replace(/(\/|\.json)$/, "")))];

  const A = "packages/daedalus/src/a";
  deepEqual(writtenOut(`const LIST = "${A}";`, [A]), [A]);
  deepEqual(writtenOut(`["show", \`\${ref}:${A}.json\`]`, [A]), [A]);
  deepEqual(writtenOut(`const LIST = listAt("${A}"); const OLD = listAt("${A}.json");`, [A]), []);

  const files = (yield* Effect.forEach(["packages/daedalus/src", "packages/daedalus/scripts"], (dir) =>
    fs.listTree(join(ROOT, dir)).pipe(Effect.map((names) => names.map((n) => `${dir}/${n}`))))).flat()
    .filter((f) => f.endsWith(".ts") && !f.endsWith("-test.ts") && !NAMES_ONLY.has(f));
  const found: string[] = [];
  for (const file of files) for (const list of writtenOut(yield* fs.readText(join(ROOT, file)), lists)) found.push(`${file}: ${list}`);
  deepEqual(found, []);
  console.log(`ok - ${lists.length} lists are read from the place where.ts names, in ${files.length} files`);
}));
