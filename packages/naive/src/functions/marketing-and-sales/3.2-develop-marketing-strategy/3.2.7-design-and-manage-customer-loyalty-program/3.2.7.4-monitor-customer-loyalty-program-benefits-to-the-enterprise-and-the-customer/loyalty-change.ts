// 3.2.7.4 "Monitor customer loyalty program benefits to the enterprise and the customer": when a program does less than it
// was meant to, one question on what to change. Code counts the orders. Whether they show that the program falls short of
// its aim is the worker's to say, and it may say that they do not. What the program costs and brings is stored nowhere.
//
// The question belongs to the month of the latest order counted. While one is open the program gets no second.
// Who is a member cannot be read yet, so every customer an order names is looked at, and the worker is told to say so in the reasons.
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Facts, Guard } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { citedIn, type Reason } from "../../../reasons-and-choices.ts";
import { eachMonthUnder } from "../../../records-under-one-name.ts";
import { all, stillNeeds } from "../../../what-a-run-reads.ts";
import { says } from "../../../what-a-text-says.ts";
import { LEAVE, questionAsked, questionTasks, type Occasion, type Topic, type Words } from "../../one-open-question.ts";
import { citesWrongly } from "../../what-a-reason-cites.ts";

const MONEY = MoneySummary.id;
/** The most orders and answers a worker is shown, the latest first to go in. */
const SHOWN = 60;

const running = (f: Facts): readonly LoyaltyProgram[] => all(f, LoyaltyProgram).filter((p) => p.status === "active");
const judgeable = (f: Facts): readonly LoyaltyProgram[] => running(f).filter((p) => p.purpose !== undefined && p.purpose.trim() !== "");
/** The orders that show whether the same customer came back, oldest first: accepted ones that name their customer. */
const counted = (f: Facts): readonly SalesOrder[] => all(f, SalesOrder).filter((o) => o.customer !== undefined && (o.status === "issued" || o.status === "settled" || o.status === "disputed"))
  .toSorted((a, b) => a.issue_date < b.issue_date ? -1 : a.issue_date > b.issue_date ? 1 : 0);
/** What customers who buy said in a survey, in their own words. */
const answersOf = (f: Facts): readonly SurveyResponse[] => { const buyers = new Set(counted(f).map((o) => o.customer)); return all(f, SurveyResponse).filter((s) => s.customer !== undefined && buyers.has(s.customer) && textsOf(s).length > 0).toSorted((a, b) => (a.answered_at ?? "") < (b.answered_at ?? "") ? -1 : (a.answered_at ?? "") > (b.answered_at ?? "") ? 1 : 0).slice(-SHOWN); };
const textsOf = (s: SurveyResponse): readonly string[] => (s.answers ?? []).flatMap((a) => a.text ? [a.text] : []);

/** How many orders each customer placed in each month. */
const countsOf = (orders: readonly SalesOrder[]) => [...new Set(orders.map((o) => `${o.issue_date.slice(0, 7)} ${o.customer}`))].map((key) => {
  const month = key.slice(0, 7), customer = key.slice(8), of = orders.filter((o) => o.customer === customer && o.issue_date.startsWith(month));
  return { customer, month, orders: of.length, days: of.map((o) => o.issue_date) };
});

const cites = (r: Reason, ref: string): boolean => citedIn([r]).includes(ref);
const wrongWith = (f: Facts, p: LoyaltyProgram) => (w: Words): string | null => {
  const orders = counted(f), latest = orders.at(-1), said = answersOf(f), net = all(f, MoneySummary)[0]?.monthly_net, words = w.candidates.map((c) => `${c.label} ${c.why ?? ""}`).join("\n"), cost = p.cost_per_redemption;
  const known = new Map<string, unknown>([[p.id, p], ...orders.map((o) => [o.id, o] as const), ...said.map((s) => [s.id, s] as const), ...(net ? [[MONEY, { monthly_net: net }] as const] : [])]);
  if (![...w.off, ...w.candidates.map((c) => c.id)].includes(LEAVE)) return `one choice is to leave the program as it is, with the id ${LEAVE}`;
  for (const c of w.candidates) {
    const lost = (c.evidence ?? []).find((e) => !known.has(e)), quoted = said.filter((s) => (c.evidence ?? []).includes(s.id));
    if (lost !== undefined) return `the choice ${c.id} rests on ${lost}, which is no record this may rest on now`;
    if (quoted.length && !quoted.some((s) => textsOf(s).some((t) => says(`${c.label} ${c.why ?? ""}`, t)))) return `the choice ${c.id} names a customer's answer and does not quote it`;
  }
  if (said.length && !w.candidates.some((c) => said.some((s) => (c.evidence ?? []).includes(s.id)))) return "a customer said what they think of it, and no choice is drawn from that";
  if (cost && !says(words, cost.value)) return `no choice says that a redemption costs ${cost.value} ${cost.currency}`;
  if (!w.reasons.some((r) => cites(r, p.id) && says(r.claim, p.purpose!))) return `no reason quotes what the program is for: "${p.purpose}"`;
  if (latest && !w.reasons.some((r) => cites(r, latest.id) && says(r.claim, latest.issue_date))) return `no reason names the latest order, ${latest.id} of ${latest.issue_date}`;
  const pays = w.reasons.filter((r) => cites(r, MONEY)), way = net && net.amount > 0 ? "for" : "against";
  if (net && !pays.length) return "no reason says whether the business can pay for more";
  if (pays.some((r) => r.kind !== way)) return `what is left each month is ${net?.amount}, which speaks ${way} giving more`;
  return w.reasons.map((r) => citesWrongly(r, known)).find((x) => x !== null) ?? null;
};

