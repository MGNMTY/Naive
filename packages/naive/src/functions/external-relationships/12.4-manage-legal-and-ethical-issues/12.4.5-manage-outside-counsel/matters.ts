// What more than one activity of 12.4.5 asks about a legal matter: whether its problem is worked out and agreed, its
// dates, whom the business chose to act in it, and what stands in that lawyer's way. Everything here is pure and worked out from the records on every read.

import type { Facts } from "../../../../engine/program/program.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../records/types/counsel-work.record.ts";
import { InterestDeclaration } from "../../../../records/types/interest-declaration.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../records/types/matter-budget.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import type { AuthorityNotice as Notice, Contract as Agreement, CounselWork as Work, DecisionRecord as Decision, InterestDeclaration as Declaration, LegalMatter as Matter, MatterBudget as Sent, Obligation as Duty, Party as PartyRecord, Supplier as SupplierRecord } from "../../../../records/types/records.d.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { askedOn } from "./asks.ts";
import { all, fileOf, partyName } from "./records.ts";

/** The matter this run is for. One that is resolved or has ended waits only for its last bill. */
export const matters = (f: Facts): readonly Matter[] => all<Matter>(f, LegalMatter);
export const underWay = (m: Matter): boolean => m.status === undefined || m.status === "open" || m.status === "in-progress";
/** The business's other matters, for a rule that compares. */
export const otherMatters = (f: Facts): readonly Matter[] => (f.others ?? []).map((r) => r.value as Matter);

type Task = NonNullable<Matter["tasks"]>[number];
/**
 * Whether a person agreed what the matter is about and which work goes outside. Their yes takes the matter on, and only
 * a person can do that, so the matter's own status says it.
 */
export const agreed = (m: Matter): boolean => m.status === "in-progress" || m.status === "resolved";
/** The tasks a person gave to outside counsel. None before they agreed. */
export const forCounsel = (m: Matter): readonly Task[] => agreed(m) ? (m.tasks ?? []).filter((t) => t.done_by === "outside-counsel") : [];

/** The notices behind a matter's risk, and the duties those notices set. */
export const noticesOf = (f: Facts, m: Matter): readonly Notice[] => all<Notice>(f, AuthorityNotice).filter((n) => m.risk !== undefined && n.risk === m.risk);
export const dutiesOf = (f: Facts, m: Matter): readonly Duty[] => { const ids = new Set(noticesOf(f, m).map((n) => n.obligation)); return all<Duty>(f, Obligation).filter((o) => ids.has(o.id)); };
export type Day = NonNullable<Matter["dates"]>[number];
const inOrder = (days: readonly Day[]): readonly Day[] => days.toSorted((a, b) => a.on.localeCompare(b.on));
/** The days the records set for a matter today, the earliest first. An answered notice and a met duty set none. */
export const daysOnRecord = (f: Facts, m: Matter): readonly Day[] => inOrder([
  ...noticesOf(f, m).flatMap((n) => n.respond_by && !n.responded_on ? [{ on: n.respond_by, what: `Answer ${n.authority}`, from: fileOf(AuthorityNotice, n.id) }] : []),
  ...dutiesOf(f, m).flatMap((o) => o.status === "upcoming" ? [{ on: o.due_date, what: o.title, from: fileOf(Obligation, o.id) }] : []),
]);
/** Every day that must not be missed: those on record, and those a person wrote on the matter. */
export const daysOf = (f: Facts, m: Matter): readonly Day[] => inOrder([...daysOnRecord(f, m), ...(m.dates ?? []).filter((d) => !d.from)]);
/** The next such day, which is when a lawyer's work is due. */
export const nextDay = (f: Facts, m: Matter): string | undefined => daysOf(f, m).find((d) => d.on >= f.today)?.on;

/** The answer that says no lawyer from outside is needed. */
export const NONE = "no-outside-counsel";
export const engageId = (m: Matter): string => `engage-counsel-for-${m.id}`;
/** The question of who acts in a matter, by which its decision is found. */
export const engageOn = (m: Matter): { readonly base: string; readonly on: readonly string[] } => ({ base: engageId(m), on: [fileOf(LegalMatter, m.id)] });
const engagement = (f: Facts, m: Matter): Decision | undefined => askedOn(f, engageId(m), engageOn(m).on)[0];
const isParty = (f: Facts, id: string): boolean => all<PartyRecord>(f, Party).some((p) => p.id === id);
/** Whom the business chose for a matter, from the decision a person took. */
export type Chosen = { readonly is: "not-asked" | "waiting" | "none" | "withdrawn" } | { readonly is: "unclear"; readonly why: string } | { readonly is: "party"; readonly party: string };
export const chosen = (f: Facts, m: Matter): Chosen => {
  const d = engagement(f, m);
  if (!d) return { is: "not-asked" };
  if (d.status === "withdrawn") return { is: "withdrawn" };
  if (d.status !== "decided") return { is: "waiting" };
  const answer = (d.answer ?? "").trim();
  if (answer === NONE) return { is: "none" };
  if (answer === m.counterparty) return { is: "unclear", why: `${partyName(f, answer)} is on the other side of the matter` };
  return isParty(f, answer) ? { is: "party", party: answer } : { is: "unclear", why: `"${answer}" names no party on record` };
};

