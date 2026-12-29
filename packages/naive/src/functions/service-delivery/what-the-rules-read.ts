import { Effect } from "effect";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { localDate, now, validZone, zoneOf } from "../../platform/clock.ts";
import type { ServiceEngagement, Venture } from "../../records/types/records.d.ts";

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

/** The lifecycle order of the `phase` enum in venture.schema.json. service-delivery-test.ts holds it to that schema. */
export const PHASES: readonly Venture["phase"][] = Object.freeze(["discovery", "validation", "beachhead", "scale", "platform"]);

/** Whether `phase` is `at` or later. Pure. */
export const reached = (phase: Venture["phase"], at: Venture["phase"]): boolean => PHASES.indexOf(phase) >= PHASES.indexOf(at);

/** The business's phase, or null when it keeps no venture record or that record names no phase Naive knows. */
export const phaseOf = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readJson(ventureFile(dir, "venture.json")).pipe(Effect.orElseSucceed((): unknown => null));
  const phase = v !== null && typeof v === "object" && "phase" in v ? v.phase : null;
  return typeof phase === "string" && (PHASES as readonly string[]).includes(phase) ? (phase as Venture["phase"]) : null;
});

/** How a phase reads in a sentence when the venture record names none. */
export const PHASE_UNKNOWN = "no phase (the venture record names none)";

/** Today as a local date in the business's own zone, the way a person reads a date (packages/naive/src/platform/clock.ts). */
export const today = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readJson(ventureFile(dir, "venture.json")).pipe(Effect.orElseSucceed((): unknown => null));
  const zone = v !== null && typeof v === "object" && "timeZone" in v ? v.timeZone : null;
  return localDate(now(), validZone(zone) ? zone : zoneOf(dir));
});

/** The business's engagements. */
export const engagements = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<ServiceEngagement>(dir, "service-delivery/engagements")).map((e) => e.record);
});

/** A deliverable the client has not taken yet: one that is neither delivered nor accepted, and was not rejected. */
export const open = (d: ServiceEngagement["deliverables"][number]): boolean => d.status === "planned" || d.status === "in-progress";

/** An engagement the venture is still working: neither closed nor cancelled. */
export const running = (e: ServiceEngagement): boolean => e.status === "proposed" || e.status === "active" || e.status === "paused";
