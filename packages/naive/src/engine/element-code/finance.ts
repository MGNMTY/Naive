// The hand-written code steps of finance's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (finance-test.ts tests them).
//
// Nothing here writes a record. A code body is a rule, and a rule reports what it read
// (packages/naive/src/engine/workflow-module.ts), so a step that must write a record keeps its agent.

import { Effect } from "effect";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { now } from "../../platform/clock.ts";
import type { Board, Budget, DataMaster, FixedAsset, Lease, Obligation, Ownership, People, SpendRegister, Venture } from "../../records/types/records.d.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// The rules more than one finance workflow asks, and the record helpers every finance step reads the business through.

/** The lifecycle phases in order, as venture.schema.json declares them (check-team.ts holds the same list). */
export const PHASES = ["discovery", "validation", "beachhead", "scale", "platform"];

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

/** One record of the business by its logical path, or null when it is missing or is not a JSON object. */
export const readRecord = Effect.fnUntraced(function* <T>(dir: string, rel: string) {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, rel);
  if (!(yield* fs.exists(at))) return null;
  const r = yield* readJson(at).pipe(Effect.orElseSucceed((): unknown => null));
  return r !== null && typeof r === "object" ? (r as T) : null;
});

/** The business's phase, or null when venture.json is missing or names none this list holds. */
export const phaseOf = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readRecord<Venture>(dir, "venture.json");
  const phase: unknown = v?.phase;
  return typeof phase === "string" && PHASES.includes(phase) ? phase : null;
});

/** Whether a business at `phase` stands at `least` or later. A phase nobody recorded is later than nothing. Pure. */
export const atLeast = (phase: string | null, least: string): boolean => phase !== null && PHASES.indexOf(phase) >= PHASES.indexOf(least);

/** The money accounts of the business: every money/<id>.json but the summary, which is derived from them. */
export const moneyAccounts = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<DataMaster>(dir, "money")).filter((a) => a.name !== "_summary.json");
});

/** An ISO 4217 code, or null. Pure. */
export const currencyCode = (v: unknown): string | null => (typeof v === "string" && /^[A-Z]{3}$/.test(v) ? v : null);

/**
 * Every currency the business holds, bills or pays in, each with the records it was read from: the money accounts'
 * balances, the spend register, the budgets, the purchase orders, the service offers and the engagements.
 */
export const currencies = Effect.fnUntraced(function* (dir: string) {
  const seen = new Map<string, Set<string>>();
  const add = (v: unknown, where: string): void => {
    const code = currencyCode(v);
    if (!code) return;
    const at = seen.get(code) ?? new Set<string>();
    at.add(where);
    seen.set(code, at);
  };
  for (const a of yield* moneyAccounts(dir)) {
    const balance: unknown = a.record.balance;
    add(balance !== null && typeof balance === "object" ? (balance as { currency?: unknown }).currency : null, "the money accounts");
  }
  for (const s of yield* recordsIn<SpendRegister>(dir, "finance/spend")) add(s.record.currency, "the spend register");
  for (const b of yield* recordsIn<{ currency?: unknown }>(dir, "finance/budget")) add(b.record.currency, "the budgets");
  for (const p of yield* recordsIn<{ currency?: unknown }>(dir, "supply-chain/purchase-orders")) add(p.record.currency, "the purchase orders");
  for (const o of yield* recordsIn<{ currency?: unknown }>(dir, "service-delivery/offers")) add(o.record.currency, "the service offers");
  for (const e of yield* recordsIn<{ currency?: unknown }>(dir, "service-delivery/engagements")) add(e.record.currency, "the engagements");
  return seen;
});

/** The test of "the venture holds, bills or pays in more than one currency", read from the records that name one. */
export const moreThanOneCurrency = Effect.fn("moreThanOneCurrency")(function* (ctx: StepContext) {
  const found = yield* currencies(ctx.dir);
  const named = [...found].toSorted(([a], [b]) => a.localeCompare(b)).map(([code, where]) => `${code} (${[...where].toSorted().join(", ")})`).join("; ");
  if (found.size > 1) return { holds: true, why: `the business records amounts in ${found.size} currencies: ${named}` };
  if (found.size === 1) return { holds: false, why: `every amount the business records is in ${named}, so it holds, bills and pays in one currency` };
  return { holds: false, why: "no account, spend line, budget, purchase order, offer or engagement names a currency, so there is none to measure" };
});

