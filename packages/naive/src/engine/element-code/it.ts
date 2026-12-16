// The hand-written code steps of IT's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (it-test.ts tests them).
//
// The helpers below are what a step's test reads the business with, and each test keeps three rules.
//
// A code body writes no record. A write goes through the router like any other step's, and no router entry is open
// to a body, so a step whose sentence records something keeps its agent and carries no body here.
//
// A step's test says the step is not needed only when its `when` is certainly false. Where no record can answer part
// of a `when`, the test holds and the step goes to its engine, because a test that guessed false would drop work
// nobody asked it to drop. A count read from the records is used only where the records can only overstate it: the
// business cannot pay for more outside systems than it has vendors, nor keep its records in more systems than it has
// connections, so "three or fewer" read that way is certainly three or fewer.
//
// Naive ships no threshold. Every number here is one its step's own sentence states, or one a record holds.

import { Effect } from "effect";
import type { IoError } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { loadPhases } from "../../phases/phases.ts";
import type { Connection, SpendRegister, SupportCase, Venture } from "../../records/types/records.d.ts";
import { readRuns } from "../due.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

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

/** One JSON record of the business by its logical path, or null when it is missing or unreadable. */
export const recordAt = Effect.fnUntraced(function* <T>(dir: string, path: string) {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, path);
  if (!(yield* fs.exists(at))) return null;
  const record = yield* readJson(at).pipe(Effect.orElseSucceed((): unknown => null));
  return record !== null && typeof record === "object" ? (record as T) : null;
});

/** Every connection the business holds, whatever its status. */
export const connectionsOf = (dir: string): Effect.Effect<Connection[], IoError, "naive/VentureFs"> =>
  Effect.map(recordsIn<Connection>(dir, "it/connections"), (all) => all.map((c) => c.record));

/** The connections a person has not revoked: declared, connected or failing. */
export const liveConnections = (dir: string): Effect.Effect<Connection[], IoError, "naive/VentureFs"> =>
  Effect.map(connectionsOf(dir), (all) => all.filter((c) => (c.status ?? "declared") !== "revoked"));

/** Every spend line the business has not cancelled. */
export const activeSpend = (dir: string): Effect.Effect<SpendRegister[], IoError, "naive/VentureFs"> =>
  Effect.map(recordsIn<SpendRegister>(dir, "finance/spend"), (all) => all.map((s) => s.record).filter((s) => s.status !== "cancelled"));

/** Every support case the business holds. */
export const casesOf = (dir: string): Effect.Effect<SupportCase[], IoError, "naive/VentureFs"> =>
  Effect.map(recordsIn<SupportCase>(dir, "support/cases"), (all) => all.map((c) => c.record));

/** When this workflow last finished a run before this one, or null. */
export const sinceLastRun = Effect.fnUntraced(function* (ctx: StepContext) {
  const runs = (yield* readRuns(ctx.dir)).filter((r) => r.workflow === ctx.workflow && r.outcome === "done" && r.run !== ctx.run);
  return runs.length ? runs.map((r) => r.at).toSorted().at(-1) ?? null : null;
});

/**
 * Whether the business stands at `phase` or later, and null when it cannot be read: the business names no phase, or
 * the phase modules cannot be listed. A caller reads null as unknown and never as no.
 */
export const atPhaseOrLater = Effect.fnUntraced(function* (dir: string, phase: string) {
  const venture = yield* recordAt<Venture>(dir, "venture.json");
  const order = (yield* loadPhases().pipe(Effect.orElseSucceed((): { id: string }[] => []))).map((p) => p.id);
  const standing = order.indexOf(venture?.phase ?? "");
  const asked = order.indexOf(phase);
  return standing < 0 || asked < 0 ? null : standing >= asked;
});

/**
 * Whether the business is past Validation, or pays for more than three outside systems. It cannot pay for more
 * outside systems than it has vendors on the spend register, so three or fewer vendors is certainly three or fewer
 * systems. A phase that cannot be read is unknown, so the step holds.
 */
