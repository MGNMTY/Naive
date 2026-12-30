// The bank or broker wanted for a loan (9.7.4.2): the founder is asked whether to use it, and External relationships is
// asked to put the use on record as proposed. Only the reasons for and against are a model's words.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Investor } from "../../../../../records/types/investor.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Raise } from "../../../../../records/types/raise.record.ts";
import { policiesInForce, ready } from "../../treasury-records.ts";
import { leftOut, say, says } from "../../../figures-and-words.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { notAsked, type Asking } from "../../../asks-for-records.ts";
import { notPut, type Inquiry } from "../../../open-questions.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

/** How the ids of this activity's questions begin. */
const FIRM = "firm-";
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
const shownFor = (f: Facts, p: Firm) => ({ firm: { name: p.value.name, legal_name: p.value.legal_name, country: p.value.country, registered_as: p.value.identifiers }, wanted_for: useOf(f, p), rules: rulesOf(f) });
/** Whether to use each firm. The reasons give a number the firm is registered under and each rule, as they stand now. */
export const firmQuestions: Inquiry = {
  ids: FIRM, reads: [Party, Raise], mayRead: [Investor, Policy], words: ["reasons"], settles: ["question", "options"],
  questions: (f) => firms(f).map((p) => {
    const numbers = (p.value.identifiers ?? []).map((i) => i.value);
    return {
      id: `${FIRM}${p.id}`, settled: questionOf(f, p), opensWith: { decides: { record: Partner.id } }, inputs: shownFor(f, p), held: { must: rulesOf(f), shows: shownFor(f, p) },
      refuse: (d) => numbers.some((n) => (d.reasons ?? []).some((r) => says(r.claim, n))) ? null : `it has to say the number the firm is registered under, ${numbers.join(" or ")}`,
    };
  }),
};

const recordOf = (f: Facts, p: Firm) => ({
  about: `Put ${p.value.name} on record as proposed for ${useOf(f, p)}, until the founder approves it. ${relationship(f, p)}`,
  basis: [p.id, ...raisesFor(f, p).map((r) => r.id), `${FIRM}${p.id}`],
});
/** The record of each firm, asked for from External relationships. */
export const recordsWanted: Asking = {
  from: "9.7.4.2", types: [Partner], reads: [Party, Raise], mayRead: [Investor, Partner],
  wants: (f) => firms(f).map((p) => ({ type: Partner, subject: { type: Party, id: p.id }, ...recordOf(f, p) })),
};

export const firmsEntry = ready("a bank or broker a raise names, with the number it is registered under, and what kind of money is wanted", [Party, Raise], (f) => firms(f).length > 0);
export const firmsExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const undone = [...notPut(f, firmQuestions), ...notAsked(f, recordsWanted)];
  return undone.length ? { ok: false, why: undone.join("; ") }
    : { ok: true, why: say({}, [`Asked about ${firms(f).map((p) => p.value.name).join(" and ")}.`, ...leftOut(putForward(f).filter((p) => !isKnown(p)).map((p) => p.value.name), "no register and number is known for it")]) };
};
