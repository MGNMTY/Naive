// Neutral shared Effect file system service (EE-125, EE-511).
// Uses node:fs/promises inside Effect.tryPromise (zero sync filesystem calls).
// Both packages/naive and packages/daedalus share this exact Files Context.Service tag and FilesShape.
import { Context, Effect, Layer, Predicate } from "effect";
import { access, appendFile, chmod, link, mkdir, mkdtemp, open, readdir, readFile, rename, rm, rmdir, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { IoError, NotFound, ParseError } from "./errors.ts";

export type FilesShape = {
  readonly exists: (path: string) => Effect.Effect<boolean>;
  readonly readText: (path: string) => Effect.Effect<string, IoError | NotFound>;
  readonly writeText: (path: string, text: string | Buffer) => Effect.Effect<void, IoError>;
  /** Writes a secret: the file gets mode 0600 and a folder it creates mode 0700, so only its owner reads it. */
  readonly writePrivate: (path: string, text: string) => Effect.Effect<void, IoError>;
  readonly readBytes: (path: string) => Effect.Effect<Buffer, IoError | NotFound>;
  readonly append: (path: string, text: string | Buffer) => Effect.Effect<void, IoError>;
  readonly createExclusive: (path: string) => Effect.Effect<boolean, IoError>;
  readonly stat: (path: string) => Effect.Effect<{ ino: number; mtimeMs: number; isDirectory: boolean } | null>;
  readonly list: (dir: string) => Effect.Effect<string[], IoError>;
  /** The direct children of a folder with whether each is a folder, sorted by name. Empty when the folder is gone. */
  readonly listEntries: (dir: string) => Effect.Effect<{ name: string; isDirectory: boolean }[], IoError>;
  /** Every path under a folder, each relative to it, folders included, sorted. Empty when the folder is gone. */
  readonly listTree: (dir: string) => Effect.Effect<string[], IoError>;
  /** Makes a folder and every folder above it. Making one that is already there changes nothing. */
  readonly makeDirectory: (path: string) => Effect.Effect<void, IoError>;
  /** A new empty folder named after `prefix`, for work that must not touch the business. Its path is returned. */
  readonly makeTempDirectory: (prefix: string) => Effect.Effect<string, IoError>;
  readonly isDirectory: (path: string) => Effect.Effect<boolean>;
  readonly rename: (from: string, to: string) => Effect.Effect<void, IoError>;
  readonly remove: (path: string) => Effect.Effect<void, IoError>;
  /** Removes a folder only while it is empty, never what is inside it. False when it holds anything or is gone. */
  readonly removeEmptyDir: (path: string) => Effect.Effect<boolean>;
  readonly link: (from: string, to: string) => Effect.Effect<void, IoError>;
};

/** The file system service. Yield it inside Effect.gen: `const fs = yield* Files`. */
export const Files = Context.Service<"kernel/Files", FilesShape>("kernel/Files");

const codeOf = (e: unknown): string | undefined =>
  Predicate.isObject(e) && "code" in e && typeof e.code === "string" ? e.code : undefined;

const io = (path: string, op: string) => (cause: unknown) => new IoError({ path, op, cause });

const readOrNotFound = (path: string) => (cause: unknown): IoError | NotFound =>
  codeOf(cause) === "ENOENT" ? new NotFound({ what: "file", path }) : new IoError({ path, op: "read", cause });

/** Async Node implementation backed by node:fs/promises (zero sync filesystem calls). */
export const nodeFs: FilesShape = {
  exists: (path) =>
    Effect.tryPromise({ try: () => access(path).then(() => true), catch: () => false }).pipe(
      Effect.catch(() => Effect.succeed(false)),
    ),
  readText: (path) => Effect.tryPromise({ try: () => readFile(path, "utf8"), catch: readOrNotFound(path) }),
  writeText: (path, text) =>
    Effect.tryPromise({
      try: () => mkdir(dirname(path), { recursive: true }).then(() => writeFile(path, text)),
      catch: io(path, "write"),
    }),
  writePrivate: (path, text) =>
    Effect.tryPromise({
      try: () =>
        mkdir(dirname(path), { recursive: true, mode: 0o700 })
          .then(() => writeFile(path, text, { encoding: "utf8", mode: 0o600 }))
          .then(() => chmod(path, 0o600)),
      catch: io(path, "write"),
    }),
  readBytes: (path) => Effect.tryPromise({ try: () => readFile(path), catch: readOrNotFound(path) }),
  append: (path, text) =>
    Effect.tryPromise({
      try: () => mkdir(dirname(path), { recursive: true }).then(() => appendFile(path, text)),
      catch: io(path, "append"),
    }),
  createExclusive: (path) =>
    Effect.tryPromise({
      try: () =>
        mkdir(dirname(path), { recursive: true })
          // Only the file's own name being taken is an answer. A folder of it that is a file is a fault.
          .then(() => open(path, "wx").then((fh) => fh.close().then(() => true), (e: unknown) => {
            if (codeOf(e) === "EEXIST") return false;
            throw e;
          })),
      catch: io(path, "create"),
    }),
  stat: (path) =>
    Effect.tryPromise({
      try: () => stat(path).then((s) => ({ ino: s.ino, mtimeMs: s.mtimeMs, isDirectory: s.isDirectory() })),
      catch: () => null,
    }).pipe(Effect.catch(() => Effect.succeed(null))),
  list: (dir) =>
    Effect.tryPromise({
      try: () =>
        readdir(dir)
          .then((entries) => entries.sort())
          .catch((e: unknown) => {
            if (codeOf(e) === "ENOENT") return [] as string[];
            throw e;
          }),
      catch: io(dir, "list"),
    }),
  listEntries: (dir) =>
    Effect.tryPromise({
      try: () =>
        readdir(dir, { withFileTypes: true })
          .then((entries) =>
            entries
              .map((e) => ({ name: e.name, isDirectory: e.isDirectory() }))
              .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)),
          )
          .catch((e: unknown) => {
            if (codeOf(e) === "ENOENT") return [] as { name: string; isDirectory: boolean }[];
            throw e;
          }),
      catch: io(dir, "list"),
    }),
  listTree: (dir) => {
    const walk = (cur: string, prefix: string): Promise<string[]> =>
      readdir(cur, { withFileTypes: true })
        .then((entries) => {
          const sorted = entries
            .map((e) => ({ name: e.name, isDirectory: e.isDirectory() }))
            .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
          return Promise.all(
            sorted.map((e) => {
              const rel = prefix ? `${prefix}/${e.name}` : e.name;
              return e.isDirectory ? walk(join(cur, e.name), rel).then((sub) => [rel, ...sub]) : Promise.resolve([rel]);
            }),
          ).then((parts) => parts.flat());
        })
        .catch((e: unknown) => {
          if (codeOf(e) === "ENOENT") return [] as string[];
          throw e;
        });
    return Effect.tryPromise({
      try: () => walk(dir, "").then((all) => all.sort()),
      catch: io(dir, "list"),
    });
  },
  makeDirectory: (path) =>
    Effect.tryPromise({
      try: () => mkdir(path, { recursive: true }).then(() => undefined),
      catch: io(path, "mkdir"),
    }),
  makeTempDirectory: (prefix) =>
    Effect.tryPromise({
      try: () => mkdtemp(join(tmpdir(), prefix)),
      catch: io(prefix, "mkdtemp"),
    }),
  isDirectory: (path) =>
    Effect.tryPromise({ try: () => stat(path).then((s) => s.isDirectory()), catch: () => false }).pipe(
      Effect.catch(() => Effect.succeed(false)),
    ),
  rename: (from, to) => Effect.tryPromise({ try: () => rename(from, to), catch: io(from, "rename") }),
  remove: (path) => Effect.tryPromise({ try: () => rm(path, { recursive: true, force: true }), catch: io(path, "remove") }),
  removeEmptyDir: (path) =>
    Effect.tryPromise({ try: () => rmdir(path).then(() => true), catch: () => false }).pipe(
      Effect.catch(() => Effect.succeed(false)),
    ),
  link: (from, to) => Effect.tryPromise({ try: () => link(from, to), catch: io(to, "link") }),
};