export const pastValidationOrFourPaidSystems = Effect.fn("pastValidationOrFourPaidSystems")(function* (ctx: StepContext) {
  const past = yield* atPhaseOrLater(ctx.dir, "beachhead");
  if (past === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (past) return { holds: true, why: "The business is past Validation." };
  const vendors = [...new Set((yield* activeSpend(ctx.dir)).map((s) => s.vendor))].toSorted();
  return vendors.length > 3
    ? { holds: true, why: `The business pays ${vendors.length} vendors: ${vendors.join(", ")}.` }
    : { holds: false, why: `The business is in Validation or earlier and pays ${vendors.length} vendor${vendors.length === 1 ? "" : "s"}, so it pays for no more than three outside systems.` };
});

/**
 * Whether the business is past Validation, or more than three outside systems hold its records. No more systems can
 * hold its records than it has connections a person has not revoked, so three or fewer of those is certainly three
 * or fewer systems. A phase that cannot be read is unknown, so the step holds.
 */
export const pastValidationOrFourSystems = Effect.fn("pastValidationOrFourSystems")(function* (ctx: StepContext) {
  const past = yield* atPhaseOrLater(ctx.dir, "beachhead");
  if (past === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (past) return { holds: true, why: "The business is past Validation." };
  const live = yield* liveConnections(ctx.dir);
  return live.length > 3
    ? { holds: true, why: `${live.length} connections are not revoked: ${live.map((c) => c.id).toSorted().join(", ")}.` }
    : { holds: false, why: `The business is in Validation or earlier and holds ${live.length} connection${live.length === 1 ? "" : "s"} a person has not revoked, so no more than three outside systems hold its records.` };
});

/**
 * Whether this process has run before, or a connection was added or removed since the last run. A run that finished
 * settles the first half on its own. With no run before there is no last run to measure the second half against, so
 * it says no only when the business records no connection either, when neither half can be true.
 */
export const ranBeforeOrAnyConnection = Effect.fn("ranBeforeOrAnyConnection")(function* (ctx: StepContext) {
  const since = yield* sinceLastRun(ctx);
  if (since) return { holds: true, why: `This process last finished a run on ${since.slice(0, 10)}, so it has run before.` };
  const connections = yield* connectionsOf(ctx.dir);
  return connections.length
    ? { holds: true, why: `This process has not finished a run before, and the business records ${connections.length} connection${connections.length === 1 ? "" : "s"}, so what it holds is unknown.` }
    : { holds: false, why: "This process has not finished a run before and the business records no connection, so there is no architecture to maintain." };
});

/**
 * Whether at least one case has taken longer than its rating allows since the last run. What a rating allows is in
 * no record, so this reads only the half that is: a case the business took in or settled since the last run. With
 * none, no case can have taken too long; with one, how long it was allowed is for the step's engine to say.
 */
export const anyCaseSinceLastRun = Effect.fn("anyCaseSinceLastRun")(function* (ctx: StepContext) {
  const since = yield* sinceLastRun(ctx);
  const all = yield* casesOf(ctx.dir);
  const touched = since ? all.filter((c) => c.opened > since || (c.resolved ?? "") > since) : all;
  if (!touched.length) {
    return { holds: false, why: since ? `No case was opened or resolved since the last finished run on ${since.slice(0, 10)}, so none can have taken too long.` : "The business records no case, so none can have taken too long." };
  }
  return { holds: true, why: `${touched.length} case${touched.length === 1 ? " was" : "s were"} opened or resolved ${since ? `since the last finished run on ${since.slice(0, 10)}` : "and this process has not finished a run before"}; what each one's rating allows is in no record, so read them.` };
});

/** Whether the business pays an outside provider or depends on one, which is a spend line or a connection. */
export const paysOrDependsOnAProvider = Effect.fn("paysOrDependsOnAProvider")(function* (ctx: StepContext) {
  const spend = yield* activeSpend(ctx.dir);
  const live = yield* liveConnections(ctx.dir);
  if (!spend.length && !live.length) return { holds: false, why: "The business records no spend line it has not cancelled and no connection, so it pays no outside provider and depends on none." };
  return { holds: true, why: `${spend.length} spend line${spend.length === 1 ? "" : "s"} and ${live.length} connection${live.length === 1 ? "" : "s"}; which of them is support is in no record, so read them.` };
});

/**
 * Whether a request reports an outage, a loss of data or a system that cannot be reached. A connection the business
 * records as failing is a system that cannot be reached. What a case reports is its own words, which no rule reads,
 * so it says no only when no connection is failing and the business records no case at all.
 */
export const anyFailingSystemOrCase = Effect.fn("anyFailingSystemOrCase")(function* (ctx: StepContext) {
  const failing = (yield* connectionsOf(ctx.dir)).filter((c) => c.status === "failing");
  if (failing.length) return { holds: true, why: `${failing.length} connection${failing.length === 1 ? " is" : "s are"} failing: ${failing.map((c) => c.id).toSorted().join(", ")}.` };
  const cases = yield* casesOf(ctx.dir);
  return cases.length
    ? { holds: true, why: `No connection is failing, and the business records ${cases.length} case${cases.length === 1 ? "" : "s"}; what each one reports is its own words, so read them.` }
    : { holds: false, why: "No connection is failing and the business records no case, so nothing reports an outage, a loss of data or a system that cannot be reached." };
});

/**
 * Whether the business is in Validation or later, or already uses an outside system that holds records or acts for
 * it, which is a connection record. A phase that cannot be read is unknown, so the step holds.
 */
export const validationOrAnyConnection = Effect.fn("validationOrAnyConnection")(function* (ctx: StepContext) {
  const validation = yield* atPhaseOrLater(ctx.dir, "validation");
  if (validation === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (validation) return { holds: true, why: "The business is in Validation or later." };
  const connections = yield* connectionsOf(ctx.dir);
  return connections.length
    ? { holds: true, why: `The business already records ${connections.length} connection${connections.length === 1 ? "" : "s"}: ${connections.map((c) => c.id).toSorted().join(", ")}.` }
    : { holds: false, why: "The business is before Validation and records no connection, so it uses no outside system Naive knows of." };
});


/** Each place one of IT's old workflow steps used a body or a test, keyed by the element it served. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "8.1.2.3", from: "it/8-1-2-identify-it-customer-transformation-needs", step: "develop-it-visioning", kind: "test", run: pastValidationOrFourPaidSystems },
  { element: "8.2.1.3", from: "it/8-2-1-define-business-technology-and-governance-strategy", step: "define-and-communicate-digital-transformation-strategy", kind: "test", run: pastValidationOrFourSystems },
  { element: "8.4.2.5", from: "it/8-4-2-define-and-maintain-business-information", step: "maintain-architecture", kind: "test", run: ranBeforeOrAnyConnection },
  { element: "8.7.5.4", from: "it/8-7-5-define-service-support-planning", step: "support-learning", kind: "test", run: anyCaseSinceLastRun },
  { element: "8.7.5.8", from: "it/8-7-5-define-service-support-planning", step: "external-providers", kind: "test", run: paysOrDependsOnAProvider },
  { element: "8.7.8.6", from: "it/8-7-8-operate-it-user-support", step: "continuity-action", kind: "test", run: anyFailingSystemOrCase },
  { element: null, from: "it/intake", step: "ask-systems", kind: "test", run: validationOrAnyConnection },
  { element: null, from: "it/intake", step: "ask-access", kind: "test", run: validationOrAnyConnection },
  { element: null, from: "it/intake", step: "tighten", kind: "test", run: validationOrAnyConnection },
];
