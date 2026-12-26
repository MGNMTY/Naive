// The bank or broker wanted for a loan (9.7.4.2): the founder is asked whether to use it, and External relationships is
// asked to put the use on record as proposed. Only the reasons for and against are a model's words.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/import.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Investor } from "../../../../../records/types/investor.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Raise } from "../../../../../records/types/raise.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { briefFor, kept, leftOut, policiesInForce, ready, say, todayOf, without, wrongWords, type Kept } from "../../treasury-records.ts";

const FROM = "9.7.4.2";
/** How the ids of this activity's questions begin. */
export const FIRM = "firm-";
type Firm = Kept<Party>;

/** The raises of money that is lent. Whoever buys a part of the business is an investor, and Strategy and External relationships deal with them. */
const loans = (f: Facts): readonly Kept<Raise>[] => kept(f, Raise).filter((r) => ["debt", "revenue-based", "other"].includes(r.value.ask.instrument));
const running = (r: Kept<Raise>): boolean => r.value.status === "planned" || r.value.status === "open";
/** A raise that does not say what kind of money is wanted cannot say what a firm is for. */
const isClear = (r: Kept<Raise>): boolean => !running(r) || r.value.ask.instrument !== "other";
/** The firms put forward: the ones a raise names among those to ask. Every other party on record is a customer, a supplier or somebody else, and nobody asked about them. */
const wanted = (f: Facts, r: Kept<Raise>): readonly Firm[] => { const ids = new Set((r.value.targets ?? []).filter((t) => t.status !== "passed").map((t) => kept(f, Investor).find((i) => i.id === t.investor)?.value.party ?? t.investor)); return kept(f, Party).filter((p) => p.value.kind === "organization" && ids.has(p.id)); };
const putForward = (f: Facts): readonly Firm[] => { const ids = new Set(loans(f).filter(isClear).flatMap((r) => wanted(f, r)).map((p) => p.id)); return kept(f, Party).filter((p) => ids.has(p.id)); };
const isKnown = (p: Firm): boolean => (p.value.identifiers ?? []).length > 0;
const firms = (f: Facts): readonly Firm[] => putForward(f).filter(isKnown);

const raisesFor = (f: Facts, p: Firm): readonly Kept<Raise>[] => loans(f).filter((r) => running(r) && isClear(r) && wanted(f, r).some((x) => x.id === p.id));
const useOf = (f: Facts, p: Firm): string => [...new Set(raisesFor(f, p).map((r) => r.value.ask.instrument))].join(" and ") || "everyday services";
/** The rules on whom to deal with: all of a policy written for banks and firms, and any single rule that names them. */
const rulesOf = (f: Facts): readonly string[] => { const names = /\b(bank|broker|lender|firm|counterpart|intermediar)/i; return policiesInForce(f).flatMap(({ value: p }) => p.rules.map((r) => r.text).filter((t) => names.test(`${p.scope} ${p.purpose}`) || names.test(t))); };

/** What the record says of the firm today, or why there is none to go by. */
const relationship = (f: Facts, p: Firm): string => {
  const records = kept(f, Partner).map((r) => r.value).filter((r) => r.party === p.id), now = records.find((r) => r.status === "active") ?? records.find((r) => r.status !== "retired");
  if (!records.length) return "Nobody checked for earlier dealings.";
  if (!now) return "The earlier relationship has ended.";
  const contacts = (now.contacts ?? []).map((c) => c.role ?? c.party);
  return `${now.purpose ? `The record now says: ${now.purpose.replace(/\.$/, "")}.` : "The record says nothing of what the firm is for, so add it."} ${contacts.length > 1 ? `The contacts are the ${contacts.join(" and the ")}.` : contacts.length ? `The contact is the ${contacts[0]}.` : "It names no contact, so add one."}`;
};

