// capabilities 13.4.2.5 "Assign change champion(s)": who speaks for the change in each team, how word gets back, and what
// they must learn first. It does what ./writes.ts says of it.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, allOf, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";
import { changes, changeUnderWay, groupsOf, isRecordOfChange, list, oneForEach, show, someReady, text } from "./change.ts";

export const prompts = {
  whoCouldSpeak: {
    id: "whoCouldSpeak",
    text: "In options, list who could speak for this change in each group it touches, each option in one plain sentence. Name people in or near the group who back the change and have hours to give, and use only people you are given. For a group that is against the change, name somebody that group has reason to trust, or say that nobody on record fits. Always add the option that the founder speaks for it to everyone. When you are given no people, say that somebody the founder names from memory speaks for it, and that nobody's hours were checked. Do not say which is best, because a person chooses.",
  },
  whatWeHear: {
    id: "whatWeHear",
    text: "Write the short routine by which word about this change gets back. In name, put the name of the change and that this is what we hear about it. In steps, write three or four short steps: each one who speaks for the change says what their group said, the one who runs the change answers it or says who will and by when, and the answer goes back to the group. In by, name only the groups and the person or role you are given.",
  },
} as const;

type Person = { readonly id: string; readonly hours_per_week?: number };
type Champion = { readonly person?: unknown };
const people = (f: Facts): readonly Person[] => all(f, People).flatMap((r) => list<Person>(r, "people"));
/** A change has somebody to ask when one group it touches is not against it. Of the others a person is asked first whom they trust. */
const withBacking = (f: Facts): readonly Rec[] => changes(f).filter((c) => groupsOf(f, c).some((g) => g.value["attitude"] !== "blocker"));
const runs = (c: Rec): string => text(c, "manager") || text(c, "sponsor");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const endsWhen = (c: Rec): string => { const [, m, d] = text(c, "ends").split("-").map(Number); return m && d ? `The change is finished, planned for ${MONTHS[m - 1]} ${d}` : "The change is finished"; };
const doesOf = (r: Rec): readonly unknown[] => { const role = r.value["champion_role"]; return typeof role === "object" && role !== null && "does" in role && Array.isArray(role.does) ? role.does : []; };
/** Who speaks for the change is on its record once somebody is named and what they do is said. */
const isSaid = (r: Rec): boolean => r.value["champions"] !== undefined && doesOf(r).length > 0;
const SPEAKS = "who-speaks-for", HEARD = "what-we-hear-about", TO_LEARN = "speaking-for-a-change";
const DECIDED = ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] as const;