const occasions = (f: Facts): readonly Occasion[] => {
  const orders = counted(f), month = orders.at(-1)?.issue_date.slice(0, 7), money = all(f, MoneySummary)[0];
  return month === undefined ? [] : judgeable(f).map((p) => {
    const name = `loyalty-change-${p.id}`, id = `${name}-${month}`, mine = eachMonthUnder(all(f, DecisionRecord), name);
    return {
      id, stands: mine.find((d) => d.status === "open") ?? mine.find((d) => d.id === id), opens: true,
      settled: { question: `${p.name} does less than it is meant to. What should change?`, decides: { record: LoyaltyProgram.id } },
      shown: {
        program: { id: p.id, name: p.name, purpose: p.purpose, earns: p.earns, redeems: p.redeems, cost_per_redemption: p.cost_per_redemption, starts: p.starts },
        orders: orders.slice(-SHOWN).map((o) => ({ id: o.id, customer: o.customer, issue_date: o.issue_date })), orders_by_customer_and_month: countsOf(orders.slice(-SHOWN)),
        ...(money?.monthly_net ? { [MONEY]: { left_each_month_in_minor_units: money.monthly_net } } : {}),
        answers: answersOf(f).map((s) => ({ id: s.id, customer: s.customer, answers: s.answers })),
      },
      wrong: wrongWith(f, p),
    };
  });
};

const aimless = (f: Facts): readonly string[] => running(f).filter((p) => !judgeable(f).includes(p)).map((p) => `${p.id} (a loyalty program) does not say what it is meant to change, so whoever designed it has to say it`);
export const followed: Guard = {
  says: "a loyalty program in use says what it is for, and an order names the customer who placed it",
  reads: [LoyaltyProgram, SalesOrder].map(placeOf),
  lacks: (f) => [...(judgeable(f).length ? [] : [stillNeeds("a loyalty program in use says what it is meant to change", aimless(f))]), ...(counted(f).length ? [] : ["a sales order that is accepted names its customer"])].join(" and "),
  holds: (f) => judgeable(f).length > 0 && counted(f).length > 0,
};

const RULES = `candidates holds each change worth weighing, and leaving the program as it is with the id ${LEAVE}. Draw a change from what customers said in answers, and quote the words it answers in its why. When there are no answers, put no wish in a customer's mouth: offer to remind members of what the program gives them. When cost_per_redemption is shown, say in a why what one redemption costs. Give each a short id, a short label, a why that makes its honest case, proposed_by with kind agent, and in evidence the ids of the records it rests on. reasons says what the orders mean for the business and for those who buy: one claim quotes the program's purpose, names the latest order's day and how many orders were placed, and says that who is a member cannot be read yet; it cites the order with locator issue_date and the program with locator purpose. When ${MONEY} is shown, one claim says whether the business can pay for more, with kind for when more than nothing is left each month and against when not, citing ref ${MONEY} with locator monthly_net. Each reason names its records in citations. Use no count, sum or wish that is not shown.`;
export const prompts = {
  open: { id: "openLoyaltyChange", text: `Hold what customers did, as counted here, against what this loyalty program is meant to change. When they do what it is meant to bring about, answer with an empty array. When they do not, set out for a person what could be changed. ${RULES}` },
  again: { id: "redrawLoyaltyChange", text: `Nobody has answered this question yet, and a record behind it changed: no_longer_holds says what no longer holds. Draw the choices and the reasons up again from what is shown. now holds the words as they are. Keep word for word what still holds. ${RULES}` },
  propose: { id: "proposeLoyaltyChange", text: "A person answered this question, and a record behind it has changed since: no_longer_holds says what. The answer stays in force. Weigh again what should change, from the records as they are now. When something else is now the better answer, write proposed with its id in answer and drafted_by with kind agent. When that is none of the choices there, add it to candidates with an id nobody used, a label, a why, proposed_by with kind agent, and in evidence the ids of the records it rests on. Do not reword a choice that is there. When the answer still holds, answer with an empty array." },
} as const;

const topic: Topic = { at: "3.2.7.4", ids: ["loyalty-change-"], reads: [LoyaltyProgram, SalesOrder], mayRead: [MoneySummary, SurveyResponse], occasions, prompts, mayFindNothing: true, addsChoices: true };
export const changeTasks = questionTasks(topic);
export const changeAsked = questionAsked(topic, (f) => aimless(f).join("; ") || null);
