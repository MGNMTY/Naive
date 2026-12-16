// The hand-written code steps of customer-service's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (customer-service-test.ts tests them).
//
// The rules first: the helpers a code body or a step's test reads the business with, and the three rules every one
// of them keeps.
//
// A code body writes no record. A write goes through the router like any other step's, and no router entry is open
// to a body, so a step whose sentence records something keeps its agent and carries no body here.
//
// A step's test says the step is not needed only when its `when` is certainly false. Where no record can answer part
// of a `when`, the test holds and the step goes to its engine, because a test that guessed false would drop work
// nobody asked it to drop.
//
// Naive ships no threshold. Every number here is one its step's own sentence states, or one a record holds.

import { Effect } from "effect";
import type { IoError } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { now } from "../../platform/clock.ts";
import { loadPhases } from "../../phases/phases.ts";
import type { Connection, DecisionRecord, SpendRegister, SupportCase, SupportPolicy, Venture } from "../../records/types/records.d.ts";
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

/** Every support case the business holds. */
export const casesOf = (dir: string): Effect.Effect<SupportCase[], IoError, "naive/VentureFs"> =>
  Effect.map(recordsIn<SupportCase>(dir, "support/cases"), (all) => all.map((c) => c.record));

/** The support policy, or null when the business has written none. */
export const policyOf = (dir: string): Effect.Effect<SupportPolicy | null, never, "naive/VentureFs"> =>
  recordAt<SupportPolicy>(dir, "support/policy.json");

/** Every spend line the business holds. */
export const spendOf = (dir: string): Effect.Effect<SpendRegister[], IoError, "naive/VentureFs"> =>
  Effect.map(recordsIn<SpendRegister>(dir, "finance/spend"), (all) => all.map((s) => s.record));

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

/** The hours from one instant to another, or null when either is missing or is not a time. Pure. */
export const hoursBetween = (from?: string | null, to?: string | null): number | null => {
  if (!from || !to) return null;
  const a = Date.parse(from);
  const b = Date.parse(to);
  return Number.isNaN(a) || Number.isNaN(b) ? null : (b - a) / 3_600_000;
};

/** The policy target that covers a channel: the one naming it, else the one naming no channel. Pure. */
export const targetFor = (policy: SupportPolicy | null, channel: string): SupportPolicy["targets"][number] | null =>
  (policy?.targets ?? []).find((t) => t.channel === channel) ?? (policy?.targets ?? []).find((t) => !t.channel) ?? null;

