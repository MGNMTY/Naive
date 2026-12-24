// Projections in a folder, one folder each.

import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { Effect, Layer } from "effect";
import { Files } from "../ports/fs.ts";
import { StoreFailed } from "../ports/timeline.ts";
import { Projector } from "./projection.ts";

/** Whether a path stays inside its projection. What a node says may be in one, so none is trusted. */
const inside = (path: string): boolean => path.split("/").every((part) => /^[^\\\0]+$/.test(part) && !part.startsWith("."));

const DRAFT = ".draft-";

export const filesProjector = (dir: string) => Layer.effect(Projector, Effect.gen(function* () {
  const fs = yield* Files, failed = (op: string) => (cause: unknown) => new StoreFailed({ op, cause });
  return {
    // It gives no `mark`, because the files are read either way.
    kept: Effect.fnUntraced(function* (name) {
      const root = join(dir, name), kept = new Map<string, string>();
      for (const path of yield* fs.listTree(root).pipe(Effect.mapError(failed("list")))) {
        // What the computer itself puts in a folder, such as .DS_Store, is nobody's projection.
        if (!inside(path)) continue;
        if (yield* fs.isDirectory(join(root, path))) continue;
        const text = yield* fs.readText(join(root, path)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed("read")));
        if (text !== null) kept.set(path, text);
      }
      return kept;
    }),
    put: Effect.fnUntraced(function* (name, path, text) {
      if (!inside(path)) return yield* new StoreFailed({ op: "put", cause: `${JSON.stringify(path)} is not a path inside ${name}` });
      const target = join(dir, name, path);
      if (text === null) return yield* fs.remove(target).pipe(Effect.mapError(failed("remove")));
      // Beside the projections and under another name first, so a reader sees a whole file or the one before.
      const draft = join(dir, `${DRAFT}${randomUUID()}`);
      yield* fs.writeText(draft, text).pipe(Effect.andThen(fs.makeDirectory(dirname(target))), Effect.andThen(fs.rename(draft, target)), Effect.mapError(failed("put")), Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)));
    }),
    sweep: fs.list(dir).pipe(Effect.flatMap((all) => Effect.forEach(all.filter((n) => n.startsWith(DRAFT)), (n) => fs.remove(join(dir, n)), { discard: true })), Effect.mapError(failed("sweep"))),
  };
}));
