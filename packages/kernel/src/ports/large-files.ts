// Large files, kept apart from the timeline: each is stored outside the host under the hash of its encrypted bytes, before
// the line that names it, and one that no line names is removed 30 days after it was last put. A put, a send and a removal
// can overlap, a call outside can arrive after it was given up, and the host can be put back to an earlier day, so the steps
// here are those of the TLA+ model file-removal: Put, Leave, Mark, Remove and Again. A send's part is in `timeline-shipping.ts`.

import { createHash } from "node:crypto";
import { Clock, Context, Data, Effect, Layer, Semaphore } from "effect";
import { Cipher, type KeyUnavailable } from "./cipher.ts";
import { OutsideFiles } from "./outside-files.ts";
import { Outside, within } from "./outside.ts";
import { SqlStore } from "./sql.ts";
import { letGo, noteFile } from "./timeline-sql.ts";
import { OverLimit, StoreFailed } from "./timeline.ts";

/** The file is not what its name says, so none of it is given: it is not there, its bytes were changed, or it was encrypted under another key. */
export class FileUnreadable extends Data.TaggedError("FileUnreadable")<{ readonly file: string; readonly why: "missing" | "damaged" | "another key" }> {}

export interface FileSettings {
  /** The most bytes one file may have. A host holds them and their encrypted copy at once, in 128 MB on Cloudflare. */
  readonly fileBytes: number;
  /** How long a file no line names is kept after it was last put. */
  readonly unusedMillis: number;
  /** How long storage outside has to answer one call. */
  readonly answerMillis: number;
}
export const FILES: FileSettings = { fileBytes: 32_000_000, unusedMillis: 30 * 24 * 60 * 60 * 1000, answerMillis: 60_000 };

export interface LargeFilesShape {
  /** Stores a file, encrypted under the key of whom it is about, and answers the name a line gives it. */
  readonly put: (key: string, bytes: Uint8Array) => Effect.Effect<string, OverLimit | KeyUnavailable | StoreFailed>;
  readonly get: (key: string, name: string) => Effect.Effect<Uint8Array, FileUnreadable | KeyUnavailable | StoreFailed>;
  /** Removes the files that have been unused too long, and answers their names. Asked for once a day. */
  readonly sweep: Effect.Effect<readonly string[], StoreFailed>;
}
export const LargeFiles = Context.Service<"kernel/LargeFiles", LargeFilesShape>("kernel/LargeFiles");

const NAME = /^[0-9a-f]{64}$/;
const nameOf = (sealed: Uint8Array): string => createHash("sha256").update(sealed).digest("hex");
/** Where storage outside says that a file is being removed, or was. Nothing removes this mark, so no name is used twice. */
export const markOf = (name: string): string => `removed/${name}`;

/** The large files of one host. A host has one of these: a put and a removal wait for each other in it. */
export const largeFiles = (settings: FileSettings = FILES) => Layer.effect(LargeFiles, Effect.gen(function* () {
  const store = yield* SqlStore, cipher = yield* Cipher, marks = yield* Outside, files = yield* OutsideFiles;
  const here = Effect.provideService(SqlStore, store), inTime = within(settings.answerMillis);
  const oneAtATime = Semaphore.makeUnsafe(1);

  /** Stores these bytes under their name, unless that name was removed or holds something else. */
  const stored = Effect.fnUntraced(function* (name: string, sealed: Uint8Array) {
    if ((yield* inTime("marks get", marks.get(markOf(name)))) !== null) return false;
    if (!(yield* inTime("files put", files.putIfAbsent(name, sealed)))) {
      const there = yield* inTime("files get", files.get(name));
      if (there === null) return yield* new StoreFailed({ op: "files put", cause: `${name} is taken and holds nothing` });
      if (nameOf(there) !== name) return false;
    }
    yield* noteFile(name, yield* Clock.currentTimeMillis);
    return true;
  }, oneAtATime.withPermit, here);

  /** Removes a file if no line names it and its days are over. Its note goes first, so no line can name it from then on; then
   *  it is marked outside, for a host put back to a day when it had the note; and only then is it removed. */
  const removed = Effect.fnUntraced(function* (name: string) {
    const now = yield* Clock.currentTimeMillis, note = yield* letGo(name, now - settings.unusedMillis);
    if (note === "stays") return false;
    if (note === "unknown" && (yield* inTime("marks get", marks.get(markOf(name)))) === null) {
      yield* noteFile(name, now);
      return false;
    }
    yield* inTime("marks put", marks.putIfAbsent(markOf(name), ""));
    yield* inTime("files remove", files.remove(name));
    return true;
  }, oneAtATime.withPermit, here);

  return {
    put: Effect.fnUntraced(function* (key, bytes) {
      if (bytes.length > settings.fileBytes) return yield* new OverLimit({ what: "file", bytes: bytes.length, limit: settings.fileBytes });
      for (let turn = 0; ; turn++) {
        const sealed = yield* cipher.seal(key, bytes, turn), name = nameOf(sealed);
        if (yield* stored(name, sealed)) return name;
      }
    }),
    get: Effect.fnUntraced(function* (key, name) {
      const sealed = NAME.test(name) ? yield* inTime("files get", files.get(name)) : null;
      if (sealed === null) return yield* new FileUnreadable({ file: name, why: "missing" });
      if (nameOf(sealed) !== name) return yield* new FileUnreadable({ file: name, why: "damaged" });
      return (yield* cipher.open(key, sealed)) ?? (yield* new FileUnreadable({ file: name, why: "another key" }));
    }),
    sweep: Effect.gen(function* () {
      const gone: string[] = [];
      for (let after: string | undefined = ""; after !== undefined;) {
        const page: readonly string[] = yield* inTime("files list", files.list(after));
        for (const name of page) if (NAME.test(name) && (yield* removed(name))) gone.push(name);
        after = page.at(-1);
      }
      return gone;
    }),
  };
}));