/**
 * The test of "the venture owns or leases an asset recorded in the register": the asset register, and the lease
 * register too when `leases` is set, which is what APQC 9.1.4's asset-utilization step asks about.
 */
export const assetsRecorded = (leases: boolean) => Effect.fn("assetsRecorded")(function* (ctx: StepContext) {
  const assets = yield* recordsIn<FixedAsset>(ctx.dir, "assets/register");
  const leased = leases ? yield* recordsIn<Lease>(ctx.dir, "assets/leases") : [];
  const where = [assets.length ? `${assets.length} in the asset register` : "", leased.length ? `${leased.length} in the lease register` : ""].filter(Boolean).join(" and ");
  if (assets.length || leased.length) return { holds: true, why: `the business records ${where}` };
  return { holds: false, why: `the asset register${leases ? " and the lease register hold" : " holds"} nothing, so there is no asset to work on` };
});

// From the workflow finance/9-3-3-perform-fixed-asset-accounting.

/** The assets of the register that are in use, which is the state the register's own `status` names. */
const inUse = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<FixedAsset>(dir, "assets/register")).map((a) => a.record).filter((a) => a.status === "in-use");
});

/** An asset in use has a useful life set, so there is something to depreciate. */
export const assetInUseWithUsefulLife = Effect.fn("assetInUseWithUsefulLife")(function* (ctx: StepContext) {
  const lived = (yield* inUse(ctx.dir)).filter((a) => typeof a.useful_life_months === "number" && a.useful_life_months > 0);
  if (!lived.length) return { holds: false, why: "no asset in the register is in use with a useful life set, so there is nothing to depreciate" };
  return { holds: true, why: `${lived.length} asset${lived.length === 1 ? " is" : "s are"} in use with a useful life set: ${lived.map((a) => `${a.id} (${a.useful_life_months} months)`).join(", ")}` };
});

/** An asset in use is held by somebody who is no founder of the business, by the people record. */
export const assetHeldByAnother = Effect.fn("assetHeldByAnother")(function* (ctx: StepContext) {
  const people = yield* readRecord<People>(ctx.dir, "people/people.json");
  const founders = new Set((people?.people ?? []).filter((p) => p.founder_file).map((p) => p.id));
  if (!founders.size) return { holds: false, why: "the people record names no founder, so nobody can be told apart from one and no asset is reported as held by another person" };
  const held = (yield* inUse(ctx.dir)).filter((a) => a.custodian && !founders.has(a.custodian));
  if (!held.length) return { holds: false, why: "every asset in use is held by a founder or by nobody, so none is held by another person" };
  return { holds: true, why: `${held.length} asset${held.length === 1 ? " is" : "s are"} held by somebody who is no founder: ${held.map((a) => `${a.id} (${a.custodian})`).join(", ")}` };
});

// From the workflow finance/9-3-4-perform-financial-reporting.

/** A holder of equity who is not of the venture: an investor, an advisor, or anyone else it does not employ. */
const OUTSIDE = new Set(["investor", "advisor", "other"]);

/** The test of "the venture has a board recorded in its board record". */
export const hasABoard = Effect.fn("hasABoard")(function* (ctx: StepContext) {
  const record = yield* readRecord<Board>(ctx.dir, "governance/board.json");
  const boards = Array.isArray(record?.boards) ? record.boards : [];
  if (!boards.length) return { holds: false, why: "the board record holds no board, so no board reads these statements" };
  const named = boards.map((b) => `${b.id} (${b.kind}, ${b.seats.length} seat${b.seats.length === 1 ? "" : "s"})`).join(", ");
  return { holds: true, why: `the board record holds ${boards.length} board${boards.length === 1 ? "" : "s"}: ${named}` };
});

