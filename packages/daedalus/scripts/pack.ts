// Daedalus as a package a repository can install (EE-790): one tarball, compiled, with everything it runs on inside.
//
//   node packages/daedalus/scripts/pack.ts [--out <folder>]
//
// Node refuses TypeScript under node_modules, so the package holds compiled files (./build.ts does the compiling). It
// holds what its commands and rules reach through their imports, and no more: the two small packages it shares with
// Naive, and the code of Naive in FROM_NAIVE, with the shape of a decision log. A command or rule that reaches further into Naive stops the pack. It
// writes a file and publishes nothing.
import { join, normalize, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files, readJson } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { RULES } from "../src/rules/registry.ts";
import { DECISION_SCHEMA } from "../src/where.ts";
import { type Entry, isCode, mirror, outPath } from "./build.ts";
import { specifiers } from "./dependency-rules.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const KIT = "packages/daedalus";

/** The code of Naive the kit still runs on. The list may only shrink: each belongs in the kit or in a shared package. The shape of a decision log (DECISION_SCHEMA) goes along beside it, as data. */
export const FROM_NAIVE: readonly string[] = [
  "packages/naive/src/core/clock-port.ts", "packages/naive/src/core/runtime.ts", "packages/naive/src/platform/clock.ts",
  "packages/naive/src/engine/kinds/build.ts", "packages/naive/src/engine/kinds/claim.ts",
  "packages/naive/src/platform/extensions/extension.ts", "packages/naive/src/records/index.ts",
  "packages/naive/src/engine/kinds/roadmap-item.ts",
];

/** The programs a person starts. */
const PROGRAMS: readonly string[] = [`${KIT}/src/ports/bin.ts`, "packages/daedalus/scripts/preflight.ts", "packages/daedalus/scripts/claims.ts", `${KIT}/scripts/essence-state.ts`, `${KIT}/scripts/essence-bugs.ts`, `${KIT}/scripts/essence-seven.ts`, `${KIT}/scripts/essence-practices.ts`];

/** Every file one file reaches through its relative imports, itself included. */
export const reach = Effect.fnUntraced(function* (root: string, start: string) {
  const fs = yield* Files;
  const seen = new Set<string>(), next = [start];
  while (next.length > 0) {
    const file = next.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (!isCode(file)) continue;
    // An example in a comment or a string names no file, so only a path that is there counts.
    for (const m of specifiers(yield* fs.readText(join(root, file)))) {
      const to = normalize(join(posix.dirname(file), m[1]!));
      if (yield* fs.exists(join(root, to))) next.push(to);
    }
  }
  return seen;
});

const started = Effect.fnUntraced(function* (root: string, command: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "daedalus.pack", command, args, cwd: root });
  return r.status === 0 ? r.stdout : yield* new CannotRun({ message: `${command} ${args[0]}: ${r.stderr.trim()}` });
});

/** What the package holds. */
export const contents = Effect.fn("daedalus.pack.contents")(function* (root: string) {
  const checks = RULES.flatMap((r) => (r.retired || r.subject === "product" || r.subject === "kit" || r.run._tag !== "command" || r.run.argv[1] === undefined ? [] : [r.run.argv[1]]));
  const paths = new Set<string>();
  for (const start of [...PROGRAMS, ...checks]) {
    const files = [...(yield* reach(root, start))], more = files.filter((f) => f.startsWith("packages/naive/") && !FROM_NAIVE.includes(f));
    if (more.length > 0) return yield* new CannotRun({ message: `${start} reaches further into Naive than FROM_NAIVE allows: ${more.join(", ")}` });
    for (const f of files) paths.add(f);
  }
  const listed = yield* started(root, "git", ["ls-files", `${KIT}/src`, `${KIT}/scripts`, `${KIT}/readme-template.md`, DECISION_SCHEMA]);
  for (const f of listed.split("\n")) if (/\.(json|md)$/.test(f) && !/\/(research|done|method|fixtures)\/|recording|\.before\.json$/.test(f)) paths.add(f);
  return [...paths].sort().map((path): Entry => ({ path, kind: isCode(path) ? "compile" : "copy" }));
});

/** The version of each outside package the compiled files import, as this repository pins it. */
const dependencies = Effect.fnUntraced(function* (root: string, entries: readonly Entry[]) {
  const fs = yield* Files;
  const pinned = (yield* readJson(join(root, "package.json"))) as { readonly dependencies?: Record<string, string>; readonly devDependencies?: Record<string, string> };
  const all: Record<string, string> = { ...pinned.devDependencies, ...pinned.dependencies };
  const used = new Set<string>();
  for (const e of entries) if (e.kind === "compile") for (const m of (yield* fs.readText(join(root, e.path))).matchAll(/^(?:import|export) (?!type )[^;]*?from "([^."][^"]*)";/gm)) {
    const name = m[1]!.split("/").slice(0, m[1]!.startsWith("@") ? 2 : 1).join("/");
    if (all[name] !== undefined) used.add(name);
  }
  return Object.fromEntries([...used].sort().map((n) => [n, all[n]!]));
});

/** Writes the tarball into `out`, and says where it is and how many files it holds. */
export const pack = Effect.fn("daedalus.pack")(function* (root: string, out: string) {
  const fs = yield* Files;
  const entries = yield* contents(root);
  return yield* Effect.acquireUseRelease(
    fs.makeTempDirectory("daedalus-pack-"),
    (tmp) => Effect.gen(function* () {
      yield* Effect.try({ try: () => mirror(root, tmp, entries), catch: (cause) => new CannotRun({ message: String(cause), cause }) });
      const own = (yield* readJson(join(root, KIT, "package.json"))) as Record<string, unknown>;
      yield* fs.writeText(join(tmp, "package.json"), `${JSON.stringify({ ...own, bin: { daedalus: outPath(`${KIT}/src/ports/bin.ts`) }, dependencies: yield* dependencies(root, entries) }, null, 2)}\n`);
      yield* fs.makeDirectory(out);
      const made = yield* started(tmp, "npm", ["pack", "--silent", "--pack-destination", out]);
      return { file: join(out, made.trim().split("\n").at(-1)!), files: entries.length };
    }),
    (tmp) => fs.remove(tmp).pipe(Effect.ignore),
  );
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--out");
  await runMain(Effect.gen(function* () {
    const made = yield* pack(ROOT, resolve(at >= 0 ? process.argv[at + 1]! : "."));
    console.log(`${made.file}: ${made.files} files`);
  }));
}
