// The registry check (D11, EE-346): a new file that a registry must cover is in that registry. packages/daedalus/scripts/registries.json
// names every registry that lists files, the globs of the files it must cover, and how a file counts as listed.
//
//   node packages/daedalus/scripts/check-registries.ts [--base <ref>] [--all] [--json] [--owed]
//
// The new files are those git adds or renames between the base (origin/main by default) and the working tree,
// untracked files included. For a `path` or `stem` registry this check decides: one of the registry's files must name
// the new file in quotes, by its repository path or by its file name without the extension. An `own-check` registry is
// keyed by something other than a path, or is generated, so its own checker decides, and this check only names it as
// owed; `--owed` prints only those checkers, one per line, and packages/daedalus/scripts/quick-check.ts runs them. `--all` reads every tracked file instead of the new ones, an
// audit of what the registries miss today; it fails on nothing.
//
// What it does not prove: that an entry says the right thing about the file, only that the file is there.

import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { globRegExp } from "../../naive/src/records/index.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { listAt, repository } from "../src/where.ts";

export const MANIFEST = listAt("packages/daedalus/scripts/registries.json");

export const Registry = Schema.Struct({
  id: Schema.String,
  says: Schema.String,
  in: Schema.Array(Schema.String),
  covers: Schema.Array(Schema.String),
  except: Schema.optional(Schema.Array(Schema.String)),
  listed: Schema.Literals(["path", "stem", "own-check"]),
  check: Schema.optional(Schema.String),
});
export type Registry = typeof Registry.Type;

export const Manifest = Schema.Struct({ says: Schema.String, registries: Schema.Array(Registry) });
export type Manifest = typeof Manifest.Type;

export interface Unlisted { readonly registry: string; readonly file: string; readonly says: string }

/** True when the registry must cover the file. */
export const covers = (r: Registry, file: string): boolean =>
  r.covers.some((g) => globRegExp(g).test(file)) && !(r.except ?? []).some((g) => globRegExp(g).test(file));

const quoted = (text: string, name: string): boolean => ['"', "'", "`"].some((q) => text.includes(`${q}${name}${q}`));

/** The name a registry lists the file by: its repository path, or its file name without the extension. */
export const nameIn = (r: Registry, file: string): string =>
  r.listed === "stem" ? (file.split("/").pop() ?? file).replace(/\.[^.]+$/, "") : file;

/**
 * The new files a `path` or `stem` registry must cover and does not name, pure. `texts` holds the text of each file a
 * registry lists in; a registry file that is missing counts as naming nothing.
 */
export function unlisted(manifest: Manifest, added: readonly string[], texts: ReadonlyMap<string, string>): Unlisted[] {
  return manifest.registries.filter((r) => r.listed !== "own-check").flatMap((r) =>
    added.filter((f) => covers(r, f) && !r.in.some((src) => quoted(texts.get(src) ?? "", nameIn(r, f))))
      .map((file) => ({ registry: r.id, file, says: `${r.in.join(" or ")} does not name "${nameIn(r, file)}": ${r.says}` })));
}

/** The `own-check` registries that cover at least one new file, with the files, pure. */
export function owed(manifest: Manifest, added: readonly string[]): { registry: Registry; files: string[] }[] {
  return manifest.registries.filter((r) => r.listed === "own-check")
    .map((registry) => ({ registry, files: added.filter((f) => covers(registry, f)) }))
    .filter((o) => o.files.length > 0);
}

/** What is wrong with the manifest itself, pure: duplicate ids, a missing registry or checker, an own-check with no checker. */
export function manifestProblems(manifest: Manifest, exists: (path: string) => boolean): string[] {
  const ids = manifest.registries.map((r) => r.id);
  return [
    ...ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `registry id "${id}" is used twice`),
    ...manifest.registries.flatMap((r) => [
      ...r.in.filter((p) => !exists(p)).map((p) => `${r.id}: ${p} does not exist`),
      ...(r.listed === "own-check" && !r.check ? [`${r.id}: an own-check registry names no check`] : []),
      ...(r.check && !exists(r.check) ? [`${r.id}: check ${r.check} does not exist`] : []),
      ...(r.covers.length === 0 ? [`${r.id}: covers no glob`] : []),
    ]),
  ];
}

export interface Result { readonly files: number; readonly problems: string[]; readonly unlisted: Unlisted[]; readonly owed: { registry: string; check: string; files: string[] }[] }