const questionOf = (f: Facts, p: Firm) => ({ question: `Do we use ${p.value.name} for ${useOf(f, p)}?`, options: [`Approve ${p.value.name}`, "Approve it for some uses", "Refuse it"] });
const choiceOf = (f: Facts, p: Firm): Kept<DecisionRecord> | undefined => kept(f, DecisionRecord).find((d) => d.id === `${FIRM}${p.id}`);
const shownFor = (f: Facts, p: Firm) => ({ firm: { name: p.value.name, legal_name: p.value.legal_name, country: p.value.country, registered_as: p.value.identifiers }, wanted_for: useOf(f, p), rules: rulesOf(f) });
/** What is wrong with the reasons, or null: they have to give a number the firm is registered under and each rule, as they stand now. */
const wrongReasons = (f: Facts, p: Firm, words: string): string | null => {
  const numbers = (p.value.identifiers ?? []).map((i) => i.value);
  return numbers.some((n) => words.includes(n)) ? wrongWords(words, rulesOf(f), shownFor(f, p)) : `it has to say the number the firm is registered under, ${numbers.join(" or ")}`;
};
const oldChoice = (f: Facts, p: Firm): boolean => { const d = choiceOf(f, p)?.value; return d?.status === "open" && (d.question !== questionOf(f, p).question || wrongReasons(f, p, (d.reasons ?? []).map((r) => r.claim).join("\n")) !== null); };
export const toAsk = (f: Facts): readonly Brief[] => firms(f).filter((p) => !choiceOf(f, p)).map((p) => {
  const id = `${FIRM}${p.id}`;
  return { about: id, inputs: shownFor(f, p), fixed: { id, status: "open", decides: { record: Partner.id }, ...questionOf(f, p) } };
});
export const toAskAgain = (f: Facts): readonly Brief[] => firms(f).filter((p) => oldChoice(f, p)).map((p) => {
  return { about: `${FIRM}${p.id}`, inputs: shownFor(f, p), fixed: { ...without(choiceOf(f, p)?.value, "reasons"), ...questionOf(f, p) } };
});
export const refuseReasons = (d: Rec, f: Facts): string | null => {
  const p = firms(f).find((x) => `${FIRM}${x.id}` === d.id);
  if (!p || !briefFor([...toAsk(f), ...toAskAgain(f)], d)) return `${d.id} is no question to ask now`;
  return wrongReasons(f, p, (Array.isArray(d.value["reasons"]) ? d.value["reasons"] : []).map((r: unknown) => typeof r === "object" && r !== null && "claim" in r ? String(r.claim) : "").join("\n"));
};

const requestOf = (f: Facts, p: Firm): Kept<Request> | undefined => kept(f, Request).find((r) => r.id === requestIdFor(Partner, p.id));
const wordsOf = (f: Facts, p: Firm) => ({
  about: `Put ${p.value.name} on record as proposed for ${useOf(f, p)}, until the founder approves it. ${relationship(f, p)}`,
  basis: [p.id, ...raisesFor(f, p).map((r) => r.id), `${FIRM}${p.id}`],
});
const oldRequest = (f: Facts, p: Firm): boolean => { const r = requestOf(f, p)?.value, now = wordsOf(f, p); return r?.from === FROM && r.status === "requested" && (r.about !== now.about || JSON.stringify(r.basis) !== JSON.stringify(now.basis)); };
export const askForRecord = (f: Facts): readonly Rec[] => firms(f).filter((p) => !requestOf(f, p)).map((p) => {
  const id = requestIdFor(Partner, p.id);
  return { id, value: { id, wants: Partner.id, from: FROM, raised: todayOf(f), status: "requested", ...wordsOf(f, p) } };
});
export const correctRequest = (f: Facts): readonly Rec[] => firms(f).filter((p) => oldRequest(f, p)).flatMap((p) => { const r = requestOf(f, p); return r ? [{ id: r.id, value: { ...r.value, ...wordsOf(f, p) } }] : []; });

export const firmsEntry = ready("a bank or broker a raise names, with the number it is registered under, and what kind of money is wanted", [Party, Raise], (f) => firms(f).length > 0);
export const firmsExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const undone = firms(f).filter((p) => !choiceOf(f, p) || oldChoice(f, p) || !requestOf(f, p) || oldRequest(f, p)).map((p) => p.value.name);
  return undone.length ? { ok: false, why: `the founder is not asked about ${undone.join(" and ")} as the records stand` }
    : { ok: true, why: say({}, [`Asked about ${firms(f).map((p) => p.value.name).join(" and ")}.`, ...leftOut(putForward(f).filter((p) => !isKnown(p)).map((p) => p.value.name), "no register and number is known for it")]) };
};
