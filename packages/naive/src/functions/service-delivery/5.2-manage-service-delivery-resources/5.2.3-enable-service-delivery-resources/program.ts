// service-delivery 5.2.3 "Enable service delivery resources". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_2_3 } from "./element.ts";
import { activity, process, unchecked, unwritten, type Activity, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { all, raising, ref, type AskFor } from "../../raises.ts";

const offered = (f: Facts): readonly Rec[] => all(f, ServiceOffer).filter((o) => o.value["status"] === "offered");
const skillsOf = (o: Rec) => (o.value as Partial<ServiceOffer>).skills ?? [];
const actionsOf = (p: Rec) => (p.value as Partial<TrainingPlan>).actions ?? [];

/** Every skill somebody has to learn: the offers whose need nobody meets, and the highest level they ask for. */
const plansWanted = (f: Facts): readonly AskFor[] => {
  const register = new Map(all(f, Skill).map((s) => [s.id, s])), unmet = new Map<string, { readonly offers: Map<string, Rec>; level: number }>();
  for (const o of offered(f)) for (const { skill, level = 0 } of skillsOf(o)) {
    const held = (register.get(skill)?.value as Partial<Skill> | undefined)?.held_by ?? [];
    // A need with no level is met by any holder, so a holder's missing level counts as 0 as well.
    if (held.some((h) => (h.level ?? 0) >= level)) continue;
    const u = unmet.get(skill) ?? { offers: new Map<string, Rec>(), level: 0 };
    u.offers.set(o.id, o); u.level = Math.max(u.level, level); unmet.set(skill, u);
  }
  return [...unmet].map(([id, { offers, level }]) => {
    const skill = register.get(id), names = [...offers.values()].map((o) => String(o.value["name"]));
    return { wants: TrainingPlan, subject: { type: Skill, id }, basis: [...[...offers.values()].map((o) => ref(ServiceOffer, o)), ...(skill ? [ref(Skill, skill)] : [])],
      about: `a plan to bring someone ${level ? `to level ${level} in` : "to hold"} ${skill ? String(skill.value["name"]) : id}, which ${names.join(" and ")} ${names.length > 1 ? "need" : "needs"}` };
  });
};

/** What a request for days says of the hours people have, so whoever sets the days sees them. */
const hoursOf = (f: Facts): string => {
  const people = all(f, People).flatMap((r) => (r.value as Partial<People>).people ?? []);
  return people.length ? `Hours a week each person gives: ${people.map((p) => `${p.id} ${p.hours_per_week ?? "not known"}`).join(", ")}` : "The hours people have free are not known";
};
const daysWanted = (f: Facts): readonly AskFor[] => all(f, TrainingPlan).filter((p) => p.value["status"] !== "superseded" && p.value["status"] !== "retired").flatMap((p) => {
  const actions = actionsOf(p), undated = actions.filter((a) => !a.starts), name = String(p.value["name"]);
  if (actions.length && !undated.length) return [];
  const about = actions.length ? `a day for each action of ${name} that has none: ${undated.map((a) => a.id).join(", ")}` : `the actions of ${name}, which has none, and then a day for each`;
  return [{ wants: TrainingPlan, subject: { type: TrainingPlan, id: p.id }, about: `${about}. ${hoursOf(f)}`, basis: [ref(TrainingPlan, p)] }];
});

type Method = NonNullable<TrainingPlan["actions"]>[number]["method"];
/** Asks for the record of each started action taught one of these ways. 5.2.3.4 and 5.2.3.5 differ in the ways alone. */
const recordsOfTraining = (at: string, title: string, methods: readonly Method[]): Activity => raising(at, title, [{
  raises: "requests", title: "Ask for the record of each training that has started", needs: [TrainingPlan], mayRead: [TrainingRecord], names: ["wants-training-record--training-plan--"],
  wanted: (f) => all(f, TrainingPlan).flatMap((p) => actionsOf(p).filter((a) => methods.includes(a.method) && a.starts && a.starts <= f.today).filter((a) => {
    const competency = (p.value as Partial<TrainingPlan>).needs?.find((n) => n.id === a.need)?.competency;
    return !competency || !all(f, TrainingRecord).some((r) => r.value["plan"] === p.id && r.value["competency"] === competency);
  }).map((a) => ({ wants: TrainingRecord, subject: { type: TrainingPlan, id: `${p.id}-${a.id}` }, about: `the record of who was trained in ${a.id}, on which day and with what result`, basis: [ref(TrainingPlan, p)] }))),
}]);

export const program = process(e5_2_3, {
  title: "Enable service delivery resources",
  activities: {
    "5.2.3.1": raising("5.2.3.1", "Develop service delivery training plan", [{
      raises: "requests", title: "Ask for a plan to teach each skill nobody holds well enough", needs: [ServiceOffer, Skill], names: ["wants-training-plan--skill--"], wanted: plansWanted,
    }], (f) => offered(f).filter((o) => !skillsOf(o).length).map((o) => `${ref(ServiceOffer, o)} names no skill`)),
    "5.2.3.2": raising("5.2.3.2", "Develop training materials", [{
      raises: "requests", title: "Ask for material that teaches each service's procedure", needs: [ServiceOffer], names: ["wants-knowledge-article--service-offer--"],
      wanted: (f) => offered(f).filter((o) => o.value["process"]).map((o) => ({
        wants: KnowledgeArticle, subject: { type: ServiceOffer, id: o.id }, about: `training material for ${String(o.value["name"])}, from its procedure ${String(o.value["process"])}`, basis: [ref(ServiceOffer, o)],
      })),
    }], (f) => offered(f).filter((o) => !o.value["process"]).map((o) => `the procedure of ${ref(ServiceOffer, o)} has to be written first (5.1.2.4)`)),
    "5.2.3.3": raising("5.2.3.3", "Manage training schedule", [{
      raises: "requests", title: "Ask for a day for each training that has none", needs: [TrainingPlan], mayRead: [People], names: ["wants-training-plan--training-plan--"], wanted: daysWanted,
    }]),
    "5.2.3.4": recordsOfTraining("5.2.3.4", "Deliver operations training", ["on-the-job", "coaching"]),
    "5.2.3.5": recordsOfTraining("5.2.3.5", "Deliver technical training", ["course", "certification", "self-study"]),
    "5.2.3.6": activity({
      title: "Perform skill and capability testing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.3.7": activity({
      title: "Evaluate training effectiveness",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
});