/** The test of "the venture has outside shareholders or a filing obligation recorded in its legal obligations". */
export const outsideHoldersOrAFiling = Effect.fn("outsideHoldersOrAFiling")(function* (ctx: StepContext) {
  const ownership = yield* readRecord<Ownership>(ctx.dir, "governance/ownership.json");
  const outside = (Array.isArray(ownership?.holders) ? ownership.holders : []).filter((h) => OUTSIDE.has(h.kind));
  const filings = (yield* recordsIn<Obligation>(ctx.dir, "legal/obligations"))
    .map((o) => o.record)
    .filter((o) => o.kind === "filing" && o.status !== "not-applicable");
  const found = [
    outside.length ? `${outside.length} holder${outside.length === 1 ? "" : "s"} who are not of the venture (${outside.map((h) => `${h.id}, ${h.kind}`).join("; ")})` : "",
    filings.length ? `${filings.length} filing obligation${filings.length === 1 ? "" : "s"} (${filings.map((o) => o.id).join(", ")})` : "",
  ].filter(Boolean);
  if (found.length) return { holds: true, why: `the business records ${found.join(" and ")}` };
  return { holds: false, why: "every holder in the ownership record is of the venture and no obligation is a filing, so nothing is owed to anyone outside it" };
});

// From the workflow finance/9-9-2-process-taxes.

/** The obligation kinds this step watches: what the venture must file or pay, as APQC 9.9.2.6 asks. */
const WATCHED = new Set(["tax", "filing"]);

/** What a missed obligation costs the venture, from the record's own fields. Pure. */
const exposure = (o: Obligation): string => {
  const fee = o.fee && typeof o.fee.amount === "number" ? `${o.fee.amount}${o.fee.currency ? ` ${o.fee.currency}` : ""}` : null;
  const cure = o.cure === "not-curable" ? "a miss that cannot be cured" : o.cure === "late-fee" ? "a late fee" : o.cure === "curable" ? "curable once it is met" : "no cure recorded";
  return `${cure}${fee ? `, fee ${fee}` : ""}, owed to ${o.authority}`;
};

/** The date that many days before `iso`, as YYYY-MM-DD. Pure. */
const daysBefore = (iso: string, days: number): string => new Date(new Date(`${iso}T00:00:00Z`).getTime() - days * 86400000).toISOString().slice(0, 10);

/**
 * Each tax and filing obligation checked against its own deadline: one that is late (its date has passed and it is
 * not met), one whose preparation is already due (today is inside its prep_days), and one recorded as met that names
 * no evidence. Registration is not checked, because no record says which authorities the venture is registered with.
 */
export const monitorTaxCompliance = Effect.fn("monitorTaxCompliance")(function* (ctx: StepContext) {
  const today = now().toISOString().slice(0, 10);
  const watched = (yield* recordsIn<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record).filter((o) => WATCHED.has(o.kind) && o.status !== "not-applicable");
  const unregistered = "registration is not checked, because no record says which authorities the venture is registered with";
  if (!watched.length) return { ok: true, why: `the obligations record holds no tax or filing obligation, so there is no deadline to check; ${unregistered}` };
  const flags: string[] = [];
  for (const o of watched) {
    const due = typeof o.due_date === "string" ? o.due_date.slice(0, 10) : null;
    if (o.status === "missed") flags.push(`${o.id} is recorded as missed (due ${due ?? "no date"}): ${exposure(o)}`);
    else if (due && due < today && o.status !== "met") flags.push(`${o.id} was due ${due} and is still ${o.status}: ${exposure(o)}`);
    else if (due && o.status === "upcoming" && daysBefore(due, o.prep_days) <= today) flags.push(`${o.id} is due ${due} and takes ${o.prep_days} days to prepare, so its preparation is already due: ${exposure(o)}`);
    if (o.status === "met" && !o.evidence) flags.push(`${o.id} is recorded as met and names no evidence that it was`);
  }
  const counted = `${watched.length} tax and filing obligation${watched.length === 1 ? "" : "s"} checked against ${today}`;
  if (!flags.length) return { ok: true, why: `${counted}: none is late and none has a deadline inside its preparation time; ${unregistered}` };
  return { ok: true, why: `${counted}, ${flags.length} flagged: ${flags.join("; ")}; ${unregistered}` };
});