const git = Effect.fn("check-registries.git")(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "check-registries", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout.split("\n").filter(Boolean);
});

/** The files git adds or renames against the base, untracked files included. With `all`, every tracked file. */
export const newFiles = Effect.fn("check-registries.newFiles")(function* (root: string, base: string, all: boolean) {
  if (all) return yield* git(root, ["ls-files"]);
  const files = [
    ...yield* git(root, ["diff", "--name-only", "--diff-filter=AR", `${base}...HEAD`]),
    ...yield* git(root, ["diff", "--name-only", "--diff-filter=AR", "HEAD"]),
    ...yield* git(root, ["ls-files", "--others", "--exclude-standard"]),
  ];
  return [...new Set(files)].filter((f) => !f.startsWith("tools/repos/")).sort();
});

/** Reads the manifest, the registries and the new files, and finds what is missing. */
export const checkRegistries = Effect.fn("check-registries")(function* (root: string, base: string, all: boolean) {
  const fs = yield* Files;
  const raw = yield* fs.readText(`${root}/${MANIFEST}`);
  const parsed = yield* Effect.try({ try: () => JSON.parse(raw) as unknown, catch: () => new Refused({ rule: "check-registries", message: `${MANIFEST} is not valid JSON` }) });
  const manifest = yield* Schema.decodeUnknownEffect(Manifest)(parsed).pipe(
    Effect.mapError((e) => new Refused({ rule: "check-registries", message: `${MANIFEST} does not decode: ${String(e)}` })));
  const paths = [...new Set(manifest.registries.flatMap((r) => [...r.in, ...(r.check ? [r.check] : [])]))];
  const present = new Set<string>();
  for (const p of paths) if (yield* fs.exists(`${root}/${p}`)) present.add(p);
  const texts = new Map<string, string>();
  for (const r of manifest.registries) {
    if (r.listed === "own-check") continue;
    for (const p of r.in) if (present.has(p) && !texts.has(p)) texts.set(p, yield* fs.readText(`${root}/${p}`));
  }
  const added = yield* newFiles(root, base, all);
  return {
    files: added.length,
    problems: manifestProblems(manifest, (p) => present.has(p)),
    unlisted: unlisted(manifest, added, texts),
    owed: owed(manifest, added).map((o) => ({ registry: o.registry.id, check: o.registry.check ?? "", files: o.files })),
  } satisfies Result;
});

/** What the check prints. */
export function report(r: Result, all: boolean): string[] {
  const scope = all ? `${r.files} tracked files` : `${r.files} new file${r.files === 1 ? "" : "s"}`;
  const out = [...r.problems.map((p) => `FAIL  ${MANIFEST}: ${p}`), ...r.unlisted.map((u) => `${all ? "miss" : "FAIL"}  ${u.registry}: ${u.file}: ${u.says}`)];
  if (!all) out.push(...r.owed.map((o) => `owed  ${o.registry}: ${o.check} decides ${o.files.length} file${o.files.length === 1 ? "" : "s"}`));
  const failed = r.problems.length + (all ? 0 : r.unlisted.length);
  out.push(failed ? `FAIL  registries: ${failed} problem${failed === 1 ? "" : "s"} over ${scope}` : `pass  registries: ${scope}${all ? `, ${r.unlisted.length} missed today` : ""}`);
  return out;
}

if (import.meta.url === startedAs()) {
  const root = repository().replace(/\/$/, "");
  const args = process.argv.slice(2);
  const i = args.indexOf("--base");
  const all = args.includes("--all");
  const program = Effect.gen(function* () {
    const r = yield* checkRegistries(root, i >= 0 ? args[i + 1] : yield* mainRef(root), all);
    if (args.includes("--owed")) { for (const c of new Set(r.owed.map((o) => o.check))) console.log(c); return; }
    if (!all && handOver([...r.problems.map((p) => ({ message: p, file: MANIFEST })), ...r.unlisted.map((u) => ({ message: `${u.registry}: ${u.file}: ${u.says}`, file: u.file }))], `${r.files} new file(s)`)) return;
    if (args.includes("--json")) console.log(JSON.stringify(r, null, 2));
    else for (const line of report(r, all)) console.log(line);
    if (r.problems.length || (!all && r.unlisted.length)) process.exitCode = 1;
  });
  await runMain(program);
}
