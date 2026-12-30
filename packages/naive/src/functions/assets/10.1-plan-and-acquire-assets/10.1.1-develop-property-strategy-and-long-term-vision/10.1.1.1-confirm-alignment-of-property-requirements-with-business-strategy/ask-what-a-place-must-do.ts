// What 10.1.1.1 does: it asks Strategy, who own requirements, to record what a place to work must do. Each goal in force
// gets one request of its own, so what is asked for is traced to that goal. The planned work in it is the work that
// serves that goal. The seats are for the whole business, because the team plan ties no role to a goal.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { asking, entryOf, exitOf, live, refOf, row, sentences, settledRequest, tasksOf, type Asked, type Value } from "../../../ask-and-decide.ts";

/** The name of the request about one goal, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(Requirement, { type: Goal, id });

type Role = { readonly id: string; readonly name?: string; readonly occupant: string; readonly needed_by: string; readonly status: string };

/** A goal with no status is only proposed, so the business is not after it yet. */
const goals = (f: Facts): readonly Value[] => live(f, Goal).filter((g) => g["status"] === "active");
const lacks = (f: Facts): string | null => goals(f).length ? null : "a goal is active";
/** Work that is done needs no room any more. */
const planned = (f: Facts): readonly Value[] => live(f, StrategicInitiative, "dropped").filter((w) => w["status"] !== "done");
const serves = (w: Value, goal: Value): boolean => Array.isArray(w["serves"]) && w["serves"].includes(String(goal["id"]));
/** When a piece of work needs its room. Its end is told only where its start is not known. */
const roomFor = (w: Value): string => {
  const name = String(w["name"]);
  if (typeof w["starts"] === "string") return `${name} from ${w["starts"]}`;
  return typeof w["ends"] === "string" ? `${name}, which ends by ${w["ends"]} and has no start yet` : `${name}, which has no dates yet`;
};

const wants = (f: Facts): readonly Asked[] => goals(f).map((goal) => {
  const all = planned(f), work = all.filter((w) => serves(w, goal)), plans = live(f, TeamPlan);
  const roles = plans.flatMap((p) => p["roles"] as unknown as readonly Role[]), seats = roles.filter((r) => r.occupant === "person").length;
  const none = all.length ? "No planned work for this goal needs room." : "No planned work needs room.";
  const goalWords = `"${String(goal["statement"])}"`;
  const byWhen = typeof goal["due"] === "string" ? ` by ${goal["due"]}.` : `. No due date is on record beside the goal's own words.`;
  const people = seats ? `It seats ${seats}.` : roles.length ? "No role in the team plan is held by a person." : "How many people it seats is not on record.";
  return {
    id: named(String(goal["id"])),
    settled: settledRequest("10.1.1.1", "requirement", f.today, [refOf(Goal, goal), ...work.map((w) => refOf(StrategicInitiative, w)), ...plans.map((p) => refOf(TeamPlan, p))]),
    about: sentences(`A place that serves ${goalWords}${byWhen}`, work.length ? `It has room for ${row(work.map(roomFor))}` : none, people),
  };
});
const ask = asking({
  title: "Ask for what a place must do to be recorded", reads: [Goal], mayRead: [StrategicInitiative, TeamPlan], wants, ids: named(""),
});

export const askWhatAPlaceMustDo = activity({
  title: "Confirm alignment of property requirements with business strategy",
  entry: entryOf("a goal the business is after is on record", [Goal], lacks),
  exit: exitOf("what a place must do is asked for, for each goal, in words that hold today", [Goal, StrategicInitiative, TeamPlan], ask),
  tasks: tasksOf("10.1.1.1", ask),
});