export const NodeFs = Layer.succeed(Files, nodeFs);

export const memoryFs = (files: Record<string, string> = {}): FilesShape & { files: Map<string, string> } => {
  const map = new Map(Object.entries(files));
  const mtimes = new Map<string, number>();
  let inode = 0;
  const inodes = new Map<string, number>();
  /** Which file a name holds, wherever the text came from: one given at the start has a number too, which it keeps when moved. */
  const inodeOf = (path: string): number => { if (!inodes.has(path)) inodes.set(path, ++inode); return inodes.get(path)!; };
  const touch = (path: string) => { mtimes.set(path, Date.now()); inodeOf(path); };
  const under = (dir: string) => [...map.keys()].filter((k) => k.startsWith(dir.endsWith("/") ? dir : `${dir}/`));
  return {
    files: map,
    exists: (path) => Effect.sync(() => map.has(path) || under(path).length > 0),
    readText: (path) => Effect.suspend(() => { const t = map.get(path); return t === undefined ? Effect.fail(new NotFound({ what: "file", path })) : Effect.succeed(t); }),
    writeText: (path, text) => Effect.sync(() => { map.set(path, String(text)); touch(path); }),
    writePrivate: (path, text) => Effect.sync(() => { map.set(path, text); touch(path); }),
    readBytes: (path) => Effect.suspend(() => { const t = map.get(path); return t === undefined ? Effect.fail(new NotFound({ what: "file", path })) : Effect.succeed(Buffer.from(t, "utf8")); }),
    append: (path, text) => Effect.sync(() => { map.set(path, (map.get(path) ?? "") + String(text)); touch(path); }),
    createExclusive: (path) => Effect.sync(() => { if (map.has(path)) return false; map.set(path, ""); touch(path); return true; }),
    stat: (path) => Effect.sync(() => (map.has(path)
      ? { ino: inodeOf(path), mtimeMs: mtimes.get(path) ?? 0, isDirectory: false }
      : under(path).length > 0 ? { ino: 0, mtimeMs: 0, isDirectory: true } : null)),
    list: (dir) => Effect.sync(() => [...new Set(under(dir).map((k) => k.slice(dir.replace(/\/$/, "").length + 1).split("/")[0]))].sort()),
    listEntries: (dir) => Effect.sync(() => {
      const base = dir.replace(/\/$/, "");
      const seen = new Map<string, boolean>();
      for (const k of under(dir)) { const rest = k.slice(base.length + 1); const head = rest.split("/")[0]; seen.set(head, rest.includes("/")); }
      return [...seen].map(([name, isDirectory]) => ({ name, isDirectory })).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    }),
    listTree: (dir) => Effect.sync(() => {
      const base = dir.replace(/\/$/, "");
      const out = new Set<string>();
      for (const k of under(dir)) {
        const rest = k.slice(base.length + 1);
        const parts = rest.split("/");
        for (let i = 1; i < parts.length; i++) out.add(parts.slice(0, i).join("/"));
        out.add(rest);
      }
      return [...out].sort();
    }),
    // Folders are implied by the files under them, so making one writes nothing.
    makeDirectory: () => Effect.void,
    makeTempDirectory: (prefix) => Effect.sync(() => `/tmp/${prefix}${++inode}`),
    isDirectory: (path) => Effect.sync(() => under(path).length > 0),
    rename: (from, to) => Effect.suspend(() => {
      const moved = [...(map.has(from) ? [from] : []), ...under(from)];
      if (!moved.length) return Effect.fail(new IoError({ path: from, op: "rename", cause: "missing" }));
      for (const k of moved) {
        const at = to + k.slice(from.length);
        map.set(at, map.get(k)!); inodes.set(at, inodeOf(k)); mtimes.set(at, mtimes.get(k) ?? 0);
        map.delete(k); inodes.delete(k); mtimes.delete(k);
      }
      return Effect.void;
    }),
    remove: (path) => Effect.sync(() => { map.delete(path); mtimes.delete(path); inodes.delete(path); for (const k of under(path)) { map.delete(k); mtimes.delete(k); inodes.delete(k); } }),
    // Folders are implied by the files under them, so an empty folder is already gone.
    removeEmptyDir: (path) => Effect.sync(() => !map.has(path) && under(path).length === 0),
    link: (from, to) => Effect.suspend(() => {
      const t = map.get(from);
      if (t === undefined || map.has(to)) return Effect.fail(new IoError({ path: from, op: "link", cause: t === undefined ? "missing" : "exists" }));
      map.set(to, t); inodes.set(to, inodeOf(from)); mtimes.set(to, mtimes.get(from) ?? 0);
      return Effect.void;
    }),
  };
};

export const MemoryFs = (files: Record<string, string> = {}) => Layer.succeed(Files, memoryFs(files));

/** Read and parse a JSON file through Files. */
export const readJson = Effect.fnUntraced(function* (path: string): Effect.fn.Return<unknown, IoError | NotFound | ParseError, "kernel/Files"> {
  const fs = yield* Files;
  const text = yield* fs.readText(path);
  return yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: (cause) => new ParseError({ path, cause }) });
});

/** Write a value as JSON with a trailing newline, the way every Naive record is written. */
export const writeJson = Effect.fnUntraced(function* (path: string, value: unknown): Effect.fn.Return<void, IoError, "kernel/Files"> {
  const fs = yield* Files;
  yield* fs.writeText(path, `${JSON.stringify(value, null, 2)}\n`);
});
