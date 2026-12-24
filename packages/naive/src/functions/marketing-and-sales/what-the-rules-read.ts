import { Effect } from "effect";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { localDate, now, zoneOf } from "../../platform/clock.ts";
import type { DataMaster, Opportunity } from "../../records/types/records.d.ts";

/** Every JSON record in one logical folder of the business, each with its file name. Unreadable files are left out. */
export const recordsIn = Effect.fnUntraced(function* <T>(dir: string, folder: string, suffix = ".json") {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, folder);
  if (!(yield* fs.exists(at))) return [] as { name: string; record: T }[];
  const out: { name: string; record: T }[] = [];
  for (const name of (yield* fs.list(at)).toSorted()) {
    if (!name.endsWith(suffix)) continue;
    const record = yield* readJson(`${at}/${name}`).pipe(Effect.orElseSucceed((): unknown => null));
    if (record !== null && typeof record === "object") out.push({ name, record: record as T });
  }
  return out;
});

/** Today as a local date in the business's own zone, the way a person reads a date (packages/naive/src/platform/clock.ts). */
export const today = (dir: string): string => localDate(now(), zoneOf(dir));

/** The business's sales opportunities. */
export const opportunities = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<Opportunity>(dir, "sales/opportunities")).map((o) => o.record);
});

/** The business's customers. The customer master record declares id, name, summary and party and nothing else. */
export const customers = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<DataMaster>(dir, "customers")).map((c) => c.record);
});

/** An opportunity nobody has closed yet: still somewhere between a lead and a negotiation. */
export const open = (o: Opportunity): boolean => o.pipeline_stage !== "won" && o.pipeline_stage !== "lost";

/** An opportunity that was won or lost. */
export const closed = (o: Opportunity): boolean => !open(o);
