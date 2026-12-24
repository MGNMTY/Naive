// A code repository read at one commit, for a task that learns something from it. Code picks what is read: the README
// files, the package manifests and the names of the folders, and never a source file. `.env*` files are never opened, a
// line that looks like it holds a secret is left out before anybody sees it, and what was left out is always said.
//
// The RepositoryReader service reads with git: a folder on this machine as it is, and a public GitHub repository through a
// copy without its files, in a temporary folder that is removed again. It signs in to nothing, so a private repository
// is one it cannot see. In a test or a rehearsal a saved repository stands in. What is picked and cleaned is worked out
// by pure functions.

import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";
import { Context, Effect, Layer } from "effect";
import { VentureFs } from "../../core/effect/fs.ts";
import { NaiveProcess } from "../../core/effect/process.ts";
import { sha256 } from "./sources.ts";
import { findSecrets, withoutContacts } from "../../platform/redact.ts";

/** Where a repository is, as the business's source map names it: `owner/name` on GitHub, or a folder on this machine. */
export type RepositoryAt = { readonly system: "github" | "local-repo"; readonly address: string };
/** One text as it may be kept: cleaned, with where it stands in the repository and where a person can open it. */
export type RepositoryText = { readonly path: string; readonly text: string; readonly url: string | null };
export type LeftOut = { readonly path: string; readonly why: string };
/** What a reading came to. `same` says the repository still stands at the commit it was last read at, so nothing was opened. */
export type RepositoryRead =
  | { readonly ok: true; readonly same: true; readonly commit: string }
  | { readonly ok: true; readonly same: false; readonly commit: string; readonly texts: readonly RepositoryText[]; readonly folders: readonly string[]; readonly skipped: readonly LeftOut[] }
  | { readonly ok: false; readonly why: string };

export type RepositoryReaderShape = {
  /** Reads a repository, unless it still stands at the commit `last`. A folder is looked up from `from`, the business's own folder. Never fails: one that cannot be read is an answer. */
  readonly read: (at: RepositoryAt, from: string, last: string | null) => Effect.Effect<RepositoryRead>;
};
/** The repository reader service. Yield it inside Effect.gen: `const repositories = yield* RepositoryReader`. */
export const RepositoryReader = Context.Service<"naive/RepositoryReader", RepositoryReaderShape>("naive/RepositoryReader");

/** The most files, the most of one file and the most in all that one reading takes. Unvalidated priors: Naive's own repository fits. */
export const MOST = { files: 24, file: 40_000, all: 200_000 } as const;

const MANIFESTS = new Set(["package.json", "deno.json", "pyproject.toml", "setup.cfg", "cargo.toml", "go.mod", "composer.json", "gemfile", "pom.xml", "build.gradle", "build.gradle.kts", "pubspec.yaml", "mix.exs", "app.json", "manifest.json"]);
const isReadme = (name: string): boolean => /^readme(?:\.(?:md|mdx|markdown|rst|txt|adoc))?$/i.test(name);
const isManifest = (name: string): boolean => MANIFESTS.has(name.toLowerCase());
/** Folders that hold somebody else's code, or examples and tests, whose texts describe something other than the product. */
const NOT_THE_PRODUCT = /^(?:\..*|node_modules|vendor|vendored|third[_-]party|repos|dist|build|out|target|fixtures?|__fixtures__|examples?|samples?|templates?|tests?|__tests__|testdata|archive)$/i;

/** A file as git lists it. */
export type Listed = { readonly path: string; readonly mode: string; readonly oid: string; readonly size: number };

/**
 * The files one reading takes, the most telling first: the README and manifest at the top, then each folder's, from the
 * top down. A README deeper than two folders counts only beside a manifest, because there it describes a part and not a
 * note. Pure.
 */
