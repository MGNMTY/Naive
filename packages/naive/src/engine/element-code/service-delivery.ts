// The hand-written code steps of service-delivery's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (service-delivery-test.ts tests them).
//
// Each reader is an Effect over VentureFs, so a test runs on a copy of a business held in memory. A test is written
// only when the whole of its `when` is decidable. A test that does not hold settles its step as not needed, so a
// rule that covers half a `when` would skip work a person or an agent must still do.

import { Effect } from "effect";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { addDays, localDate, now, zoneOf } from "../../platform/clock.ts";
import type { ServiceEngagement, ServiceOffer, Venture } from "../../records/types/records.d.ts";
import { readRuns } from "../due.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// ---- Readers the steps share (they were workflow-records.ts beside the workflows).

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
export const today = (dir: string): string => localDate(now(), zoneOf(dir));

/** The business's engagements. */
export const engagements = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<ServiceEngagement>(dir, "service-delivery/engagements")).map((e) => e.record);
});

/** The business's service offers. */
export const offers = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<ServiceOffer>(dir, "service-delivery/offers")).map((o) => o.record);
});

/** A deliverable the client has not taken yet: one that is neither delivered nor accepted, and was not rejected. */
export const open = (d: ServiceEngagement["deliverables"][number]): boolean => d.status === "planned" || d.status === "in-progress";

/** An engagement the venture is still working: neither closed nor cancelled. */
export const running = (e: ServiceEngagement): boolean => e.status === "proposed" || e.status === "active" || e.status === "paused";

/** When this workflow last finished a run, or null. The run being verified is left out, as it has not finished. */
export const lastFinished = Effect.fnUntraced(function* (ctx: StepContext) {
  const runs = (yield* readRuns(ctx.dir)).filter((r) => r.workflow === ctx.workflow && r.outcome === "done" && r.run !== ctx.run);
  return runs.length ? runs.map((r) => r.at).toSorted().at(-1) ?? null : null;
});

// ---- service-delivery/5-1-2-develop-service-delivery-strategies

/** Two or more engagements have closed since this workflow last finished, which is when the procedures were last reviewed. */
export const twoEngagementsClosed = Effect.fn("twoEngagementsClosed")(function* (ctx: StepContext) {
  const since = (yield* lastFinished(ctx))?.slice(0, 10) ?? null;
  const closed = (yield* engagements(ctx.dir)).filter((e) => e.status === "closed" && (since === null || (e.end != null && e.end > since)));
  const when = since ? `since this workflow last finished on ${since}` : "and this workflow has never finished, so every closed engagement counts";
  if (closed.length < 2) return { holds: false, why: `${closed.length} engagement${closed.length === 1 ? " has" : "s have"} closed ${when}, and the procedures are replayed against two` };
  return { holds: true, why: `${closed.length} engagements have closed ${when}: ${closed.map((e) => e.id).join(", ")}` };
});

// ---- service-delivery/5-3-4-assure-service-delivery-system-service

/** The venture is behind on a written promise: a deliverable of an engagement it is still working is past its due date. */
export const behindOnAPromise = Effect.fn("behindOnAPromise")(function* (ctx: StepContext) {
  const day = today(ctx.dir);
  const late = (yield* engagements(ctx.dir)).filter(running)
    .flatMap((e) => e.deliverables.filter((d) => open(d) && d.due != null && d.due < day).map((d) => `${e.id}/${d.id} was due ${d.due} and is ${d.status}`));
  if (!late.length) return { holds: false, why: `no deliverable of an engagement the venture is still working is past its due date on ${day}, so nothing promised in writing is behind` };
  return { holds: true, why: `${late.length} deliverable${late.length === 1 ? " is" : "s are"} past the date the engagement record promised: ${late.join("; ")}` };
});

// ---- service-delivery/intake

/** The business is in Beachhead or later, or it already sells a service: an offer is offered, or an engagement runs. */
export const sellsAService = Effect.fn("sellsAService")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "beachhead")) return { holds: true, why: `the business is in ${at}, Beachhead or later` };
  const offered = (yield* offers(ctx.dir)).filter((o) => o.status === "offered");
  const live = (yield* engagements(ctx.dir)).filter((e) => e.status === "active");
  if (!offered.length && !live.length) return { holds: false, why: `the business is in ${at} and sells no service yet: no offer is offered and no engagement is active` };
  return { holds: true, why: `the business is in ${at} and already sells a service: ${offered.length} offer${offered.length === 1 ? "" : "s"} offered and ${live.length} engagement${live.length === 1 ? "" : "s"} active` };
});

/** The business is in Beachhead or later, or a client engagement is running (active) or signed (it names the day it was signed). */
export const engagementRunningOrSigned = Effect.fn("engagementRunningOrSigned")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "beachhead")) return { holds: true, why: `the business is in ${at}, Beachhead or later` };
  const all = yield* engagements(ctx.dir);
  const found = all.filter((e) => running(e) && (e.status === "active" || e.sow_signed != null));
  if (!found.length) return { holds: false, why: `the business is in ${at} and holds no engagement that is running or signed, of ${all.length} in all` };
  return { holds: true, why: `the business is in ${at} and ${found.length} engagement${found.length === 1 ? " is" : "s are"} running or signed: ${found.map((e) => e.id).join(", ")}` };
});

/** The business is in Beachhead or later, or an engagement it is still working has a deliverable due inside two weeks. */
export const deliverableDueSoon = Effect.fn("deliverableDueSoon")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "beachhead")) return { holds: true, why: `the business is in ${at}, Beachhead or later` };
  // Two weeks from today, and every date already past, which needs the handoff more than a date still ahead does.
  const by = addDays(today(ctx.dir), 14);
  const due = (yield* engagements(ctx.dir)).filter(running).flatMap((e) => e.deliverables.filter((d) => open(d) && d.due != null && d.due <= by).map((d) => `${e.id}/${d.id} due ${d.due}`));
  if (!due.length) return { holds: false, why: `the business is in ${at} and no deliverable of an engagement it is still working is due on or before ${by}` };
  return { holds: true, why: `the business is in ${at} and ${due.length} deliverable${due.length === 1 ? " is" : "s are"} due on or before ${by}: ${due.join(", ")}` };
});

// ---- Every place an old workflow step used a body or a test, keyed by the element whose work it does.

export const CODE_STEPS: readonly CodeStep[] = [
  { element: "5.1.2.6", from: "service-delivery/5-1-2-develop-service-delivery-strategies", step: "review-procedures", kind: "test", run: twoEngagementsClosed },
  { element: "5.3.4", from: "service-delivery/5-3-4-assure-service-delivery-system-service", step: "tell-the-client", kind: "test", run: behindOnAPromise },
  { element: null, from: "service-delivery/intake", step: "ask-offers", kind: "test", run: sellsAService },
  { element: null, from: "service-delivery/intake", step: "ask-engagements", kind: "test", run: engagementRunningOrSigned },
  { element: null, from: "service-delivery/intake", step: "open-handoffs", kind: "test", run: deliverableDueSoon },
];