/** The supplier record of a party, one that may still be used first. */
export const supplierOf = (f: Facts, party: string): SupplierRecord | null => {
  const mine = all<SupplierRecord>(f, Supplier).filter((s) => s.party === party);
  return mine.find((s) => s.status !== "suspended" && s.status !== "retired") ?? mine[0] ?? null;
};
/** The last day an agreement runs: the one signed, or an earlier one a notice set. */
const lastDay = (c: Agreement): string | undefined => [c.ends, c.ending?.last_day].filter((d) => d !== undefined).toSorted()[0];
/** Whether an agreement is in force on the run's day. One another agreement took the place of stops the day that one starts. */
const inForce = (f: Facts, c: Agreement): boolean => c.status === "issued" && (c.starts ?? f.today) <= f.today && (lastDay(c) ?? f.today) >= f.today
  && !all<Agreement>(f, Contract).some((n) => n.replaces === c.id && n.status === "issued" && (n.starts ?? f.today) <= f.today);
/** The agreement a law firm acts under in a matter: the letter the matter names, or else the newest service agreement with them. Null when none is in force. */
export const contractWith = (f: Facts, m: Matter, party: string): Agreement | null => {
  const theirs = all<Agreement>(f, Contract).filter((c) => c.counterparty === party && c.amends === undefined), letter = theirs.find((c) => c.id === m.contract);
  return (letter ? [letter] : theirs.filter((c) => c.contract_type === "service")).filter((c) => inForce(f, c)).toSorted((a, b) => (b.starts ?? "").localeCompare(a.starts ?? ""))[0] ?? null;
};

/**
 * Every firm that acts or acted in a matter: the one chosen now, those chosen before, the one the matter names, and any
 * that sent a budget or was asked for work. A firm that was replaced is still owed for what it did.
 */
export const firmsOf = (f: Facts, m: Matter): readonly string[] => {
  const d = engagement(f, m);
  return [...new Set([
    d?.status === "decided" ? d.answer : null, ...(d?.versions ?? []).map((v) => v.answer), m.counsel,
    ...all<Work>(f, CounselWork).filter((w) => w.matter === m.id).map((w) => w.from), ...all<Sent>(f, MatterBudget).filter((b) => b.matter === m.id).map((b) => b.from),
  ])].filter((p): p is string => typeof p === "string" && p !== m.counterparty && isParty(f, p));
};

/** What a lawyer said about whom else they act for in a matter. `matter` is a route, so its last part is the matter's id. */
const declarationsOf = (f: Facts, m: Matter, party: string): readonly Declaration[] => all<Declaration>(f, InterestDeclaration)
  .filter((d) => d.person === party && d.capacity === "outside-counsel" && d.status !== "withdrawn" && d.matter.replace(/\.json$/, "").split("/").at(-1) === m.id);
/** Whether a declaration says the lawyer acts for the other side: the interest of another client that they did not give up, in words that name the other side. */
const actsForOtherSide = (f: Facts, m: Matter, d: Declaration): boolean => {
  if (!m.counterparty || d.whose !== "another-client" || d.handled_by === "gave-up-the-interest") return false;
  const plain = (t: string): string => ` ${(t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ")} `, said = plain(d.interest);
  const other = all<PartyRecord>(f, Party).find((p) => p.id === m.counterparty);
  return [m.counterparty, other?.name, other?.legal_name].some((n) => n !== undefined && plain(n).trim() !== "" && said.includes(plain(n)));
};
/** What stops a lawyer from being free to act, or null: they said so, and nothing they said is still open or made them give up the work. */
const notFree = (f: Facts, m: Matter, party: string): string | null => {
  const said = declarationsOf(f, m, party), who = partyName(f, party);
  if (!said.length) return `${who} has not said whom else they act for`;
  // Neither the lawyer's own word that it is harmless nor a consent in writing lets them act for both sides (EE-709).
  if (said.some((d) => actsForOtherSide(f, m, d))) return `${who} acts for the other side, ${partyName(f, m.counterparty!)}, so choose another lawyer by answering ${engagement(f, m)?.id ?? engageId(m)} again`;
  if (said.some((d) => d.handled_by === "gave-up-the-work")) return `${who} gave up the work, so choose another lawyer by answering ${engagement(f, m)?.id ?? engageId(m)} again`;
  return said.every((d) => d.handled_by !== undefined) ? null : `what ${who} said about whom else they act for is not settled`;
};
/** What still stands between a chosen lawyer and the first piece of work, beside the budget. Empty when they may start. */
export const beforeStart = (f: Facts, m: Matter, party: string): readonly string[] => {
  const who = partyName(f, party), s = supplierOf(f, party);
  return [
    s === null ? `${who} is not on record as a supplier` : s.status === "suspended" || s.status === "retired" ? `${who} is ${s.status} as a supplier` : null,
    contractWith(f, m, party) ? null : `no agreement with ${who} is in force`,
    notFree(f, m, party),
  ].filter((x) => x !== null);
};
