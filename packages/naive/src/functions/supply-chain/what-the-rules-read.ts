import { Effect } from "effect";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";

/** Every JSON record in one logical folder of the business, each with its file name. Unreadable files are left out. */
export const recordsIn = Effect.fnUntraced(function* <T>(dir: string, folder: string) {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, folder);
  if (!(yield* fs.exists(at))) return [] as { name: string; record: T }[];
  const out: { name: string; record: T }[] = [];
  for (const name of (yield* fs.list(at)).toSorted()) {
    if (!name.endsWith(".json")) continue;
    const record = yield* readJson(`${at}/${name}`).pipe(Effect.orElseSucceed((): unknown => null));
    if (record !== null && typeof record === "object") out.push({ name, record: record as T });
  }
  return out;
});
