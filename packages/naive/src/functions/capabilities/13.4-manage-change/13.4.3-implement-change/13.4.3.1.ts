// 13.4.3.1: each person the change cannot do without says what they will do for it (./writes.ts).

import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { changing, entries, losesNone, underWay } from "./change.ts";

const REGISTER = placeOf(ProjectStakeholderRegister);
/** Whoever can help or stop a change under way at least in part. Somebody with little say is not asked for a promise. */
const needed = (r: Rec, f: Facts): boolean => (r.value["influence"] === "high" || r.value["influence"] === "medium") && r.value["status"] !== "retired" && underWay(f).some((p) => p.id === r.value["project"]);
const backers: Guard = {
  says: `${REGISTER} names somebody whose no would end the change or slow it down`, reads: [REGISTER, placeOf(Project)],
  holds: (f) => all(f, ProjectStakeholderRegister).some((r) => needed(r, f)),
};
/** Where somebody has to stand and how often they are talked to, which follow from how much say they have. */
const owed = (r: Rec) => (r.value["influence"] === "high" ? { attitude_needed: "supporter", frequency: "weekly" } : { attitude_needed: "neutral", frequency: "at each milestone" });
const SAID = ["role", "attitude", "sensitivities", "channel", "owner", "agreed"] as const;
/** Whether somebody has not been talked to yet, or has more or less say than when they were. */
const toTalkTo = (r: Rec): boolean => SAID.some((k) => r.value[k] === undefined) || r.value["frequency"] === undefined || r.value["attitude_needed"] !== owed(r).attitude_needed;

export const commitment = activity({
  title: "Create commitment for improvement/change",
  entry: both(changing, backers),
  exit: leftBehind("each person the change cannot do without has said what they will do for it, and somebody keeps talking to them", [
    { record: ProjectStakeholderRegister, which: needed, fields: [...SAID, "attitude_needed", "frequency"], wrong: (r) => (toTalkTo(r) ? "attitude_needed was set when they had another say in the change" : null) },
  ]),
  tasks: {
    "13.4.3.1.N1": task.person({
      title: "Say what each person has agreed to do for the change", act: modify(ProjectStakeholderRegister, [...SAID, "attitude_needed", "frequency"]), reads: [ProjectStakeholderRegister, Project],
      asks: {
        id: "commitment",
        text: "Talk to each of these people first. For each one, what does the change need them for, where do they stand today, judged by what they have done, and what worries them, in their own words? How do you usually reach them, who do they trust to do the talking, and what have they said they will do, on what day?",
      },
      only: (r, f) => needed(r, f) && toTalkTo(r), fill: SAID, confirm: (r) => owed(r),
      refuses: (r) => (entries(r.value["agreed"]).length ? losesNone(r, "agreed", ["what", "on"]) : "they have agreed to nothing yet. Talk to them, then say what they will do and on what day they said so"),
    }),
  },
});
