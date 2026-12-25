// Vendored repositories: tools/repos/<name> holds a library's own source, added with `git subtree --squash` at the
// tag of the version Naive installs, for agents to read as reference (AGENTS.md, Vendored repositories).
// This check fails when a vendored copy's version differs from the pin in the root package.json, so agents
// never learn an API from a newer or older release than the one Naive runs. A copy that names its upstream tree also
// fails when any file in it differs from that release: Git names a folder by the hash of everything in it, so the
// same hash on both sides is the same files. `--upstream` asks the library's own repository for its side.
//
//   node packages/daedalus/scripts/vendored.ts              the pins, and each copy against the hash written here
//   node packages/daedalus/scripts/vendored.ts --upstream   that hash against the library's own repository (needs a network)
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Console, Effect } from "effect";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files, NodeFs } from "../../kernel/src/ports/fs.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { runMain } from "../../kernel/src/ports/run.ts";

/** Each vendored repository: its folder, the package.json inside it that carries the version, and the dependency it mirrors. */
export const VENDORED: readonly { readonly dir: string; readonly manifest: string; readonly dependency: string; readonly upstream?: { readonly repository: string; readonly tag: string; readonly folder: string; readonly tree: string } }[] = [
  { dir: "tools/repos/effect", manifest: "packages/effect/package.json", dependency: "effect" },
  // The Node child-process spawner, the one platform package Naive installs: the same monorepo at the same tag.
  { dir: "tools/repos/effect", manifest: "packages/platform/node-shared/package.json", dependency: "@effect/platform-node-shared" },
  // The library that runs the machine under every node kind (EE-549). Only the kernel's macrostep.ts imports it.
  { dir: "tools/repos/xstate", manifest: "packages/core/package.json", dependency: "xstate",
    upstream: { repository: "https://github.com/statelyai/xstate", tag: "xstate@5.33.5", folder: "packages/core", tree: "8bd6d43d1c9fed56ee1ba76a257a2048593755d1" } },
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

const git = Effect.fnUntraced(function* (cwd: string, ...args: readonly string[]) {
  const r = yield* runProcess({ feature: "vendored", command: "git", args, cwd });
  return r.status === 0 ? r.stdout.trim() : yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
});

/** The hashes written in `VENDORED` that the library's own repository does not have at that tag. It fetches the tag's folders and no file. */
export const notUpstream = Effect.fn("vendoredNotUpstream")(function* (vendored: typeof VENDORED = VENDORED) {
  const files = yield* Files;
  const errors: string[] = [];
  for (const { upstream } of vendored) {
    if (!upstream) continue;
    const { repository, tag, folder, tree } = upstream;
    const release = yield* Effect.acquireUseRelease(files.makeTempDirectory("vendored-upstream-"), (at) => Effect.gen(function* () {
      yield* git(at, "init", "--quiet", "--bare");
      yield* git(at, "fetch", "--quiet", "--depth=1", "--filter=blob:none", repository, `refs/tags/${tag}:refs/tags/${tag}`);
      return yield* git(at, "rev-parse", `refs/tags/${tag}:${folder}`);
    }), (at) => files.remove(at).pipe(Effect.ignore));
    if (release !== tree) errors.push(`${repository} has ${folder} at ${tag} as ${release}, and VENDORED says ${tree}`);
  }
  return errors;
});

/** The vendored copies whose committed files are not the upstream release's: `git rev-parse HEAD:<folder>` against the tree the entry names. */
export const edited = Effect.fn("vendoredEdited")(function* (root: string, vendored: typeof VENDORED = VENDORED) {
  const errors: string[] = [];
  for (const { dir, upstream } of vendored) {
    if (!upstream) continue;
    const folder = `${dir}/${upstream.folder}`;
    const tree = yield* git(root, "rev-parse", `HEAD:${folder}`);
    if (tree !== upstream.tree) errors.push(`${folder} is not the source of ${upstream.tag}: its files hash to ${tree} and the release's to ${upstream.tree}; vendored source is never edited`);
  }
  return errors;
});

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === "") {
  await runMain(Effect.gen(function* () {
    const root = fileURLToPath(new URL("../../..", import.meta.url));
    const upstream = process.argv.includes("--upstream");
    const errors = upstream ? yield* notUpstream() : [...check(root), ...(yield* edited(root))];
    for (const e of errors) yield* Console.error(`FAIL  ${e}`);
    if (errors.length) { process.exitCode = 1; return; }
    const releases = VENDORED.flatMap((v) => (v.upstream ? [`${v.dir} is ${v.upstream.tag}`] : [])).join(", ");
    if (upstream) { yield* Console.log(`pass  the library's own repository has the same hash for the source we vendored: ${releases}`); return; }
    yield* Console.log(`pass  vendored repositories match their pins: ${VENDORED.map((v) => `${v.dependency} in ${v.dir}`).join(", ")}`);
    yield* Console.log(`pass  vendored source is the release's, file for file: ${releases}`);
  }).pipe(Effect.provide(NodeFs)));
}
