// A program Daedalus runs that npm does not carry: one file at one address, held to one sha256 (D11 gate 4, EE-729).
// It is kept in the cache (`$XDG_CACHE_HOME/naive`, or `~/.cache/naive`), where the first run downloads it with curl. Its
// checksum is checked on every run. A file with another checksum is removed and is a CannotRun, never a verdict.
import { homedir } from "node:os";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { Effect } from "effect";
import { CannotRun, type IoError, type NotFound } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";

export interface Pinned {
  /** What the program is called in a message. */
  readonly name: string;
  readonly version: string;
  readonly url: string;
  readonly sha256: string;
  /** The file's name in the cache. It holds the version, so two versions never share a file. */
  readonly keptAs: string;
}

const cannot = (message: string) => (e: IoError | NotFound) => new CannotRun({ message: `${message}: ${e.message}`, cause: e });

/** The folder the pinned programs are kept in. */
export const cacheFolder = (env: Readonly<Record<string, string | undefined>> = process.env): string =>
  join(env["XDG_CACHE_HOME"] ?? join(homedir(), ".cache"), "naive");

/** Where one download writes the file: a name of its own, because two runs may start at once, beside the file, so the rename stays on one disk. Pure. */
export const partFor = (file: string, by: number | string): string => `${file}.${by}.part`;

/** The pinned file's path, downloaded on first use and checked every time. `given` is a copy the caller was told to use instead of the cache's. */
export const pinnedFile = Effect.fn("daedalus.pinnedFile")(function* (pin: Pinned, given?: string) {
  const fs = yield* Files;
  const cache = cacheFolder();
  const file = given ?? join(cache, pin.keptAs);
  if (given === undefined && !(yield* fs.exists(file))) {
    yield* fs.makeDirectory(cache).pipe(Effect.mapError(cannot(`${pin.name}: cannot make the cache`)));
    const part = partFor(file, randomUUID());
    const r = yield* runProcess({ feature: pin.name, command: "curl", args: ["-fsSL", "--retry", "3", "-o", part, pin.url] });
    if (r.status !== 0) return yield* new CannotRun({ message: `${pin.name}: cannot download ${pin.url}: ${r.stderr.trim()}` });
    yield* fs.rename(part, file).pipe(Effect.mapError(cannot(`${pin.name}: cannot keep the downloaded file`)));
  }
  const sum = createHash("sha256").update(yield* fs.readBytes(file).pipe(Effect.mapError(cannot(`${pin.name}: cannot read ${file}`)))).digest("hex");
  if (sum !== pin.sha256) {
    if (given === undefined) yield* Effect.ignore(fs.remove(file));
    return yield* new CannotRun({ message: `${pin.name}: ${file} has sha256 ${sum}, not the pinned ${pin.name} ${pin.version} (${pin.sha256})` });
  }
  return file;
});
