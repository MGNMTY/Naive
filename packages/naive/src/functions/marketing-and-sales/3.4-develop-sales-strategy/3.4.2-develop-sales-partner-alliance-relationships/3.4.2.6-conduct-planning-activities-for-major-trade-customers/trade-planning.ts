// 3.4.2.6: which promotion is to be planned with which customer, which of their orders are late, and what is wrong with the
// goal and the agenda of the meeting.
import type { Facts } from "../../../../../engine/program/program.ts";
import type { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { all } from "../../../what-a-run-reads.ts";
import { names, says } from "../../../what-a-text-says.ts";
import { firstOf } from "../../what-is-wrong-with-a-draft.ts";
import { pairsOf, tradePrograms, type Pair } from "../trade-programs.ts";

export const PLANNING = "trade-planning-";
/** One meeting to call: a program with its first day and its owner, and one customer it names. */
export type Session = Pair & { readonly campaign: Campaign & { readonly starts: string; readonly owner: string }; readonly id: string; readonly now: Meeting | undefined };
const isReady = (c: Campaign): c is Session["campaign"] => c.starts !== undefined && !!c.owner;

/** The promotions that name a customer and say when they open and who answers for them. */
export const planned = (f: Facts): readonly Pair[] => pairsOf(f, tradePrograms(f).filter(isReady));
/** The meetings to hold: one before each of those promotions that has not opened yet, with each customer on record. */
export const sessions = (f: Facts): readonly Session[] => planned(f).flatMap((p) => {
  const { campaign } = p, id = `${PLANNING}${campaign.id}-${p.who}`;
  return isReady(campaign) && campaign.starts > f.today && p.customer ? [{ ...p, campaign, id, now: all(f, Meeting).find((m) => m.id === id) }] : [];
});
export const nameOf = (p: Pair): string => p.customer?.name?.trim() || p.who;

const ordersOf = (f: Facts, s: Session): readonly SalesOrder[] => all(f, SalesOrder).filter((o) => o.customer === s.who);
/** This customer's orders whose promised day has passed with no delivery. A draft was never placed, and nobody waits for a void one. */
const lateOrders = (f: Facts, s: Session): readonly SalesOrder[] =>
  ordersOf(f, s).filter((o) => (o.status ?? "draft") !== "draft" && o.status !== "void" && o.delivery?.promised_by !== undefined && o.delivery.promised_by < f.today && o.delivery.delivered_on === undefined);

/** All the worker is shown for one meeting. A meeting that is called already keeps the name the customer had then. */
export const planningInputs = (f: Facts, s: Session): Readonly<Record<string, unknown>> => ({
  ...(s.now ? { meeting: { title: s.now.title, goal: s.now.goal, agenda: s.now.agenda } } : { customer: nameOf(s) }),
  promotion: { name: s.campaign.name, opens: s.campaign.starts, products: s.campaign.products ?? [], owner: s.campaign.owner },
  late_orders: lateOrders(f, s).map((o) => ({ id: o.id, issue_date: o.issue_date, lines: o.lines.map((l) => ({ product: l.product, description: l.description, quantity: l.quantity })), promised_by: o.delivery?.promised_by })),
});

/** What is wrong with the goal and the agenda, by the records as they are now, or null. */
export const planningProblem = (m: Meeting, f: Facts, s: Session): string | null => {
  const late = lateOrders(f, s), others = new Set(ordersOf(f, s).filter((o) => !late.some((l) => l.id === o.id)).map((o) => o.id)), { owner, starts, name, products = [] } = s.campaign;
  const promotion = m.agenda.filter((a) => !late.some((o) => o.id === a.id)).map((a) => a.title).join(" ");
  return firstOf([
    !names(m.goal, starts) && `the goal does not name ${starts}, the day the promotion opens`,
    !says(m.goal, name) && `the goal does not name ${name}`,
    !s.now && !says(m.goal, nameOf(s)) && `the goal does not name ${nameOf(s)}`,
    !says(promotion, name) && `no agenda item says what ${name} needs`,
    ...products.map((p) => !names(promotion, p) && `no agenda item for the promotion names ${p}`),
    ...late.map((o) => { const a = m.agenda.find((x) => x.id === o.id); return !a ? `the late order ${o.id} is not on the agenda` : !(names(a.title, o.issue_date) && names(a.title, o.delivery?.promised_by ?? "")) && `the agenda item ${o.id} does not name the day it was ordered and the day it was promised for`; }),
    ...m.agenda.map((a) => firstOf([others.has(a.id) && `the order ${a.id} is on the agenda and is not late`, a.owner !== owner && `the agenda item ${a.id} is not given to ${owner}, who answers for the promotion`, a.status !== "pending" && `the agenda item ${a.id} is not pending`])),
  ]);
};
export const planningMoved = (f: Facts, s: Session): boolean => s.now?.status === "planned" && planningProblem(s.now, f, s) !== null;

/** Why the day a person gave cannot stand, or null. */
export const dayProblem = (m: Meeting, starts: string): string | null =>
  m.scheduled_for === undefined || Number.isNaN(Date.parse(m.scheduled_for)) ? "give the day and the time, such as 2027-03-01T09:00:00Z"
    : m.scheduled_for.slice(0, 10) >= starts ? `the promotion opens on ${starts}, so the meeting has to come before that day` : null;
/** Whether a meeting nobody has opened still lacks a day that comes before its promotion. */
export const lacksDay = (m: Meeting, f: Facts): boolean => { const s = sessions(f).find((x) => x.id === m.id); return s !== undefined && m.status === "planned" && dayProblem(m, s.campaign.starts) !== null; };