// From the workflow finance/intake.

/** The legal forms that are a company of their own, which the founder does not own as themselves. */
const COMPANY = new Set(["llc", "s-corp", "c-corp", "benefit-corp", "nonprofit"]);

/** What the business holds of each kind the intake asks after, with the phase it stands in. */
const moneyKept = Effect.fnUntraced(function* (dir: string) {
  return {
    phase: yield* phaseOf(dir),
    accounts: (yield* moneyAccounts(dir)).length,
    spend: (yield* recordsIn<SpendRegister>(dir, "finance/spend")).length,
    budgets: (yield* recordsIn<Budget>(dir, "finance/budget")).length,
  };
});

/** How a phase reads in a sentence. Pure. */
const standing = (phase: string | null): string => (phase === null ? "the business records no phase" : `the business is in ${phase}`);

/** The test of "a bank, card or payment account in the venture's name already exists". */
export const hasAnAccount = Effect.fn("hasAnAccount")(function* (ctx: StepContext) {
  const accounts = yield* moneyAccounts(ctx.dir);
  if (!accounts.length) return { holds: false, why: "the business records no money account, so there is no balance to ask after" };
  return { holds: true, why: `the business records ${accounts.length} money account${accounts.length === 1 ? "" : "s"}` };
});

/** The test of "the business is in Beachhead or later, or the venture already pays for a subscription or recurring cost". */
export const beachheadOrRecurringSpend = Effect.fn("beachheadOrRecurringSpend")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atLeast(phase, "beachhead")) return { holds: true, why: `${standing(phase)}, which is beachhead or later` };
  const recurring = (yield* recordsIn<SpendRegister>(ctx.dir, "finance/spend"))
    .map((r) => r.record)
    .filter((r) => r.cadence !== "one-time" && r.status !== "cancelled");
  if (recurring.length) return { holds: true, why: `${standing(phase)}, and the spend register holds ${recurring.length} recurring cost${recurring.length === 1 ? "" : "s"}: ${recurring.map((r) => `${r.id} (${r.cadence})`).join(", ")}` };
  return { holds: false, why: `${standing(phase)}, which is before beachhead, and the spend register holds no recurring cost` };
});

/**
 * The test of "the business is in Scale or later, or anyone besides one founder owns or will own a share, or the
 * venture is an LLC or corporation or takes outside money".
 */
export const ownershipIsShared = Effect.fn("ownershipIsShared")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atLeast(phase, "scale")) return { holds: true, why: `${standing(phase)}, which is scale or later` };
  const holders = (yield* readRecord<Ownership>(ctx.dir, "governance/ownership.json"))?.holders ?? [];
  const form = (yield* readRecord<Venture>(ctx.dir, "venture.json"))?.form;
  const found = [
    holders.length > 1 ? `${holders.length} holders in the ownership record (${holders.map((h) => h.id).join(", ")})` : "",
    form?.legal_form && COMPANY.has(form.legal_form) ? `a legal form of ${form.legal_form}` : "",
    form?.funding && form.funding !== "bootstrapped" ? `funding of ${form.funding}` : "",
  ].filter(Boolean);
  if (found.length) return { holds: true, why: `${standing(phase)}, and the business records ${found.join(" and ")}` };
  return { holds: false, why: `${standing(phase)}, which is before scale, the ownership record holds ${holders.length} holder${holders.length === 1 ? "" : "s"}, and the venture is neither a company of its own nor funded from outside` };
});

