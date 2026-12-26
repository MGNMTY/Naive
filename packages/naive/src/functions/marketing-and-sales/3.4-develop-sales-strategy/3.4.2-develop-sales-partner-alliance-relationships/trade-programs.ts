// The trade programs as 3.4.2.6, 3.4.2.10 and 3.4.2.12 read them: a trade program is a campaign of that kind, whatever its
// id, and the customers it is open to are the major customers the business plans with and tells.
import type { Facts } from "../../../../engine/program/program.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { recordsOf } from "../what-the-words-rest-on.ts";

/** The trade programs nobody has called off and that are not over. Pure. */
export const tradePrograms = (f: Facts): readonly Campaign[] =>
  recordsOf(f, Campaign).filter((c) => c.kind === "trade-program" && c.status !== "cancelled" && c.status !== "completed" && !(c.ends !== undefined && c.ends < f.today));

/** One trade program and one customer it names. `customer` is missing when the business has no record of them. */
export type Pair = { readonly campaign: Campaign; readonly who: string; readonly customer: Customer | undefined };
/** Each customer of each of these programs. Pure. */
export const pairsOf = (f: Facts, programs: readonly Campaign[]): readonly Pair[] => {
  const known = new Map(recordsOf(f, Customer).map((c) => [c.id, c]));
  return programs.flatMap((campaign) => [...new Set(campaign.trade_terms?.open_to?.customers ?? [])].map((who) => ({ campaign, who, customer: known.get(who) })));
};
/** The customers a program names that the business has no record of, said so that whoever wrote the program can answer. Pure. */
export const unknown = (pairs: readonly Pair[]): readonly string[] =>
  pairs.filter((p) => !p.customer).map((p) => `the trade program ${p.campaign.id} names the customer ${p.who}, and no customer record has that id`);
