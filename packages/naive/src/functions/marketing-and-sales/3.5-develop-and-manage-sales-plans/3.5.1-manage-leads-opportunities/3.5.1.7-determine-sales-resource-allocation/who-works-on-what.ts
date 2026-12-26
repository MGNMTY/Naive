// What 3.5.1.7 asks about: how the sales work is shared among the people of the business this quarter. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { quarterOf, questions, type Due } from "../../a-question-a-person-answers.ts";
import { all, fileOf } from "../../../what-a-run-reads.ts";

/** The people the work can be shared among: two at least, in a business that is not one person doing everything. */
export const team = (f: Facts): NonNullable<People["people"]> => all(f, People).flatMap((p) => p.mode === "solo" || (p.people ?? []).length < 2 ? [] : p.people ?? []);

const due = (f: Facts): readonly Due[] => {
  const people = team(f);
  if (!people.length) return [];
  const groups = all(f, Segment).filter((s) => (s.status ?? "active") === "active" && s.priority !== "out-of-scope");
  const goals = all(f, Goal).filter((g) => g.status === "active");
  // A sale that names no buyer cannot be given to anybody, and a lost one needs nobody. A won one says its hours are free.
  const sales = all(f, Opportunity).filter((o) => o.account && o.pipeline_stage !== "lost");
  return [{
    id: `sales-resource-allocation-${quarterOf(f.today)}`,
    question: "Which sales does each person work on?",
    shown: {
      people: people.map(({ id, name, role, skills, hours_per_week }) => ({ ref: fileOf(People), id, name, role, skills, hours_per_week })),
      groups_of_buyers: groups.map(({ id, name, definition, priority }) => ({ ref: id, name, definition, priority })),
      goals: goals.map(({ id, statement }) => ({ ref: id, statement })),
      sales: sales.map(({ id, title, account, pipeline_stage }) => ({ ref: id, title, account, pipeline_stage })),
    },
    refs: [fileOf(People), ...[...groups, ...goals, ...sales].map((r) => r.id)],
    gap: false,
  }];
};

export const allocation = questions("sales-resource-allocation", due);