/** The test of "the business is in Beachhead or later, or the venture has spend or accounts to plan". */
export const beachheadOrSomethingToPlan = Effect.fn("beachheadOrSomethingToPlan")(function* (ctx: StepContext) {
  const { phase, accounts, spend } = yield* moneyKept(ctx.dir);
  if (atLeast(phase, "beachhead")) return { holds: true, why: `${standing(phase)}, which is beachhead or later` };
  if (accounts || spend) return { holds: true, why: `${standing(phase)}, and the business records ${accounts} money account${accounts === 1 ? "" : "s"} and ${spend} spend line${spend === 1 ? "" : "s"} to plan` };
  return { holds: false, why: `${standing(phase)}, which is before beachhead, and the business records no account and no spend, so there is nothing to budget` };
});

/** The test of "the business is in Beachhead or later, or the venture has accounts, spend or a budget". */
export const beachheadOrSomethingToSummarize = Effect.fn("beachheadOrSomethingToSummarize")(function* (ctx: StepContext) {
  const { phase, accounts, spend, budgets } = yield* moneyKept(ctx.dir);
  if (atLeast(phase, "beachhead")) return { holds: true, why: `${standing(phase)}, which is beachhead or later` };
  if (accounts || spend || budgets) return { holds: true, why: `${standing(phase)}, and the business records ${accounts} money account${accounts === 1 ? "" : "s"}, ${spend} spend line${spend === 1 ? "" : "s"} and ${budgets} budget${budgets === 1 ? "" : "s"}` };
  return { holds: false, why: `${standing(phase)}, which is before beachhead, and the business records no account, no spend and no budget, so there is nothing to summarize` };
});

/** One entry per step of finance's old workflows that carried a body or a test. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "9.1.4.4", from: "finance/9-1-4-perform-cost-management", step: "asset-utilization", kind: "test", run: assetsRecorded(true) },
  { element: "9.10.1", from: "finance/9-10-1-monitor-international-rates", step: "record-the-rates", kind: "test", run: moreThanOneCurrency },
  { element: "9.10.3", from: "finance/9-10-3-monitor-currency-exposure-hedge-currency", step: "measure-the-exposure", kind: "test", run: moreThanOneCurrency },
  { element: "9.3.3.2", from: "finance/9-3-3-perform-fixed-asset-accounting", step: "asset-master-data", kind: "test", run: assetsRecorded(false) },
  { element: "9.3.3.6", from: "finance/9-3-3-perform-fixed-asset-accounting", step: "depreciation", kind: "test", run: assetInUseWithUsefulLife },
  { element: "9.3.3.8", from: "finance/9-3-3-perform-fixed-asset-accounting", step: "track-assets", kind: "test", run: assetHeldByAnother },
  { element: "9.3.4.5", from: "finance/9-3-4-perform-financial-reporting", step: "board-statements", kind: "test", run: hasABoard },
  { element: "9.3.4.6", from: "finance/9-3-4-perform-financial-reporting", step: "filings-and-shareholder-reports", kind: "test", run: outsideHoldersOrAFiling },
  { element: "9.7.4.6", from: "finance/9-7-4-manage-debt-and-investment", step: "foreign-currency", kind: "test", run: moreThanOneCurrency },
  { element: "9.7.5.3", from: "finance/9-7-5-monitor-and-execute-risk-and-hedging-transactions", step: "foreign-exchange-risk", kind: "test", run: moreThanOneCurrency },
  { element: "9.9.2.6", from: "finance/9-9-2-process-taxes", step: "monitor-tax-compliance", kind: "body", run: monitorTaxCompliance },
  { element: null, from: "finance/intake", step: "ask-accounts", kind: "test", run: hasAnAccount },
  { element: null, from: "finance/intake", step: "ask-spend", kind: "test", run: beachheadOrRecurringSpend },
  { element: null, from: "finance/intake", step: "ask-ownership", kind: "test", run: ownershipIsShared },
  { element: null, from: "finance/intake", step: "draft-budget", kind: "test", run: beachheadOrSomethingToPlan },
  { element: null, from: "finance/intake", step: "summarize", kind: "test", run: beachheadOrSomethingToSummarize },
  { element: null, from: "finance/intake", step: "summarize-check-citations", kind: "test", run: beachheadOrSomethingToSummarize },
];
