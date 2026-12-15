// The hand-written code steps of the external-relationships function's old workflows, kept for the element programs
// (plan row B4). Each was a body or a test of a step in a workflow module under
// packages/naive/src/functions/external-relationships/workflows/, and those modules import it from here, so their
// behaviour is unchanged. No element calls these yet. CODE_STEPS at the end names the element and the old step each
// one served.

import { Effect } from "effect";
import type { DataMaster, Ownership, Board, MarketingMessage, Publications } from "../../records/types/records.d.ts";
import { readRecord, recordsUnder, atOrAfter, phaseOf } from "../workflow-facts.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// From functions/external-relationships/holders.ts, which the workflow modules shared.
//
// Who holds the venture besides its founders. Two of this function's workflows turn on that one fact: the monthly
// investor update stops without such a holder, and the intake's first-update step is one to consider only when one
// exists. It is read once here so the two cannot disagree.
//
// It is an Effect over VentureFs and writes nothing (EE-125).

/**
 * One line per holder of the venture who is not a founder: a cap table holder of another kind, a SAFE or note whose
 * holder is no founder, and every investor record. The pool is nobody, so it is left out.
 */
export const holdersBesidesFounders = Effect.fnUntraced(function* (dir: string) {
  const cap = yield* readRecord<Ownership>(dir, "governance/ownership.json");
  const holders = cap?.holders ?? [];
  const founders = new Set(holders.filter((h) => h.kind === "founder").map((h) => h.id));
  const out = holders.filter((h) => h.kind !== "founder" && h.kind !== "pool").map((h) => `${h.id} holds as ${h.kind}`);
  for (const i of cap?.instruments ?? []) if (!founders.has(i.holder)) out.push(`${i.holder} holds ${i.kind} ${i.id}`);
  for (const { record } of yield* recordsUnder<DataMaster>(dir, "investors")) out.push(`${record.id} is an investor record`);
  return out;
});

// From the old workflow external-relationships/12-3-2-report-audit-findings.
//
// What moved from prose into code: whether anyone outside the founders reads a findings report is a rule over the
// board record and the investor records. Which investor agreement gives information rights is in no record, so the
// test says the step is not needed only when there is no board seat and no investor at all, which settles it for a
// venture that has neither.

/** Somebody outside the founders reads a findings report: the venture has a board seat, or it has an investor. */
export const readsTheFindings = Effect.fn("readsTheFindings")(function* (ctx: StepContext) {
  const seats = ((yield* readRecord<Board>(ctx.dir, "governance/board.json"))?.boards ?? []).flatMap((b) => b.seats.map((s) => `${b.id}/${s.id}`));
  if (seats.length) return { holds: true, why: `the venture has ${seats.length} board seat${seats.length === 1 ? "" : "s"}: ${seats.join(", ")}` };
  const investors = (yield* recordsUnder<DataMaster>(ctx.dir, "investors")).map(({ record }) => record.id);
  if (investors.length) return { holds: true, why: `the venture has ${investors.length} investor record${investors.length === 1 ? "" : "s"}: ${investors.join(", ")}, one of which may hold information rights` };
  return { holds: false, why: "the venture has no board seat and no investor record, so nobody outside the founders reads a findings report" };
});

// From the old workflow external-relationships/12-4-3-develop-and-perform-preventive-law-programs.
//
// What moved from prose into code: whether the venture has published anything is a rule, because every word on a
// public page is a marketing message record before the page (EE-216) and every place a venture published is an entry
// of the publications record.

/** The venture has public words to check: a marketing message record, or an entry in the publications record. */
export const hasPublicWords = Effect.fn("hasPublicWords")(function* (ctx: StepContext) {
  const messages = yield* recordsUnder<MarketingMessage>(ctx.dir, "marketing/message");
  if (messages.length) return { holds: true, why: `the venture holds ${messages.length} marketing message record${messages.length === 1 ? "" : "s"}, each one words a page shows` };
  const entries = (yield* readRecord<Publications>(ctx.dir, "governance/publications.json"))?.entries ?? [];
  if (entries.length) return { holds: true, why: `the venture has published ${entries.length} artifact${entries.length === 1 ? "" : "s"}: ${entries.map((e) => `${e.artifact} to ${e.channel}`).join(", ")}` };
  return { holds: false, why: "the venture holds no marketing message record and has published nothing, so there is no public claim to check" };
});

// From the old workflow external-relationships/intake.
//
// What moved from prose into code: whether anyone holds the venture besides its founders is a rule over the cap table
// and the investor records, so the first update is a step to consider with a test. The other two `when`s each turn on
// what the founder means to do, which no record holds, so they stay sentences.

/** The venture owes somebody an update: it is at Scale or later, or somebody besides its founders holds it. */
export const owesAnUpdate = Effect.fn("owesAnUpdate")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atOrAfter(phase, "scale")) return { holds: true, why: `the business is in ${phase}, which is Scale or later` };
  const held = yield* holdersBesidesFounders(ctx.dir);
  if (held.length) return { holds: true, why: `${held.length} hold${held.length === 1 ? "s" : ""} the venture besides its founders: ${held.join("; ")}` };
  return { holds: false, why: `the business is in ${phase ?? "no phase"}, before Scale, and nobody holds equity, a SAFE or a note besides its founders` };
});

// From the old workflow external-relationships/monthly-investor-update.
//
// What moved from prose into code: who holds the venture is a rule, read from the cap table and the investor records,
// so `check-holders` is a body that stops the run when nobody but the founders holds. The steps after it write
// records, so they keep their engine.

/** Somebody outside the founders holds the venture, so there is an investor to write the month's update to. */
export const checkHolders = Effect.fn("checkHolders")(function* (ctx: StepContext) {
  const held = yield* holdersBesidesFounders(ctx.dir);
  if (held.length) return { ok: true, why: `${held.length} hold${held.length === 1 ? "s" : ""} the venture besides its founders: ${held.join("; ")}` };
  return { ok: false, why: "nobody holds equity, a SAFE or a note in the venture besides its founders, by the ownership record or the investor records, so there is no investor update to draft" };
});

/** Each place an old workflow step used a body or a test above: the element it serves, and the step it came from. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "12.3.2", from: "external-relationships/12-3-2-report-audit-findings", step: "draft-the-report", kind: "test", run: readsTheFindings },
  { element: "12.4.3", from: "external-relationships/12-4-3-develop-and-perform-preventive-law-programs", step: "check-the-public-claims", kind: "test", run: hasPublicWords },
  { element: null, from: "external-relationships/intake", step: "draft-first-update", kind: "test", run: owesAnUpdate },
  { element: null, from: "external-relationships/monthly-investor-update", step: "check-holders", kind: "body", run: checkHolders },
];