/** `key` to how many of `all` it holds, in descending count then key order. Pure. */
export const tally = <T>(all: readonly T[], key: (_item: T) => string): [string, number][] => {
  const n = new Map<string, number>();
  for (const item of all) n.set(key(item), (n.get(key(item)) ?? 0) + 1);
  return [...n].toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/** A tally as a sentence, such as "billing 3, app-access 1". Pure. */
export const counted = (rows: readonly [string, number][]): string => rows.map(([k, v]) => `${k} ${v}`).join(", ");

// From the workflow customer-service/6-1-3-define-and-manage-customer-service-channel.
// What moved from prose into code: counting the cases each channel brought, how many of them were answered inside
// the policy's own first response target, and which contact reasons arrived through one channel alone, is
// arithmetic over the cases and the policy. The period is the time since this workflow last finished a run,
// because it is triggered by request and no record names a period of its own. Naive ships no share for "almost
// only", so the rule the body states is one channel alone.
//
// The other steps keep their engines: which channels stay open is the founder's, and the answer is written into
// the support policy, which a body never writes.

/** What each channel brought in the period, how much of it was answered inside the policy's target, and the reasons that came through one channel alone. */
export const costEachChannel = Effect.fn("costEachChannel")(function* (ctx: StepContext) {
  const since = yield* sinceLastRun(ctx);
  const period = since ? `since the last finished run on ${since.slice(0, 10)}` : "over every case the business holds, because this workflow has not finished a run before";
  const cases = (yield* casesOf(ctx.dir)).filter((c) => !since || c.opened > since);
  if (!cases.length) return { ok: true, why: `no case was opened ${period}, so there is nothing to count` };
  const policy = yield* policyOf(ctx.dir);
  const lines = [...new Set(cases.map((c) => c.channel))].toSorted().map((channel) => {
    const own = cases.filter((c) => c.channel === channel);
    const answered = own.filter((c) => c.first_response);
    const target = targetFor(policy, channel)?.first_response_hours ?? null;
    const inside = target === null
      ? "and the policy sets it no first response target, so no share is counted"
      : `${answered.filter((c) => (hoursBetween(c.opened, c.first_response) ?? Number.POSITIVE_INFINITY) <= target).length} of the ${answered.length} it answered inside its ${target}-hour first response target`;
    const silent = own.length - answered.length;
    return `${channel} brought ${own.length}, ${inside}${silent ? `, ${silent} with no first reply` : ""}`;
  });
  const where = new Map<string, Set<string>>();
  for (const c of cases) where.set(c.reason ?? "no reason recorded", (where.get(c.reason ?? "no reason recorded") ?? new Set()).add(c.channel));
  const alone = [...where].filter(([, channels]) => channels.size === 1).map(([reason, channels]) => `${reason} only through ${[...channels][0]}`).toSorted();
  return {
    ok: true,
    why: `${cases.length} cases ${period}, by reason ${counted(tally(cases, (c) => c.reason ?? "no reason recorded"))}; ${lines.join("; ")}; `
      + (alone.length ? `reasons that arrived through one channel alone: ${alone.join(", ")}` : "no reason arrived through one channel alone")
      + " (Naive ships no share for \"almost only\", so the rule is one channel alone)",
  };
});

// From the workflow customer-service/6-1-6-identify-and-define-customer-service-strategy.
// What moved from prose into code: whether the venture has a tool connected is the connection records' own status,
// so the step to consider carries a test. It says not needed only when no connection is connected, because the
// connection record does not say which tool is a helpdesk, an inbox or a chat.
//
// The other steps keep their engines: naming what support owes each function and drafting the integration rules
// are judgment, and the rules are written into the support policy, which a body never writes.

/** Whether any outside tool is connected, so one of them may be the helpdesk, inbox or chat that carries cases. */
export const anyToolConnected = Effect.fn("anyToolConnected")(function* (ctx: StepContext) {
  const all = (yield* recordsIn<Connection>(ctx.dir, "it/connections")).map((c) => c.record);
  const connected = all.filter((c) => (c.status ?? "declared") === "connected");
  if (!connected.length) {
    return { holds: false, why: all.length ? `none of the ${all.length} connection records is connected, so no helpdesk, inbox or chat tool is` : "the business records no connection, so no helpdesk, inbox or chat tool is connected" };
  }
  return { holds: true, why: `${connected.length} connected tool${connected.length === 1 ? "" : "s"} (${connected.map((c) => c.id).toSorted().join(", ")}); the connection record does not say which is a helpdesk, an inbox or a chat, so read them` };
});

// From the workflow customer-service/6-2-3-manage-customer-complaints.
// What moved from prose into code: counting the complaints by their recorded cause, the days each took from
// complaint to redress, and naming every cause behind more than one complaint, is arithmetic over the cases. How
// many customers accepted the redress has no source, because the support case holds no field for it, so the body
// says so rather than count something else.
//
// The other steps keep their engines: writing a complaint, routing it, costing the redress and replying each end
// in a record, and a body writes none.

/** The complaints by cause, the days each took to redress, and every cause behind more than one of them. */
export const analyzeComplaints = Effect.fn("analyzeComplaints")(function* (ctx: StepContext) {
  const complaints = (yield* casesOf(ctx.dir)).filter((c) => c.kind === "complaint");
  if (!complaints.length) return { ok: true, why: "the business records no case of kind complaint, so there is nothing to count" };
  const causes = tally(complaints, (c) => c.root_cause ?? "cause not recorded");
  const days = complaints.map((c) => ({ id: c.id, days: hoursBetween(c.opened, c.resolved) })).filter((d): d is { id: string; days: number } => d.days !== null);
  const unresolved = complaints.length - days.length;
  const again = causes.filter(([cause, n]) => n > 1 && cause !== "cause not recorded").map(([cause, n]) => `${cause} (${n})`);
  return {
    ok: true,
    why: `${complaints.length} complaints, by cause ${counted(causes)}; days from complaint to redress `
      + (days.length ? days.map((d) => `${d.id} ${(d.days / 24).toFixed(1)}`).join(", ") : "none, no complaint is resolved yet")
      + `${unresolved ? `, ${unresolved} not resolved yet` : ""}; `
      + (again.length ? `causes behind more than one complaint: ${again.join(", ")}` : "no cause produced more than one complaint")
      + "; how many customers accepted the redress has no source, because the support case records no acceptance",
  };
});

// From the workflow customer-service/6-2-4-process-returns.
// What moved from prose into code: whether the founder has authorized a return or a refund is read from the
// records that hold an authorization, a case carrying a refund (whose `decision` names the spend-money decision a
// person made) and a decided decision of the business. The test says not needed only when the business holds
// neither, because nothing else records an authorization.
//
// Whether a customer has asked for a return has no source: no case field records the asking, so
// `authorize-return` keeps its person and carries no test.

/** Whether a person has authorized a return or a refund: a case carries one, or a decision of the business is decided. */
export const refundAuthorized = Effect.fn("refundAuthorized")(function* (ctx: StepContext) {
  const refunded = (yield* casesOf(ctx.dir)).filter((c) => c.refund);
  if (refunded.length) return { holds: true, why: `${refunded.length} case${refunded.length === 1 ? "" : "s"} already record a refund a person approved: ${refunded.map((c) => c.id).join(", ")}` };
  const decided = (yield* recordsIn<DecisionRecord>(ctx.dir, "decisions", ".decision.json")).map((d) => d.record).filter((d) => d.status === "decided" && d.decided_by);
  if (!decided.length) return { holds: false, why: "no case records a refund and the business has decided no decision, so nobody has authorized a return or a refund" };
  return { holds: true, why: `no case records a refund yet, and the business holds ${decided.length} decided decision${decided.length === 1 ? "" : "s"} (${decided.map((d) => d.id).join(", ")}); read whether one of them authorizes a return` };
});

// From the workflow customer-service/6-3-2-process-warranty-claims.
// What moved from prose into code: whether the venture records its spending is the spend register itself, so
// `reconcile-disposition` carries a test.
//
// The code steps keep their agents. `validate-claim` and `close-claim` each record their answer on the case, and a
// body writes no record: a write goes through the router like any other step's, and no router entry is open to a
// body.

/** Whether the business records its spending, which is whether the spend register holds a line. */
export const recordsItsSpending = Effect.fn("recordsItsSpending")(function* (ctx: StepContext) {
  const spend = yield* spendOf(ctx.dir);
  return spend.length
    ? { holds: true, why: `the spend register holds ${spend.length} line${spend.length === 1 ? "" : "s"}, so the venture records its spending` }
    : { holds: false, why: "the spend register holds no line, so the venture does not record its spending and there is nothing to reconcile against" };
});

// From the workflow customer-service/6-5-3-measure-customer-satisfaction-with-products-and.
// One step to consider carries a test: whether the venture answers customers on more than one channel is read from
// the support policy and the cases. Every other step goes to its engine as it did before, because its sentence
// asks for judgment or names something no record holds.

/**
 * Whether the venture answers customers on more than one channel: the policy names more than one, or cases have
 * come in on more than one. It says no only when both sources are read and neither shows a second channel.
 */
export const moreThanOneChannel = Effect.fn("moreThanOneChannel")(function* (ctx: StepContext) {
  const policy = yield* policyOf(ctx.dir);
  const named = new Set((policy?.channels ?? []).map((c) => c.channel));
  const used = new Set((yield* casesOf(ctx.dir)).map((c) => c.channel).filter((c) => c !== undefined));
  const all = new Set([...named, ...used]);
  if (all.size > 1) return { holds: true, why: `Customers are answered on ${[...all].toSorted().join(", ")}.` };
  if (all.size === 1) return { holds: false, why: `Every channel named or used is ${[...all][0]}, so no case crossed channels.` };
  return { holds: true, why: "No support policy and no case name a channel, so whether cases cross channels is unknown." };
});

// From the workflow customer-service/intake.
// Two steps to consider carry a test, each reading the phase and the cases. The third, ask-refunds, carries none:
// its second half, whether the venture already takes payment, is in no record this workflow reads, so a test could
// never safely say the step is not needed.

const OPEN = new Set(["new", "open", "waiting-on-customer"]);

/**
 * Whether the business is in Beachhead or later, or a customer has asked for help. A phase that cannot be read is
 * unknown, so the step holds.
 */
export const beachheadOrAnyCase = Effect.fn("beachheadOrAnyCase")(function* (ctx: StepContext) {
  const beachhead = yield* atPhaseOrLater(ctx.dir, "beachhead");
  if (beachhead === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (beachhead) return { holds: true, why: "The business is in Beachhead or later." };
  const cases = yield* casesOf(ctx.dir);
  return cases.length
    ? { holds: true, why: `${cases.length} customer${cases.length === 1 ? " has" : "s have"} already asked for help.` }
    : { holds: false, why: "The business is before Beachhead and no customer has asked for help." };
});

/**
 * Whether the business is in Beachhead or later, or a customer question, problem or complaint is open now. A case
 * is open while its status is new, open or waiting on the customer.
 */
export const beachheadOrOpenCase = Effect.fn("beachheadOrOpenCase")(function* (ctx: StepContext) {
  const beachhead = yield* atPhaseOrLater(ctx.dir, "beachhead");
  if (beachhead === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (beachhead) return { holds: true, why: "The business is in Beachhead or later." };
  const open = (yield* casesOf(ctx.dir)).filter((c) => OPEN.has(c.status ?? ""));
  return open.length
    ? { holds: true, why: `${open.length} case${open.length === 1 ? " is" : "s are"} open now.` }
    : { holds: false, why: "The business is before Beachhead and no case is open." };
});

// From the workflow customer-service/weekly-contact-review.
// What moved from prose into code: the week's counts are arithmetic over the cases, the customer records and the
// policy's own first response targets. The week is the time since this workflow last finished a run, and the seven
// days before now when it has not finished one; seven days is the only number here, and the step's own sentence
// states it.
//
// The other steps keep their engines: closing a stale case, sending the handoff and proposing the removal each end
// in a record, and a body writes none.

/** The week's cases per customer by reason, how many were answered inside the policy's target, and the repeat contacts inside seven days. */
export const measureContacts = Effect.fn("measureContacts")(function* (ctx: StepContext) {
  const since = yield* sinceLastRun(ctx);
  const from = since ?? new Date(now().getTime() - 7 * 24 * 3_600_000).toISOString();
  const week = since ? `since the last finished run on ${since.slice(0, 10)}` : `over the seven days from ${from.slice(0, 10)}, because this workflow has not finished a run before`;
  const all = yield* casesOf(ctx.dir);
  const cases = all.filter((c) => c.opened > from);
  if (!cases.length) return { ok: true, why: `no case was opened ${week}, so there is nothing to count` };
  const customers = (yield* recordsIn(ctx.dir, "customers")).length;
  const policy = yield* policyOf(ctx.dir);
  const answered = cases.filter((c) => c.first_response);
  const targeted = answered.filter((c) => typeof targetFor(policy, c.channel)?.first_response_hours === "number");
  const inside = targeted.filter((c) => (hoursBetween(c.opened, c.first_response) ?? Number.POSITIVE_INFINITY) <= (targetFor(policy, c.channel)?.first_response_hours ?? 0)).length;
  const opened = new Map(all.map((c) => [c.id, c.opened]));
  const repeats = cases.filter((c) => {
    const apart = c.repeat_of ? hoursBetween(opened.get(c.repeat_of), c.opened) : null;
    return apart !== null && apart <= 7 * 24;
  });
  return {
    ok: true,
    why: `${cases.length} cases ${week}, by reason ${counted(tally(cases, (c) => c.reason ?? "no reason recorded"))}; `
      + (customers ? `${(cases.length / customers).toFixed(2)} per customer over ${customers} customer records, since the customer record holds no active flag` : "the business holds no customer record, so no rate per customer is counted")
      + `; ${inside} of the ${targeted.length} answered cases on a channel the policy sets a target for were answered inside it`
      + `${answered.length - targeted.length ? `, ${answered.length - targeted.length} answered on a channel it sets none for` : ""}`
      + `${cases.length - answered.length ? `, ${cases.length - answered.length} with no first reply` : ""}; `
      + (repeats.length ? `${repeats.length} repeat contacts inside seven days: ${repeats.map((c) => `${c.id} after ${c.repeat_of}`).join(", ")}` : "no case repeats an earlier one inside seven days"),
  };
});

/** Every place an old customer-service workflow step used a body or a test, keyed by the element it serves. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "6.1.3", from: "customer-service/6-1-3-define-and-manage-customer-service-channel", step: "cost-each-channel", kind: "body", run: costEachChannel },
  { element: "6.1.6", from: "customer-service/6-1-6-identify-and-define-customer-service-strategy", step: "check-the-tools", kind: "test", run: anyToolConnected },
  { element: "6.2.3.5", from: "customer-service/6-2-3-manage-customer-complaints", step: "analyze-complaints", kind: "body", run: analyzeComplaints },
  { element: "6.2.4.2", from: "customer-service/6-2-4-process-returns", step: "process-return", kind: "test", run: refundAuthorized },
  { element: "6.3.2.10", from: "customer-service/6-3-2-process-warranty-claims", step: "reconcile-disposition", kind: "test", run: recordsItsSpending },
  { element: "6.5.3.3", from: "customer-service/6-5-3-measure-customer-satisfaction-with-products-and", step: "ask-cross-channel", kind: "test", run: moreThanOneChannel },
  { element: null, from: "customer-service/intake", step: "ask-channels", kind: "test", run: beachheadOrAnyCase },
  { element: null, from: "customer-service/intake", step: "ask-open-cases", kind: "test", run: beachheadOrOpenCase },
  { element: null, from: "customer-service/weekly-contact-review", step: "measure", kind: "body", run: measureContacts },
];
