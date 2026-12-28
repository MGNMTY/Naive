// The file system as an Effect service (EE-125). Naive code that reads or writes files asks for
// Files instead of importing node:fs, so a test can provide an in-memory one (MemoryFs) and a
// host can provide its own. NodeFs is the default, backed by node:fs.
import { Effect, Layer, Predicate } from "effect";
import { appendFileSync, closeSync, existsSync, linkSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { IoError, NotFound } from "./errors.ts";
import { Files, type FilesShape, memoryFs, MemoryFs, readJson, writeJson } from "../../../../effect-base/src/fs.ts";
// Files is the kernel's name for the port (EE-511). VentureFs is the same service, for the importers written before it.
export { Files, Files as VentureFs, type FilesShape, type FilesShape as VentureFsShape, memoryFs, MemoryFs, readJson, writeJson };

const io = (path: string, op: string) => (cause: unknown) => new IoError({ path, op, cause });

/** Makes a folder and every folder above it. The one place this module makes one. */
const ensureDir = (path: string): void => { mkdirSync(path, { recursive: true }); };

/** The direct children of a folder with whether each is a folder, sorted by name. The one place this module reads one. */
const entriesOf = (dir: string): { name: string; isDirectory: boolean }[] => (existsSync(dir)
  ? readdirSync(dir, { withFileTypes: true }).map((e) => ({ name: e.name, isDirectory: e.isDirectory() })).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  : []);

/** Every path under a folder, each relative to it, folders included, sorted. */
const treeOf = (dir: string): string[] => entriesOf(dir)
  .flatMap((e) => (e.isDirectory ? [e.name, ...treeOf(join(dir, e.name)).map((p) => join(e.name, p))] : [e.name]))
  .sort();

export const nodeFs: FilesShape = {
  exists: (path) => Effect.sync(() => existsSync(path)),
  readText: (path) => Effect.suspend((): Effect.Effect<string, IoError | NotFound> => (existsSync(path)
    ? Effect.try({ try: () => readFileSync(path, "utf8"), catch: io(path, "read") })
    : Effect.fail(new NotFound({ what: "file", path })))),
  writeText: (path, text) => Effect.try({ try: () => { ensureDir(dirname(path)); writeFileSync(path, text); }, catch: io(path, "write") }),
  writePrivate: (path, text) => Effect.tryPromise({
    try: () => mkdir(dirname(path), { recursive: true, mode: 0o700 }).then(() => writeFile(path, text, { mode: 0o600 })).then(() => chmod(path, 0o600)),
    catch: io(path, "write"),
  }),
  readBytes: (path) => Effect.suspend((): Effect.Effect<Buffer, IoError | NotFound> => (existsSync(path)
    ? Effect.try({ try: () => readFileSync(path), catch: io(path, "read") })
    : Effect.fail(new NotFound({ what: "file", path })))),
  append: (path, text) => Effect.try({ try: () => { ensureDir(dirname(path)); appendFileSync(path, text); }, catch: io(path, "append") }),
  createExclusive: (path) => Effect.try({
    try: () => { ensureDir(dirname(path)); try { closeSync(openSync(path, "wx")); return true; } catch (e) { if (Predicate.hasProperty(e, "code") && e.code === "EEXIST") return false; throw e; } },
    catch: io(path, "create"),
  }),
  stat: (path) => Effect.sync(() => { try { const s = statSync(path); return { ino: s.ino, mtimeMs: s.mtimeMs, isDirectory: s.isDirectory() }; } catch { return null; } }),
  list: (dir) => Effect.try({ try: () => (existsSync(dir) ? readdirSync(dir).sort() : []), catch: io(dir, "list") }),
  listEntries: (dir) => Effect.try({ try: () => entriesOf(dir), catch: io(dir, "list") }),
  listTree: (dir) => Effect.try({ try: () => treeOf(dir), catch: io(dir, "list") }),
  makeDirectory: (path) => Effect.try({ try: () => ensureDir(path), catch: io(path, "create") }),
  makeTempDirectory: (prefix) => Effect.try({ try: () => mkdtempSync(join(tmpdir(), prefix)), catch: io(prefix, "create") }),
  isDirectory: (path) => Effect.sync(() => existsSync(path) && statSync(path).isDirectory()),
  rename: (from, to) => Effect.try({ try: () => { ensureDir(dirname(to)); renameSync(from, to); }, catch: io(from, "rename") }),
  remove: (path) => Effect.try({ try: () => rmSync(path, { recursive: true, force: true }), catch: io(path, "remove") }),
  removeEmptyDir: (path) => Effect.sync(() => { try { rmdirSync(path); return true; } catch { return false; } }),
  link: (from, to) => Effect.try({ try: () => linkSync(from, to), catch: io(from, "link") }),
};

export const NodeFs = Layer.succeed(Files, nodeFs);

/**
 * Puts a file in place in one step: `write` fills a temporary file beside it, which is then renamed over it, so another
 * process reads the old bytes or the new ones and never an empty or half written file. A step that fails leaves the file as it was.
 */
export const replaceFile = Effect.fnUntraced(function* <E, R>(file: string, write: (tmp: string) => Effect.Effect<void, E, R>): Effect.fn.Return<void, E | IoError, R | "kernel/Files"> {
  const fs = yield* Files, tmp = `${file}.tmp-${process.pid}`;
  yield* Effect.andThen(write(tmp), fs.rename(tmp, file)).pipe(Effect.tapError(() => Effect.ignore(fs.remove(tmp))));
});

/** An in-memory file system for tests: paths are keys, folders are implied by prefixes. */