export const pick = (files: readonly Listed[]): { readonly take: readonly Listed[]; readonly skipped: readonly LeftOut[] } => {
  const parts = (f: Listed): readonly string[] => f.path.split("/"), folder = (f: Listed): string => parts(f).slice(0, -1).join("/"), name = (f: Listed): string => parts(f).at(-1)!;
  // A link may point outside the repository, so only a plain file is opened.
  const plain = files.filter((f) => f.mode.startsWith("100") && !parts(f).slice(0, -1).some((p) => NOT_THE_PRODUCT.test(p)));
  const packages = new Set(plain.filter((f) => isManifest(name(f))).map(folder));
  const wanted = plain.filter((f) => isManifest(name(f)) || (isReadme(name(f)) && (parts(f).length <= 3 || packages.has(folder(f)))))
    .toSorted((a, b) => parts(a).length - parts(b).length || Number(isManifest(name(a))) - Number(isManifest(name(b))) || (a.path < b.path ? -1 : 1));
  const take: Listed[] = [], big: LeftOut[] = [];
  let all = 0, more = 0;
  for (const f of wanted) {
    if (f.size > MOST.file) { big.push({ path: f.path, why: `it is longer than ${MOST.file / 1000} thousand characters` }); continue; }
    if (take.length === MOST.files || all + f.size > MOST.all) { more++; continue; }
    take.push(f);
    all += f.size;
  }
  return { take, skipped: [...big, ...(more ? [{ path: `${more} more README and manifest file${more === 1 ? "" : "s"}, deeper in the repository`, why: "one reading takes only the first, from the top down" }] : [])] };
};

/** The names of the folders at the top and one level down, without hidden ones and other people's code. Pure. */
export const foldersIn = (files: readonly Listed[]): readonly string[] => [...new Set(files.flatMap((f) => {
  const dirs = f.path.split("/").slice(0, -1), stop = dirs.findIndex((d) => NOT_THE_PRODUCT.test(d)), kept = stop === -1 ? dirs : dirs.slice(0, stop);
  return kept.slice(0, 2).map((_, i) => kept.slice(0, i + 1).join("/"));
}))].toSorted();

/** A secret found this way is a hash or an address and no credential: the redactor takes the address out, and a hash stays. */
const NO_CREDENTIAL = new Set(["email", "hex", "base64"]);
const secretsIn = (text: string) => findSecrets(text).filter((s) => !NO_CREDENTIAL.has(s.kind));
/**
 * A text as it may be kept: without the lines that look like they hold a secret, and without what reaches a person. Null
 * when it holds a private key, whose lines after the first look like nothing, or still looks like it holds a secret. Pure.
 */
export const cleaned = (text: string): { readonly text: string; readonly lines: number } | null => {
  if (secretsIn(text).some((s) => s.kind === "private-key")) return null;
  let lines = 0;
  const kept = text.replaceAll("\r\n", "\n").split("\n").map((l) => { if (!secretsIn(l).length) return l; lines++; return "[line left out]"; }).join("\n");
  const out = withoutContacts(kept);
  return secretsIn(out).length ? null : { text: out, lines };
};

/** `owner/name` from what a founder may have typed, or null when it names no GitHub repository. Pure. */
export const gitHubName = (address: string): string | null =>
  /^(?:https?:\/\/(?:www\.)?github\.com\/|git@github\.com:|github\.com\/)?([A-Za-z0-9][A-Za-z0-9-]*\/(?!\.{1,2}(?:\.git)?\/?$)[A-Za-z0-9._-]+?)(?:\.git)?\/?$/.exec(address.trim())?.[1] ?? null;

/** The id a text is kept under as a raw source. The same text at the same place is the same source at every commit. Pure. */
export const sourceIdOf = (at: RepositoryAt, path: string, text: string): string => {
  const slug = `${at.address}-${path}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug.slice(-72).replace(/^-/, "")}-${sha256(text).slice(0, 8)}`;
};

