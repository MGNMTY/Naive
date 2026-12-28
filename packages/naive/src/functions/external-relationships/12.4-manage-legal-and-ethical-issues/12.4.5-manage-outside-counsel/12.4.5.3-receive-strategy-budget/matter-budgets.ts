// 12.4.5.3 "Receive strategy/budget": the plan and the budget a lawyer sends for a matter. Finance is asked for room in
// the budget when a person chooses the lawyer, and again when the lawyer's own figure differs. A person then says yes or no
// to the lawyer's budget, because it commits money. The lawyer is given no work before that yes.
//
// Not built: nothing brings a document in from outside, so a person or an importer writes the budget record.

import { create, modify, modifyRaised, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import type { MatterBudget as Sent } from "../../../../../records/types/records.d.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { askedFor, overtaken, owed, toCorrect, toRaise, type Ask } from "../asks.ts";
import { acceptedBudget, latestBudget, stageOf, totalOf } from "../budgets.ts";
import { chosen, forCounsel, matters, underWay } from "../matters.ts";
import { nameOf } from "../privacy.ts";
import { amounts, money, named, partyName, sums } from "../records.ts";

/** What Finance is asked for: room for each engagement, at the matter's own figure until the lawyer sends one. */
const rooms = (f: Facts): readonly Ask[] => matters(f).filter(underWay).flatMap((m): readonly Ask[] => {
  const c = chosen(f, m);
  if (c.is !== "party") return [];
  const who = partyName(f, c.party), guess = sums(forCounsel(m).map((t) => t.cost)), b = latestBudget(f, m, c.party), sum = b ? totalOf(b) : guess;
  const figure = sum.length ? `Room for ${amounts(sum)} in the budget` : "Room in the budget";
  const said = b ? `${who} gives that figure in ${b.id}. Read it and say what you find.${guess.length ? ` The business expected ${amounts(guess)}.` : ""}` : guess.length ? "It is what the business expects, and the lawyer has sent no figure yet." : "Nobody has said yet what it may cost.";
  return [{ wants: Budget, matter: m, on: [Party, c.party], from: "12.4.5.3", figure, about: `${figure} for ${who} to act in ${nameOf(m)}. ${said}` }];
});
const roomReads = [Request, MatterBudget, Party, People] as const;
/** Asks for room in the budget. */
export const askRoom = task.code.compute({
  title: "Ask for room in the budget",
  act: create(Request),
  reads: [LegalMatter],
  mayRead: [DecisionRecord, ...roomReads],
  compute: (f) => toRaise(f, rooms(f)),
});
/** Corrects the figure while nobody has answered. */
export const correctRoom = task.code.compute({
  title: "Correct the room asked for when the lawyer's figure is another",
  act: modifyRaised(Request, ["about"]),
  reads: [LegalMatter],
  mayRead: [DecisionRecord, ...roomReads],
  compute: (f) => matters(f).flatMap((m) => toCorrect(f, "12.4.5.3", m, rooms(f))),
});

const sent = (r: Rec): Sent => r.value as Sent;
/** Whether a budget is the one to look at: the latest from the lawyer a person chose. */
const current = (r: Rec, f: Facts): boolean => matters(f).some((m) => { const c = chosen(f, m); return underWay(m) && c.is === "party" && latestBudget(f, m, c.party)?.id === r.id; });

const stageInWords = (s: Sent["stages"][number]): string => [
  `- ${s.name}: ${money(s.cost)}`, ...(s.hours === undefined ? [] : [`${s.hours} hours`]), ...(s.by ? [`by ${s.by}`] : []), ...(s.expenses ?? []).map((e) => `and ${money(e.amount)} for ${e.what}`),
].join(", ");
/** A budget as the person who judges it reads it, beside what the business expected. */
export const budgetInWords = (r: Rec, f: Facts): string => {
  const b = sent(r), m = matters(f).find((x) => x.id === b.matter), guess = m ? sums(forCounsel(m).map((t) => t.cost)) : [];
  return [
    `A yes accepts ${amounts(totalOf(b))} from ${partyName(f, b.from)} for ${m?.name ?? b.matter}.${guess.length ? ` The business expected ${amounts(guess)}.` : ""}`,
    `How they will handle it: ${b.plan ?? "they do not say"}`, ...(b.expected_result ? [`What they expect: ${b.expected_result}`] : []),
    "The stages:", ...b.stages.map(stageInWords),
    ...(b.rates?.length ? ["The rates:", ...b.rates.map((x) => `- ${x.who}: ${money(x.rate)} an hour`)] : ["They give no rates."]),
    `What the figures rest on: ${b.assumptions?.length ? named(b.assumptions) : "they do not say"}`, `How a change is agreed: ${b.change_rule ?? "they do not say"}`,
    ...(b.finance_found ? [`What Finance found: ${b.finance_found}`] : ["Finance has not said what it found."]),
  ].join("\n");
};

/** The task a person settles: whether the business accepts the cost. */
export const acceptBudget = task.person({
  title: "Accept or turn down each budget",
  act: modify(MatterBudget, ["status", "questions"]),
  reads: [MatterBudget],
  mayRead: [LegalMatter, DecisionRecord, Party],
  asks: { id: "accept-matter-budget", text: "Does the business accept what this lawyer says the matter will cost? With a yes, the lawyer is given the work and each bill is held against these figures. With a no, say what is missing or must change. It then waits for a new budget record with the next `version`, and no work is given meanwhile." },
  confirm: { status: "approved" },
  reject: (why) => ({ status: "draft", questions: [why || "The business did not accept the cost"] }),
  right: () => "spend-money",
  only: (r, f) => (stageOf(sent(r)) === "in-review" || (stageOf(sent(r)) === "draft" && !sent(r).questions?.length)) && current(r, f),
  shows: budgetInWords,
});

/** The activity's exit check: each engagement has a request for room, and a budget the business accepted or the reason there is none yet. */
export const budgeted: Check = {
  says: "each engagement has a budget request, and a budget the business accepted",
  reads: [LegalMatter, DecisionRecord, ...roomReads].map(placeOf),
  check: (f) => {
    const late = owed(f, "12.4.5.3", matters(f), rooms(f));
    if (late.length) return { ok: false, why: `${named(late)} ${late.length === 1 ? "is" : "are"} not asked as the records stand` };
    const rows = matters(f).filter(underWay).flatMap((m) => { const c = chosen(f, m); return c.is === "party" ? [{ m, who: partyName(f, c.party), yes: acceptedBudget(f, m, c.party), last: latestBudget(f, m, c.party) }] : []; });
    const lowers = [...rows.flatMap(({ m, who, yes, last }) => [
      ...(!last ? [`${who} has sent no budget for ${nameOf(m)}, so no work is given yet`] : last.id === yes?.id ? [] : last.questions?.length ? [`${last.id} waits for a budget record from ${who} with version ${last.version + 1}: ${last.questions.at(-1)}`] : [`${last.id} waits for a person`]),
      ...(yes && !yes.finance_found ? [`${yes.id} was accepted, and Finance has not said what it found in it`] : []),
      ...(yes?.serves ?? []).filter((s) => !s.backs).map((s) => `${s.function} does not stand behind the cost of ${nameOf(m)}`),
    ]), ...rooms(f).flatMap((a) => { const r = askedFor(f, a); return r?.status === "rejected" ? [`${r.id} was turned down`] : []; }),
      ...matters(f).filter(underWay).flatMap((m) => overtaken(f, "12.4.5.3", m, rooms(f)).filter((id) => !rooms(f).some((a) => id.includes(a.on[1]))).map((id) => `${id} was approved for a firm that no longer acts, so tell Finance`))];
    const said = rows.flatMap(({ m, yes }) => yes ? [`${nameOf(m)} has an accepted budget of ${amounts(totalOf(yes))}`] : []);
    return { ok: true, why: said.length ? named(said) : rows.length ? "room in the budget is asked for" : "no lawyer from outside is engaged", ...(lowers.length ? { lowers: lowers.join("; ") } : {}) };
  },
};
