// The request for a safe link to each bank account (9.7.1.8): which account, which risks it answers, and the most that may
// leave in one payment. Code works those out, and a model only words the rules.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/import.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { briefFor, kept, leftOut, limitsOn, ready, say, todayOf, without, wordsOnly, wrongWords, type Kept } from "../../treasury-records.ts";

const FROM = "9.7.1.8";
const ONE_PERSON = "Whether any one person could both prepare and release a payment";

/** The accounts still in use whose bank is known. A link is set up with a bank, so without one there is nobody to set it up with. */
const accountsOf = (f: Facts): readonly Kept<MoneyAccount>[] => kept(f, MoneyAccount).filter(({ value: a }) => a["status"] !== "closed" && a["status"] !== "retired" && !a["closed"]);
const linked = (f: Facts): readonly Kept<MoneyAccount>[] => accountsOf(f).filter((a) => a.value.party);
const openRisks = (f: Facts): readonly Kept<Risk>[] => kept(f, Risk).filter((r) => r.value.status !== "closed");
/** The account ids a risk says it is about: it names each by its route, such as `money/main`. */
const about = (r: Kept<Risk>, account: string): boolean => (r.value.related ?? []).some((route) => route.split("/").at(-1) === account);
const risksTo = (f: Facts, account: string): readonly Kept<Risk>[] => openRisks(f).filter((r) => about(r, account));
const paymentLimits = (f: Facts) => limitsOn(f, /payment/i);

const nameOf = (a: Kept<MoneyAccount>): string => a.value.name ?? a.id;
const basisOf = (f: Facts, a: Kept<MoneyAccount>): readonly string[] => [a.id, ...risksTo(f, a.id).map((r) => r.id)];
const requestOf = (f: Facts, a: Kept<MoneyAccount>): Kept<Request> | undefined => kept(f, Request).find((r) => r.id === requestIdFor(Connection, a.id));

/** What the model is shown for one account: names, risks and limits, and never an account number or a balance. */
const shownFor = (f: Facts, a: Kept<MoneyAccount>) => ({
  account: { name: nameOf(a), bank: a.value.party },
  risks_to_this_account: risksTo(f, a.id).map(({ value: r }) => ({ title: r.title, cause: r.cause, consequence: r.consequence })),
  risks_that_name_no_account: openRisks(f).filter((r) => !r.value.related?.length).map((r) => r.value.title),
  most_in_one_payment: paymentLimits(f).flatMap((l) => l.amount ? [`${l.amount.value} ${l.amount.currency}`] : []),
});
const wrongAbout = (f: Facts, a: Kept<MoneyAccount>, words: string): string | null => {
  const shown = shownFor(f, a);
  return wrongWords(words, [shown.account.name, ...shown.risks_to_this_account.map((r) => r.title), ...shown.most_in_one_payment], shown);
};
/** Whether the request this activity raised no longer says what the records say. One a person has answered stands. */
const outdated = (f: Facts, a: Kept<MoneyAccount>): boolean => {
  const r = requestOf(f, a)?.value;
  return r?.from === FROM && r.status === "requested" && (JSON.stringify(r.basis) !== JSON.stringify(basisOf(f, a)) || wrongAbout(f, a, r.about) !== null);
};

export const toAsk = (f: Facts): readonly Brief[] => linked(f).filter((a) => !requestOf(f, a)).map((a) => {
  const id = requestIdFor(Connection, a.id);
  return { about: id, inputs: shownFor(f, a), fixed: { id, wants: Connection.id, from: FROM, raised: todayOf(f), status: "requested", basis: basisOf(f, a) } };
});
export const toReword = (f: Facts): readonly Brief[] => linked(f).filter((a) => outdated(f, a)).map((a) => {
  return { about: requestIdFor(Connection, a.id), inputs: shownFor(f, a), fixed: { ...without(requestOf(f, a)?.value, "about"), basis: basisOf(f, a) } };
});
/** Refuses words that leave out the account, a risk or the limit, or that bring in a number of their own. */
export const refuseRules = (d: Rec, f: Facts): string | null => {
  const a = linked(f).find((x) => requestIdFor(Connection, x.id) === d.id);
  return a && briefFor([...toAsk(f), ...toReword(f)], d) ? wrongAbout(f, a, String(d.value["about"])) : `${d.id} is no request to write now`;
};

/** Whether one person could do both, from who works in finance. Null while somebody's work is not known and only one person is named for it. */
const oneCouldDoBoth = (f: Facts): boolean | null => {
  const records = kept(f, People).map((p) => p.value), people = records.flatMap((p) => p.people), inFinance = people.filter((p) => p.hats?.includes("finance"));
  if (records.some((p) => p.mode === "solo")) return true;
  return inFinance.length > 1 ? false : inFinance.length === 0 || people.some((p) => !p.hats) ? null : true;
};

export const linkEntry = ready("an account whose bank is known, and the people of the business", [MoneyAccount, People], (f) => linked(f).length > 0);
export const linkExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const open = linked(f).filter((a) => !requestOf(f, a) || outdated(f, a)).map(nameOf);
  if (open.length) return { ok: false, why: `no request says how to set up the link to ${open.join(" and ")} as the records stand` };
  return { ok: true, why: say({ [ONE_PERSON]: oneCouldDoBoth(f) }, [...leftOut(accountsOf(f).filter((a) => !a.value.party).map(nameOf), "nothing says which bank holds it"), ...wordsOnly(paymentLimits(f))]) };
};