const GIT = ["-c", "credential.helper=", "-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false"] as const;
/** git with nobody's settings and no way to ask for a password, so it reads what anybody may read and no more. */
const ALONE = { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", SSH_ASKPASS: "", GIT_LFS_SKIP_SMUDGE: "1", GIT_DIR: undefined, GIT_WORK_TREE: undefined } as const;

/** The reader over git. */
export const RepositoryReaderLive: Layer.Layer<"naive/RepositoryReader", never, "kernel/Process" | "kernel/Files"> = Layer.effect(RepositoryReader, Effect.gen(function* () {
  const processes = yield* NaiveProcess, fs = yield* VentureFs;
  const git = (args: readonly string[], cwd?: string) => processes.run({
    feature: "reading a code repository", command: "git", args: [...GIT, ...args], env: { ...ALONE, GIT_ALLOW_PROTOCOL: "https" }, ...(cwd === undefined ? {} : { cwd }),
  });

  /** The commit a folder of git's stands at, read out: what is picked, cleaned, and what is left out. */
  const readAt = Effect.fnUntraced(function* (dir: string, commit: string, link: (path: string) => string | null, fetch: (oids: readonly string[]) => Effect.Effect<boolean, Error>) {
    const listed = yield* git(["ls-tree", "-r", "-z", commit], dir);
    if (listed.status !== 0) return { ok: false, why: "git could not list its files" } as const;
    const files = listed.stdout.split("\0").flatMap((l): readonly Listed[] => { const m = /^(\d+) blob ([0-9a-f]+)\t(.+)$/s.exec(l); return m ? [{ mode: m[1]!, oid: m[2]!, path: m[3]!, size: 0 }] : []; });
    // Every README and manifest is fetched before their lengths are known, because git tells the length only of what it has.
    const first = pick(files).take;
    if (first.length && !(yield* fetch(first.map((f) => f.oid)))) return { ok: false, why: "its files could not be fetched" } as const;
    const held = new Map<string, string>();
    for (const f of first) {
      const got = yield* git(["cat-file", "blob", f.oid], dir);
      if (got.status === 0) held.set(f.path, got.stdout);
    }
    const sized = files.map((f) => ({ ...f, size: held.get(f.path)?.length ?? 0 })), { take, skipped } = pick(sized);
    const texts: RepositoryText[] = [], out: LeftOut[] = [...skipped];
    for (const f of take) {
      const raw = held.get(f.path);
      if (raw === undefined) { out.push({ path: f.path, why: "git could not open it" }); continue; }
      if (!raw.trim()) continue;
      const clean = cleaned(raw);
      if (clean === null) { out.push({ path: f.path, why: "it looks like it holds a secret" }); continue; }
      if (clean.lines) out.push({ path: `${clean.lines} line${clean.lines === 1 ? "" : "s"} of ${f.path}`, why: `${clean.lines === 1 ? "it looks" : "they look"} like ${clean.lines === 1 ? "it holds" : "they hold"} a secret` });
      texts.push({ path: f.path, text: clean.text, url: link(f.path) });
    }
    return { ok: true, same: false, commit, texts, folders: foldersIn(files), skipped: out } as const;
  });

  const local = Effect.fnUntraced(function* (address: string, from: string, last: string | null) {
    const dir = address.startsWith("~/") ? join(homedir(), address.slice(2)) : isAbsolute(address) ? address : resolve(from, address);
    if (!(yield* fs.isDirectory(dir))) return { ok: false, why: `there is no folder ${dir}` } as const;
    const head = yield* git(["rev-parse", "--verify", "--quiet", "HEAD^{commit}"], dir);
    if (head.status !== 0) return { ok: false, why: `${dir} is no git repository with a commit in it. Only what is committed is read` } as const;
    const commit = head.stdout.trim();
    return commit === last ? { ok: true, same: true, commit } as const : yield* readAt(dir, commit, () => null, () => Effect.succeed(true));
  });

  const github = Effect.fnUntraced(function* (address: string, last: string | null) {
    const name = gitHubName(address);
    if (name === null) return { ok: false, why: `"${address}" names no GitHub repository. Write it as owner/name` } as const;
    const url = `https://github.com/${name}.git`, at = yield* git(["ls-remote", url, "HEAD"]);
    if (at.status !== 0) {
      return /could not read Username|not found|Authentication failed|terminal prompts disabled/i.test(at.stderr)
        ? { ok: false, why: `nobody without a login can see github.com/${name}. Either there is no such repository or it is private: GitHub does not say which. Naive cannot sign in to GitHub yet. If it is yours, link the folder on this machine that holds it` } as const
        : { ok: false, why: `GitHub could not be reached: ${at.stderr.trim().split("\n").at(-1) ?? "no answer"}` } as const;
    }
    const commit = /^[0-9a-f]{40,64}/.exec(at.stdout)?.[0];
    if (!commit) return { ok: false, why: `github.com/${name} has no commit yet` } as const;
    if (commit === last) return { ok: true, same: true, commit } as const;
    return yield* Effect.acquireUseRelease(
      fs.makeTempDirectory("naive-repository-"),
      Effect.fnUntraced(function* (dir) {
        const got = yield* git(["clone", "--quiet", "--depth", "1", "--no-tags", "--filter=blob:none", "--no-checkout", url, dir]);
        const head = yield* git(["rev-parse", "HEAD"], dir);
        if (got.status !== 0 || head.status !== 0) return { ok: false, why: `github.com/${name} could not be read: ${got.stderr.trim().split("\n").at(-1) ?? ""}` } as const;
        const now = head.stdout.trim();
        return yield* readAt(dir, now, (path) => `https://github.com/${name}/blob/${now}/${path.split("/").map(encodeURIComponent).join("/")}`,
          (oids) => git(["-c", "fetch.negotiationAlgorithm=noop", "fetch", "--quiet", "--no-tags", "--no-write-fetch-head", "--filter=blob:none", "origin", ...new Set(oids)], dir).pipe(Effect.map((r) => r.status === 0)));
      }),
      (dir) => fs.remove(dir).pipe(Effect.ignore),
    );
  });

  return {
    read: (at, from, last) => {
      const got: Effect.Effect<RepositoryRead, Error> = at.system === "github" ? github(at.address, last) : local(at.address, from, last);
      return got.pipe(Effect.catch((e) => Effect.succeed<RepositoryRead>({ ok: false, why: e.message })));
    },
  };
}));

/** A saved repository: the commit it stands at and its files. */
export type SavedRepository = { readonly commit: string; readonly files: Readonly<Record<string, string>> };
/** A reader over saved repositories, by address: one that is not there cannot be read. For tests and rehearsals. */
export const RepositoryReaderFake = (saved: Readonly<Record<string, SavedRepository>>): Layer.Layer<"naive/RepositoryReader"> => Layer.succeed(RepositoryReader, {
  read: (at, _from, last) => Effect.sync((): RepositoryRead => {
    const held = Object.hasOwn(saved, at.address) ? saved[at.address] : undefined;
    if (!held) return { ok: false, why: `no saved repository for ${at.address}` };
    if (held.commit === last) return { ok: true, same: true, commit: held.commit };
    const files = Object.entries(held.files).map(([path, text]): Listed => ({ path, mode: "100644", oid: path, size: text.length })), { take, skipped } = pick(files);
    const read = take.map((f) => ({ path: f.path, clean: cleaned(held.files[f.path]!) }));
    return {
      ok: true, same: false, commit: held.commit, folders: foldersIn(files),
      texts: read.flatMap(({ path, clean }) => clean?.text.trim() ? [{ path, text: clean.text, url: null }] : []),
      skipped: [...skipped, ...read.flatMap(({ path, clean }) => clean === null ? [{ path, why: "it looks like it holds a secret" }] : [])],
    };
  }),
});