export const champions = activity({
  title: "Assign change champion(s)",
  entry: both(
    changeUnderWay,
    someReady(`${placeOf(ProjectStakeholderRegister)} holds a group the change touches that is not against it`, [Project, ProjectStakeholderRegister], withBacking),
    { says: `${placeOf(People)} holds somebody with hours to give, or nothing yet`, reads: [placeOf(People)], holds: (f) => !people(f).length || people(f).some((p) => p.hours_per_week !== 0) },
  ),
  exit: allOf(
    leftBehind("a person decided who speaks for the change", [
      { record: DecisionRecord, which: (r) => r.id.startsWith(`${SPEAKS}-`), fields: DECIDED },
      { record: Process, which: (r) => r.id.startsWith(`${HEARD}-`), fields: ["id", "name", "purpose", "owner", "trigger", "steps", "outputs", "ends_when", "status"], unless: "those who speak for the change talk with the one who runs it already" },
      { record: Request, which: requestsFor(TrainingPlan, TO_LEARN), fields: RAISED, unless: "those who speak for the change can answer their team already" },
      { record: OrganizationalChange, which: (r, f) => isRecordOfChange(r, f) && (r.value["champions"] !== undefined || doesOf(r).length > 0), fields: ["champions", "champion_role"], unless: "there is no change record, or the founder speaks for the change alone" },
    ], [People]),
    oneForEach(DecisionRecord, withBacking, (id) => `${SPEAKS}-${id}`),
  ),
  tasks: {
    "13.4.2.5.N1": leaving(task.worker.generate({
      title: "List who could speak for the change", act: create(DecisionRecord, "id", { ids: [`${SPEAKS}-`] }), reads: [Project, ProjectStakeholderRegister], mayRead: [People], prompt: prompts.whoCouldSpeak, fills: ["options"],
      each: (f) => withBacking(f).map((c) => {
        const id = `${SPEAKS}-${c.id}`;
        return {
          about: id, fixed: { id, question: "Who speaks for this change in each team?", status: "open" },
          inputs: { change: show([c], "name", "purpose", "deliverables"), groups: show(groupsOf(f, c), "name", "attitude", "interest"), people: people(f) },
        };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.2.5.N2": task.person({
      title: "Choose who speaks for the change", act: create(DecisionRecord, "id", { ids: [`${SPEAKS}-`] }), reads: [Project, ProjectStakeholderRegister], mayRead: [People],
      only: stillToSay([`${SPEAKS}-`], ["answer", "reasons", "decided_by"]), asks: { id: "whoSpeaks", text: "Who will speak for this change in each team, and have they said yes? Why will that team listen to them, and who agreed to this?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.4.2.5.N3": task.person({
      title: "List who speaks for the change and what they do", act: modify(OrganizationalChange, ["champions", "champion_role"]), reads: [Project], mayRead: [OrganizationalChange, People],
      asks: { id: "champions", text: "Who speaks for the change to which group, how many hours a month does each give, and on which day did they and their manager agree? And what is each of them asked to do? What is already written about their part stands unless you change it. Say no when the founder speaks for it alone." },
      only: (r, f) => isRecordOfChange(r, f) && !isSaid(r), fill: ["champions", "champion_role"], confirm: () => ({}),
      refuses: (r, f) => {
        const known = people(f).map((p) => p.id), stranger = list<Champion>(r, "champions").find((c) => known.length > 0 && !known.some((id) => id === c.person));
        return !doesOf(r).length ? "it does not say what each of them is asked to do" : stranger ? `${String(stranger.person)} is not the id of anybody on record in the business` : null;
      },
    }),
    "13.4.2.5.N4": leaving(task.worker.generate({
      title: "Write how word about the change gets back", act: create(Process, "id", { ids: [`${HEARD}-`] }), reads: [Project, ProjectStakeholderRegister], prompt: prompts.whatWeHear, fills: ["name", "steps"],
      each: (f) => withBacking(f).map((c) => {
        const id = `${HEARD}-${c.id}`;
        return {
          about: id, inputs: { change: show([c], "name"), runs_the_change: runs(c), groups: show(groupsOf(f, c), "name") },
          fixed: { id, purpose: "What people say about the change reaches the one who can act on it.", owner: runs(c), outputs: ["What was heard, and the answer each team gets"], ends_when: endsWhen(c), status: "draft" },
        };
      }),
    }), ["trigger"]),
    "13.4.2.5.N5": task.person({
      title: "Say how often those who speak for the change talk together", act: create(Process, "id", { ids: [`${HEARD}-`] }), reads: [Project, ProjectStakeholderRegister],
      only: stillToSay([`${HEARD}-`], ["trigger"]), asks: { id: "howOften", text: "How often can the people who speak for the change talk together? Say no when they already talk every week with the one who runs it." }, fill: ["trigger"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for what those who speak for the change must learn", from: "13.4.2.5", wants: TrainingPlan, subject: TO_LEARN, reads: [Project, ProjectStakeholderRegister], mayRead: [People],
      question: { id: "toLearn", text: "What must those who speak for the change learn before their team asks them about it, and by when? Say no when they can answer already." },
      due: (f) => withBacking(f).map((c) => ({ of: c.id, basis: [...basisOf(ProjectStakeholderRegister, groupsOf(f, c)), ...basisOf(Project, [c]), ...basisOf(People, all(f, People))] })),
    }).map((t, n) => [`13.4.2.5.N${6 + n}`, t])),
  },
});
