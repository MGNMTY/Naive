// 3.4.2.12: which customer has to be told of which promotion and its days, and what is wrong with the line on that message.
import type { Facts } from "../../../../../engine/program/program.ts";
import type { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { all } from "../../../what-a-run-reads.ts";
import { names, says } from "../../../what-a-text-says.ts";
import { firstOf } from "../../what-is-wrong-with-a-draft.ts";
import { pairsOf, tradePrograms, type Pair } from "../trade-programs.ts";

export const NOTICE = "trade-notice-";
type Agreed = Campaign & { readonly starts: string; readonly ends: string };
/** One message to send: the promotion and its days, and one customer. New days make a new one. */
export type Notice = Pair & { readonly campaign: Agreed; readonly id: string; readonly now: Interaction | undefined };
const isAgreed = (c: Campaign): c is Agreed => c.status === "active" && c.starts !== undefined && c.ends !== undefined;

/** The customers named by a promotion that a person has started and that has its days. */
export const toTell = (f: Facts): readonly Pair[] => pairsOf(f, tradePrograms(f).filter(isAgreed));
/** The message each of them is owed, for each customer on record. */
export const notices = (f: Facts): readonly Notice[] => toTell(f).flatMap((p) => {
  const { campaign } = p;
  if (!isAgreed(campaign) || !p.customer) return [];
  const id = `${NOTICE}${campaign.id}-${p.who}-${campaign.starts}-${campaign.ends}`;
  return [{ ...p, campaign, id, now: all(f, Interaction).find((x) => x.id === id) }];
});

/** What is wrong with what a message is said to be about, or null. It names the promotion and its two days, and no other day written year first. */
export const aboutProblem = (about: string, n: Notice): string | null => {
  const { name, starts, ends } = n.campaign, stray = (about.match(/\d{4}-\d{2}-\d{2}/g) ?? []).filter((d) => d !== starts && d !== ends);
  return firstOf([!says(about, name) && `it does not name ${name}`, ...[starts, ends].map((d) => !names(about, d) && `it does not name ${d}`), stray.length > 0 && `${stray.join(", ")} is no day of this promotion`]);
};
/** Whether nobody has said yet that a message that is still owed went out. */
export const isUnsent = (x: Interaction, f: Facts): boolean => x.by === undefined && notices(f).some((n) => n.id === x.id);
