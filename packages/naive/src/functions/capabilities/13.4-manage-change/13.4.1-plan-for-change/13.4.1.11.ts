// 13.4.1.11 "Determine degree/extent of impact". It does what ./writes.ts says of it.

import { modify } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { agree, changeIsKnown, changes, covers, entries, holds, keepsWhatIsThere, listIn, show, wordsIn } from "./the-change.ts";

export const prompts = {
  whatChangesForThem: {
    id: "whatChangesForThem",
    text: "Say what this change does to the work of one group. Read the steps as they are today and as they will be, and what the group stands to gain or lose. For each part of its work the change touches, write how it is done now, how it will be done and what about it stays the same. Leave out how it is now when no steps of today are given. Then write what the group has to know, have or be able to do on the first day that it does not today. When it does none of the new steps, say what it has to know about who does them.",
  },
  couldGoWrong: {
    id: "couldGoWrong",
    text: "Each of these groups does a step of the new way of working. For each, ask for what could go wrong because its work changes, such as more hours, less say or a mistake it is blamed for, and say what would cause it. Name groups, never people. Use only what the steps and the entries say.",
  },
} as const;

const NEW_WORK = "groups-that-work-the-new-way";
/** The groups a change touches. An entry that names a person is not one. */
const groups = (f: Facts, change: Rec): readonly Rec[] => entries(f, change.value["project"]).filter((r) => r.value["person"] === undefined);
/** The drafts of the new way for the processes a change covers. */
const drafts = (f: Facts, change: Rec): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "draft" && covers(change, wordsIn(r, "replaces")) && listIn(r, "steps").length > 0);
const today = (f: Facts, change: Rec): readonly Rec[] => all(f, Process).filter((r) => drafts(f, change).some((d) => d.value["replaces"] === r.id));
const sized = (f: Facts): readonly Rec[] => changes(f).filter((c) => groups(f, c).length > 0 && drafts(f, c).length > 0);
const isSized = (r: Rec, f: Facts): boolean => sized(f).some((c) => groups(f, c).some((g) => g.id === r.id));
const does = (group: Rec, process: Rec): boolean => listIn<{ readonly by?: string }>(process, "steps").some((s) => s.by !== undefined && [group.id, group.value["name"], group.value["unit"]].includes(s.by));

export const determineImpact = activity({
  title: "Determine degree/extent of impact",
  entry: both(
    changeIsKnown,
    holds([ProjectStakeholderRegister, OrganizationalChange], "a group the change touches", (f) => changes(f).some((c) => groups(f, c).length > 0)),
    holds([Process, OrganizationalChange], "a draft of the new way of working, with its steps", (f) => changes(f).some((c) => drafts(f, c).length > 0)),
    holds([ProjectStakeholderRegister, Process, OrganizationalChange], "a group of a change whose new way is drafted", (f) => sized(f).length > 0),
  ),
  exit: leftBehind("each group has a head count, how hard it is hit, what becomes of its work and what it will need", [
    { record: OrganizationalChange, which: (r, f) => changes(f).includes(r) && groups(f, r).length > 0, fields: ["covers"] },
    { record: ProjectStakeholderRegister, which: isSized, fields: ["headcount", "impact", "work_changes", "needs"] },
    { record: Request, which: requestsFor(Risk, NEW_WORK), fields: RAISED, unless: "no group does a step of the new way" },
  ]),
  tasks: {
    "13.4.1.11.N1": task.person({
      title: "Size up each group", act: modify(ProjectStakeholderRegister, ["headcount", "impact"]), reads: [ProjectStakeholderRegister, OrganizationalChange, Process],
      asks: { id: "howManyHowHard", text: "How many people is this, counting those who only do the work now and then? How hard does the change hit this group: low, medium or high?" },
      fill: ["headcount", "impact"], confirm: () => ({}), only: isSized,
    }),
    "13.4.1.11.N2": task.worker.generate({
      title: "Say what becomes of each group's work and what it will need", act: modify(ProjectStakeholderRegister, ["work_changes", "needs"]), reads: [ProjectStakeholderRegister, OrganizationalChange, Process], prompt: prompts.whatChangesForThem, fills: ["work_changes", "needs"],
      each: (f) => sized(f).flatMap((c) => groups(f, c).map((g) => ({ about: g.id, inputs: { group: show([g], "name", "interest"), today: show(today(f, c), "name", "steps"), then: show(drafts(f, c), "name", "steps", "change_note") }, fixed: { id: g.id } }))),
    }),
    "13.4.1.11.N3": agree(modify(ProjectStakeholderRegister, ["work_changes", "needs"]), "groupIsRight", "Agree to what becomes of each group's work", "what becomes of this group's work, and what it will need,"),
    "13.4.1.11.N4": task.person({
      title: "Name the systems and equipment the change touches", act: modify(OrganizationalChange, ["covers"]), reads: [OrganizationalChange, ProjectStakeholderRegister, Process],
      asks: { id: "systems", text: "Which systems and equipment does this change touch, and what becomes different about each? Leave what is on the list and add yours to it. Say no when it touches none." },
      fill: ["covers"], confirm: () => ({}), only: (r, f) => sized(f).some((c) => c.id === r.id), refuses: keepsWhatIsThere("covers"),
    }),
    "13.4.1.11.N5": request({
      title: "Ask for what could go wrong for each group", from: "13.4.1.11", wants: Risk, subject: NEW_WORK, reads: [ProjectStakeholderRegister, Process, OrganizationalChange], prompt: prompts.couldGoWrong,
      due: (f) => sized(f).flatMap((c) => {
        const ps = drafts(f, c).filter((p) => groups(f, c).some((g) => does(g, p))), gs = groups(f, c).filter((g) => ps.some((p) => does(g, p)));
        return gs.length ? [{ of: wordsIn(c, "project"), inputs: { groups: show(gs, "name", "interest", "headcount"), new_way: show(ps, "name", "steps") }, basis: [...basisOf(ProjectStakeholderRegister, gs), ...basisOf(Process, ps)] }] : [];
      }),
    }),
  },
});
