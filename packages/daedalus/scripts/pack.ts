// Daedalus as a package a repository can install (EE-790): one tarball, compiled, with everything it runs on inside.
//
//   node packages/daedalus/scripts/pack.ts [--out <folder>]
//
// Node refuses TypeScript under node_modules, so the package holds compiled files (./build.ts does the compiling). It
// holds what its commands and rules reach through their imports, and no more: the two small packages it shares with
// Naive, and the files of Naive in FROM_NAIVE. A rule whose check reaches further into Naive is left out, and an
// installed kit says so. It writes a file and publishes nothing.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, normalize, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { RULES } from "../src/rules/registry.ts";
import { type Entry, isCode, mirror, outPath } from "./build.ts";
import { specifiers } from "./dependency-rules.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const KIT = "packages/daedalus";

/** The files of Naive the kit still runs on. The list may only shrink: each belongs in the kit or in a shared package. */
export const FROM_NAIVE: readonly string[] = [
  "packages/naive/src/core/clock-port.ts", "packages/naive/src/core/runtime.ts", "packages/naive/src/platform/clock.ts",
  "packages/naive/src/engine/kinds/build.ts", "packages/naive/src/engine/kinds/claim.ts",
  "packages/naive/src/platform/extensions/extension.ts", "packages/naive/src/records/index.ts",
];

/** The programs a person starts. */
const PROGRAMS: readonly string[] = [`${KIT}/src/ports/bin.ts`, `${KIT}/scripts/preflight.ts`, `${KIT}/scripts/claims.ts`, `${KIT}/scripts/essence-state.ts`];

/** Every file one file reaches through its relative imports, itself included. */
export function reach(root: string, start: string): Set<string> {
  const seen = new Set<string>(), next = [start];
  while (next.length > 0) {
    const file = next.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (!isCode(file)) continue;
    const text = readFileSync(join(root, file), "utf8");
    // An example in a comment or a string names no file, so only a path that is there counts.
    for (const m of specifiers(text)) { const to = normalize(join(posix.dirname(file), m[1]!)); if (existsSync(join(root, to))) next.push(to); }
  }
  return seen;
}

const fits = (files: ReadonlySet<string>): boolean => [...files].every((f) => !f.startsWith("packages/naive/") || FROM_NAIVE.includes(f));

/** What the package holds, and the rules left out because their checks reach further into Naive. */
export function contents(root: string): { readonly entries: readonly Entry[]; readonly leftOut: readonly string[] } {
  const paths = new Set<string>(), leftOut: string[] = [];
  for (const p of PROGRAMS) {
    const files = reach(root, p);
    if (!fits(files)) throw new Error(`${p} reaches Naive beyond FROM_NAIVE: ${[...files].filter((f) => f.startsWith("packages/naive/") && !FROM_NAIVE.includes(f)).join(", ")}`);
    for (const f of files) paths.add(f);
  }
  for (const r of RULES) {
    if (r.retired || r.subject === "product" || r.subject === "kit" || r.run._tag !== "command" || r.run.argv[1] === undefined) continue;
    const files = reach(root, r.run.argv[1]);
    if (fits(files)) for (const f of files) paths.add(f); else leftOut.push(r.id);
  }
  const listed = spawnSync("git", ["ls-files", `${KIT}/src`, `${KIT}/scripts`, `${KIT}/readme-template.md`, `${KIT}/package.json`], { cwd: root, encoding: "utf8" });
  if (listed.status !== 0) throw new Error(`git ls-files: ${listed.stderr}`);
  for (const f of listed.stdout.split("\n")) if (/\.(json|md)$/.test(f) && !/\/(research|done|method|fixtures)\/|recording|\.before\.json$/.test(f)) paths.add(f);
  return { entries: [...paths].sort().map((path) => ({ path, kind: isCode(path) ? "compile" : "copy" })), leftOut };
}

/** The version of each outside package the compiled files import, as this repository pins it. */
function dependencies(root: string, entries: readonly Entry[]): Record<string, string> {
  const pinned = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
  const all: Record<string, string> = { ...pinned.devDependencies, ...pinned.dependencies };
  const used = new Set<string>();
  for (const e of entries) if (e.kind === "compile") for (const m of readFileSync(join(root, e.path), "utf8").matchAll(/^(?:import|export) (?!type )[^;]*?from "([^."][^"]*)";/gm)) {
    const name = m[1]!.startsWith("@") ? m[1]!.split("/").slice(0, 2).join("/") : m[1]!.split("/")[0]!;
    if (!name.startsWith("node:") && all[name] !== undefined) used.add(name);
  }
  return Object.fromEntries([...used].sort().map((n) => [n, all[n]!]));
}

/** Writes the tarball into `out` and returns its path. */
export function pack(root: string, out: string): { readonly file: string; readonly files: number; readonly leftOut: readonly string[] } {
  const { entries, leftOut } = contents(root);
  const tmp = mkdtempSync(join(tmpdir(), "daedalus-pack-"));
  try {
    mirror(root, tmp, entries);
    const own = JSON.parse(readFileSync(join(root, KIT, "package.json"), "utf8")) as Record<string, unknown>;
    writeFileSync(join(tmp, "package.json"), `${JSON.stringify({ ...own, bin: { daedalus: outPath(`${KIT}/src/ports/bin.ts`) }, dependencies: dependencies(root, entries) }, null, 2)}\n`);
    mkdirSync(out, { recursive: true });
    const r = spawnSync("npm", ["pack", "--silent", "--pack-destination", out], { cwd: tmp, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`npm pack: ${r.stderr}`);
    return { file: join(out, r.stdout.trim().split("\n").at(-1)!), files: entries.length, leftOut };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--out");
  const made = pack(ROOT, resolve(at >= 0 ? process.argv[at + 1]! : "."));
  console.log(`${made.file}: ${made.files} files`);
  if (made.leftOut.length > 0) console.log(`left out, because their checks read Naive's own node kinds or records: ${made.leftOut.join(", ")}`);
}
