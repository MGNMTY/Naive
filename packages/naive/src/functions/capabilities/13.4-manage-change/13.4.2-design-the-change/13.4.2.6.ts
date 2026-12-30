// capabilities 13.4.2.6 "Develop rewards/incentives plan": whether and how taking up a change is rewarded, one fair way to
// choose, and the money it takes. It does what ./writes.ts says of it.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, allOf, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";
import { budgets, changes, changeUnderWay, list, oneForEach, show, someReady, text } from "./change.ts";

export const prompts = {
  waysToReward: {
    id: "waysToReward",
    text: "In options, list ways to reward people for taking up this change, each in one or two plain sentences: ways that cost nothing, ways that cost money, and no reward at all. Reward what the change should bring and nothing else. For a way that costs money, say what it would take and from which planned line of the budget, with the figure and the month you are given. When months_not_covered names any, say in that option which months the budget does not cover. When you are given no budget, put the ways that cost nothing first, and say of each other way that there is no budget yet to take it from. Do not say which is best, because a person chooses.",
  },
  choosingFairly: {
    id: "choosingFairly",
    text: "Write one way of choosing who is rewarded for this change, the same for everyone. In name, put the name of the change and that this is how people are chosen. In steps, write three or four short steps: anyone may put a person forward, somebody checks the work against what the change asks of people, and one person who was not put forward says yes or no and tells them why. The one who runs the change checks and the one who sponsors it says yes, unless the records name nobody. Set control_point to true on the check and on the yes. In by, name only a person or role you are given, or anyone.",
  },
} as const;

/** The changes that say what should get better, which is what a reward has to encourage. */
const withAim = (f: Facts): readonly Rec[] => changes(f).filter((c) => list(c, "benefits").length > 0);
const next = (month: string): string => { const [y = 0, m = 0] = month.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; };
/** The months the change still runs after the last budget ends. None when there is no budget, or no day the change ends. */
const notCovered = (f: Facts, c: Rec): readonly string[] => {
  const last = budgets(f).map((b) => text(b, "end")).toSorted().at(-1), out: string[] = [];
  if (last === undefined) return out;
  for (let m = next(last); m <= text(c, "ends").slice(0, 7); m = next(m)) out.push(m);
  return out;
};
const REWARDS = "rewards-for", CHOOSING = "choosing-rewards-for", MONEY = "rewards-for-a-change";
const DECIDED = ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] as const;

export const rewards = activity({
  title: "Develop rewards/incentives plan",
  entry: both(changeUnderWay, someReady(`${placeOf(Project)} holds a change that says what should get better`, [Project], withAim)),
  exit: allOf(
    leftBehind("a person decided whether and how taking up the change is rewarded", [
      { record: DecisionRecord, which: (r) => r.id.startsWith(`${REWARDS}-`), fields: DECIDED },
      { record: Process, which: (r) => r.id.startsWith(`${CHOOSING}-`), fields: ["id", "name", "purpose", "owner", "trigger", "steps", "status"], unless: "nobody has to be chosen for the reward" },
      { record: Request, which: requestsFor(Budget, MONEY), fields: RAISED, unless: "the reward costs no money" },
    ], [Budget]),
    oneForEach(DecisionRecord, withAim, (id) => `${REWARDS}-${id}`),
  ),
  tasks: {
    "13.4.2.6.N1": leaving(task.worker.generate({
      title: "List the ways to reward people for the change", act: create(DecisionRecord, "id", { ids: [`${REWARDS}-`] }), reads: [Project], mayRead: [Budget], prompt: prompts.waysToReward, fills: ["options"],
      each: (f) => withAim(f).map((c) => {
        const id = `${REWARDS}-${c.id}`;
        return {
          about: id, fixed: { id, question: "How do we reward people for taking up this change?", status: "open" },
          inputs: { change: show([c], "name", "benefits", "deliverables", "ends"), budgets: show(budgets(f), "currency", "end", "lines"), months_not_covered: notCovered(f, c) },
        };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.2.6.N2": task.person({
      title: "Choose whether and how people are rewarded", act: create(DecisionRecord, "id", { ids: [`${REWARDS}-`] }), reads: [Project], mayRead: [Budget],
      only: stillToSay([`${REWARDS}-`], ["answer", "reasons", "decided_by"]), asks: { id: "reward", text: "Which of these ways to reward people do you want? Why would it make people work the new way, could it feel unfair to anyone, and who approves it?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.4.2.6.N3": leaving(task.worker.generate({
      title: "Write one way of choosing who is rewarded", act: create(Process, "id", { ids: [`${CHOOSING}-`] }), reads: [Project], prompt: prompts.choosingFairly, fills: ["name", "steps"],
      each: (f) => withAim(f).map((c) => {
        const id = `${CHOOSING}-${c.id}`;
        return { about: id, inputs: { change: show([c], "name", "benefits", "deliverables", "manager", "sponsor") }, fixed: { id, purpose: "Everyone is put forward and chosen in the same way.", owner: text(c, "sponsor"), status: "draft" } };
      }),
    }), ["trigger"]),
    "13.4.2.6.N4": task.person({
      title: "Say when people are put forward", act: create(Process, "id", { ids: [`${CHOOSING}-`] }), reads: [Project],
      only: stillToSay([`${CHOOSING}-`], ["trigger"]), asks: { id: "putForward", text: "Does somebody have to be chosen or checked for the reward? If so, when are people put forward? Say no when nobody has to be chosen." }, fill: ["trigger"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the money the reward takes", from: "13.4.2.6", wants: Budget, subject: MONEY, reads: [Project], mayRead: [Budget],
      question: { id: "rewardCost", text: "What does the reward cost in each month, and what does that figure rest on? Say no when it costs no money." },
      due: (f) => withAim(f).map((c) => ({ of: c.id, basis: [...basisOf(Project, [c]), ...basisOf(Budget, budgets(f))] })),
    }).map((t, n) => [`13.4.2.6.N${5 + n}`, t])),
  },
});
