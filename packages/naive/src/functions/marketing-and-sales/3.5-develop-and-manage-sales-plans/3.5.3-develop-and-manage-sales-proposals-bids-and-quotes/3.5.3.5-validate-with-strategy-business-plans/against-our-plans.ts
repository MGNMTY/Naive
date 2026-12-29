// 3.5.3.5 "Validate with strategy/business plans": adds the choices to the question 3.5.3.3 started, each with its case from
// our goals and our cash, and puts it to a person. It starts no question and answers none.
import { modify, own, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, ofOwn, task, type Brief, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { besideTheirs } from "../../../reasons-and-choices.ts";
import { all, fileOf, refusedIn, verdict } from "../../../what-a-run-reads.ts";
import { BID, cashShown, dayOf, hasChoices, isOld, notLost, poorChoices, shown, text, without } from "../what-a-bid-rests-on.ts";

export const prompts = {
  choices: { id: "weighTheBid", text: `Read the question, its reasons, the sale, our goals and our cash. Write the two choices a person has, and what further work winning could open up.
In candidates write two: id bid, label Bid, and id do-not-bid, label Do not bid. In why, make the case for each in a few plain sentences: how the work fits what we are good at, as the reasons say, which goal it counts toward or sets back, what the sale is worth, and whether our cash is short. In evidence, name the file of each record the case rests on.
Say plainly what is not known. What the work costs us is not on record, so say that nobody can say yet whether we can carry it, and recommend neither choice. When the sale has no value, say that its worth is not on record. When no goal is shown, say that none is on record. When a goal is not agreed yet, say so. When no cash is shown, say that our cash was not looked at. When the cash figures are more than a month old, say what they showed and give their day, written as the record writes it. The cash amount is in the smallest unit of its currency. Never write a share, a margin or another sum you worked out.
In outcomes, write one for each piece of further work the note on the sale points to: what we expect, by which day, how we would know, and result pending. When the note points to none, leave outcomes out.
When stands shows choices that are there already and every word still holds, answer with an empty array. Otherwise write them again, keep what still holds word for word, and give outcomes as an empty list when what stood there no longer holds.` },
};

const IDS = { ids: [BID] } as const, CHOICES = ["bid", "do-not-bid"], WEIGH = "3.5.3.5.N1";

/** The bid questions a person has still to see or to answer, each with its sale. A sale we said not to pursue has none. One that has its choices and is deferred was put off by a person. */
const toWeigh = (f: Facts): readonly { readonly d: DecisionRecord; readonly o: Opportunity }[] => all(f, Opportunity).filter((o) => notLost(o) && (o.pursuit === undefined || o.pursuit.call === "pursue")).flatMap((o) =>
  all(f, DecisionRecord).filter((d) => d.id === `${BID}-${o.id}` && (d.status === "open" || (d.status === "deferred" && !hasChoices(d, CHOICES)))).map((d) => ({ d, o })));

/** What we aim for. A goal with no status is proposed, as its lifecycle says, and one that is met, missed or dropped is no aim any more. */
const goals = (f: Facts): readonly Goal[] => all(f, Goal).filter((g) => ["active", "proposed"].includes(g.status ?? "proposed"));
const goalAt = (g: Goal): string => fileOf(Goal, g.id), CASH = fileOf(MoneySummary);
const inputsOf = (f: Facts, d: DecisionRecord, o: Opportunity) => ({
  question: shown(fileOf(DecisionRecord, d.id), d, "question", "reasons"),
  sale: shown(fileOf(Opportunity, o.id), o, "title", "value", "note"),
  goals: goals(f).map((g) => ({ ...shown(goalAt(g), g, "statement"), agreed: g.status === "active" })),
  cash: cashShown(all(f, MoneySummary)[0], CASH, f.today),
  stands: hasChoices(d, CHOICES) ? { candidates: d.candidates, outcomes: d.outcomes } : null,
});

/** What is wrong with a draft of the choices, or null. */
const poorWeighing = (r: Rec, f: Facts): string | null => {
  const found = toWeigh(f).find((x) => x.d.id === r.id), { candidates = [], outcomes = [] } = r.value as DecisionRecord, [money] = all(f, MoneySummary);
  if (!found) return `${r.id} is no question that waits for its choices`;
  const poor = poorChoices(found.d, candidates, CHOICES, [fileOf(DecisionRecord, r.id), fileOf(Opportunity, found.o.id), ...goals(f).map(goalAt), ...(money ? [CASH] : [])]);
  if (poor !== null) return poor;
  if (money && isOld(money, f.today) && !candidates.some((c) => c.why?.includes(dayOf(money.as_of)))) return `our cash was last looked at on ${dayOf(money.as_of)}, and no choice says so`;
  if (outcomes.length && !text(found.o.note)) return "no note on the sale points to further work, so there is no outcome to expect";
  const vague = outcomes.find((x) => !text(x.by) || !text(x.measure) || (x.result ?? "pending") !== "pending");
  return vague ? `the outcome ${vague.id} needs the day it should show, how we would know, and result pending` : null;
};

export const againstOurPlans = activity({
  title: "Validate with strategy/business plans",
  entry: ofOwn("3.5.3", { says: "a question of whether to bid (a decision record) that nobody has answered or put off, on a sale (opportunity) that is not lost and that nobody turned down", reads: [DecisionRecord, Opportunity].map(placeOf), holds: (f) => toWeigh(f).length > 0 }, own(DecisionRecord, IDS.ids)),
  exit: ofOwn("3.5.3", {
    says: "each question of whether to bid has both choices, with a case for each, and is put to a person",
    reads: [DecisionRecord, Opportunity, Goal, MoneySummary].map(placeOf),
    check: (f) => verdict([...refusedIn(f, WEIGH), ...toWeigh(f).filter(({ d }) => d.status !== "open" || !hasChoices(d, CHOICES)).map(({ d }) => `${d.id} has no choices yet, so nobody is asked`)],
      "each question of whether to bid is put to a person", [without(f, Goal, "what we aim for"), without(f, MoneySummary, "what cash we have")]),
  }, own(DecisionRecord, IDS.ids)),
  tasks: {
    // One write gives the choices and opens the question, so a run that stops halfway never leaves one that looks put off.
    [WEIGH]: task.worker.generate({
      title: "Write the choices and put the question to a person", act: modify(DecisionRecord, ["candidates", "outcomes", "status"], IDS), reads: [Opportunity], mayRead: [Goal, MoneySummary],
      fills: ["id", "candidates", "outcomes"], prompt: prompts.choices, refuse: poorWeighing,
      each: (f): readonly Brief[] => toWeigh(f).map(({ d, o }) => ({ about: d.id, inputs: inputsOf(f, d, o), fixed: { status: "open" } })),
      finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(r.value, all(f, DecisionRecord).find((d) => d.id === r.id)) } }),
    }),
  },
});
