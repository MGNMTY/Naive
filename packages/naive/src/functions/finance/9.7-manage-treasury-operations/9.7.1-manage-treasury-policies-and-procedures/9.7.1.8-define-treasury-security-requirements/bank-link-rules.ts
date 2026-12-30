// The request for a safe link to each bank account (9.7.1.8): which account, which risks it answers, and the most that may
// leave in one payment. Code works those out, and a model only words the rules.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { limitsOn, ready, wordsOnly } from "../../treasury-records.ts";
import { leftOut, saysFigures } from "../../../figures-and-words.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { askedFor, type Asking } from "../../../asks-for-records.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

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
/** What the model is shown for one account: names, risks and limits, and never an account number or a balance. */
const shownFor = (f: Facts, a: Kept<MoneyAccount>) => ({
  account: { name: nameOf(a), bank: a.value.party },
  risks_to_this_account: risksTo(f, a.id).map(({ value: r }) => ({ title: r.title, cause: r.cause, consequence: r.consequence })),
  risks_that_name_no_account: openRisks(f).filter((r) => !r.value.related?.length).map((r) => r.value.title),
  most_in_one_payment: paymentLimits(f).flatMap((l) => l.amount ? [`${l.amount.value} ${l.amount.currency}`] : []),
});
/** The request for a safe link to each account whose bank is known. The model words the rules, and names the account, each risk to it and the most in one payment as they are written. */
export const linksWanted: Asking = {
  from: "9.7.1.8", types: [Connection], about: { [Connection.id]: [MoneyAccount] }, reads: [MoneyAccount], mayRead: [Risk, Policy],
  wants: (f) => linked(f).map((a) => {
    const shows = shownFor(f, a);
    return { type: Connection, subject: { type: MoneyAccount, id: a.id }, basis: basisOf(f, a), about: { shows, must: [shows.account.name, ...shows.risks_to_this_account.map((r) => r.title), ...shows.most_in_one_payment] } };
  }),
};

/** Whether one person could do both, from who works in finance. Null while somebody's work is not known and only one person is named for it. */
const oneCouldDoBoth = (f: Facts): boolean | null => {
  const records = kept(f, People).map((p) => p.value), people = records.flatMap((p) => p.people), inFinance = people.filter((p) => p.hats?.includes("finance"));
  if (records.some((p) => p.mode === "solo")) return true;
  return inFinance.length > 1 ? false : inFinance.length === 0 || people.some((p) => !p.hats) ? null : true;
};

export const linkEntry = ready("an account whose bank is known, and the people of the business", [MoneyAccount, People], (f) => linked(f).length > 0);
export const linkExit = askedFor(linksWanted, "every account whose bank is known has a request for a safe link that says what the records say",
  saysFigures("the figure is said", [MoneyAccount, Risk, People, Policy], (f) => ({ [ONE_PERSON]: oneCouldDoBoth(f) }),
    (f) => [...leftOut(accountsOf(f).filter((a) => !a.value.party).map(nameOf), "nothing says which bank holds it"), ...wordsOnly(paymentLimits(f))]));
