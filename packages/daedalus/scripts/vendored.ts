// Vendored repositories: tools/repos/<name> holds a library's own source, added with `git subtree --squash` at the
// tag of the version Naive installs, for agents to read as reference (AGENTS.md, Vendored repositories).
// This check fails when a vendored copy's version differs from the pin in the root package.json, so agents
// never learn an API from a newer or older release than the one Naive runs. A copy that names its upstream tree also
// fails when any file in it differs from that release: Git names a folder by the hash of everything in it, so the
// same hash on both sides is the same files. To see the upstream side for yourself:
//   git fetch --depth 1 https://github.com/statelyai/xstate tag xstate@5.33.5 && git rev-parse xstate@5.33.5:packages/core
//
//   node packages/daedalus/scripts/vendored.ts
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Console, Effect } from "effect";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { runMain } from "../../kernel/src/ports/run.ts";

/** Each vendored repository: its folder, the package.json inside it that carries the version, and the dependency it mirrors. */
export const VENDORED: readonly { readonly dir: string; readonly manifest: string; readonly dependency: string; readonly upstream?: { readonly tag: string; readonly folder: string; readonly tree: string } }[] = [
  { dir: "tools/repos/effect", manifest: "packages/effect/package.json", dependency: "effect" },
  // The Node child-process spawner, the one platform package Naive installs: the same monorepo at the same tag.
  { dir: "tools/repos/effect", manifest: "packages/platform/node-shared/package.json", dependency: "@effect/platform-node-shared" },
  // The reference the kernel's statechart is compared with in tests. No product code imports it.
  { dir: "tools/repos/xstate", manifest: "packages/core/package.json", dependency: "xstate",
    upstream: { tag: "xstate@5.33.5", folder: "packages/core", tree: "8bd6d43d1c9fed56ee1ba76a257a2048593755d1" } },
];

type Manifest = { version?: unknown; dependencies?: Record<string, unknown>; devDependencies?: Record<string, unknown>; peerDependencies?: Record<string, unknown> };

const readManifest = (path: string): Manifest => JSON.parse(readFileSync(path, "utf8")) as Manifest;

/** The mismatches between vendored copies and the pins in `root`'s package.json. */
export function check(root: string): string[] {
  const own = readManifest(join(root, "package.json"));
  const pins = { ...own.devDependencies, ...own.dependencies, ...own.peerDependencies };
  const errors: string[] = [];
  for (const v of VENDORED) {
    const manifest = join(root, v.dir, v.manifest);
    if (!existsSync(manifest)) { errors.push(`${v.dir}: missing ${v.manifest}; add it with git subtree at the tag of ${v.dependency}@${String(pins[v.dependency])}`); continue; }
    const vendored = readManifest(manifest).version;
    if (vendored !== pins[v.dependency]) errors.push(`${v.dir} is ${String(vendored)} but package.json pins ${v.dependency} ${String(pins[v.dependency])}; pull the subtree at the matching tag in the same pull request`);
  }
  return errors;
}

/** The vendored copies whose committed files are not the upstream release's: `git rev-parse HEAD:<folder>` against the tree the entry names. */
export const edited = Effect.fn("vendoredEdited")(function* (root: string, vendored: typeof VENDORED = VENDORED) {
  const errors: string[] = [];
  for (const { dir, upstream } of vendored) {
    if (!upstream) continue;
    const folder = `${dir}/${upstream.folder}`;
    const r = yield* runProcess({ feature: "vendored", command: "git", args: ["rev-parse", `HEAD:${folder}`], cwd: root });
    if (r.status !== 0) return yield* new CannotRun({ message: `git rev-parse HEAD:${folder}: ${r.stderr.trim()}` });
    const tree = r.stdout.trim();
    if (tree !== upstream.tree) errors.push(`${folder} is not the source of ${upstream.tag}: its files hash to ${tree} and the release's to ${upstream.tree}; vendored source is never edited`);
  }
  return errors;
});

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === "") {
  await runMain(Effect.gen(function* () {
    const root = fileURLToPath(new URL("../../..", import.meta.url));
    const errors = [...check(root), ...(yield* edited(root))];
    for (const e of errors) yield* Console.error(`FAIL  ${e}`);
    if (errors.length) { process.exitCode = 1; return; }
    yield* Console.log(`pass  vendored repositories match their pins: ${VENDORED.map((v) => `${v.dependency} in ${v.dir}`).join(", ")}`);
    yield* Console.log(`pass  vendored source is the release's, file for file: ${VENDORED.flatMap((v) => (v.upstream ? [`${v.dir} is ${v.upstream.tag}`] : [])).join(", ")}`);
  }));
}
