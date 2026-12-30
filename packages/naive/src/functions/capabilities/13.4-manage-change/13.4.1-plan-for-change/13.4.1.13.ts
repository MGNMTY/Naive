// 13.4.1.13 "Identify barriers to change". It does what ./writes.ts says of it.

import { modify } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { agree, backs, changeIsKnown, entries, type Force, forces, holds, keepsWhatIsThere, listIn, type Move, moves, projects, show, wordsIn } from "./the-change.ts";

export const prompts = {
  toldBadly: {
    id: "toldBadly",
    text: "Read what this person or group fears to lose, and what they have said. List what would make it worse if the change were told badly, each in one sentence that could be read out to them without hurting them. Use only what they said and what they stand to lose.",
  },
  couldStopIt: {
    id: "couldStopIt",
    text: "Ask for each event that could stop this change: something outside the business, other work it waits on or that needs the same people at the same time, or a part that is harder than it looks. For each, say what it would do to the change and roughly how likely it is, and say that it is a guess when nothing shows it. Name an open risk that is on the list already and do not ask for it twice. A closed one does not stand in the way now, so leave it out. When the change is on hold, say that it is not known yet what stopped it. When no list of risks is given, say there was none to compare with.",
  },
} as const;

const EVENTS = "events-that-could-stop-the-change";
type Dependency = { readonly side: string; readonly closed?: string };
const waitsOn = (project: Rec): readonly Dependency[] => listIn<Dependency>(project, "dependencies").filter((d) => d.side === "waits-on" && d.closed === undefined);
const heard = (r: Rec): boolean => listIn(r, "feedback").length > 0;
/** The changes where somebody was asked, because silence from everybody often means nobody was. */
const asked = (f: Facts): readonly Move[] => moves(f).filter((m) => entries(f, m.project.id).some(heard));
/** The entries that do not back the change. */
const holdingBack = (f: Facts): readonly Rec[] => asked(f).flatMap((m) => entries(f, m.project.id)).filter((r) => !backs(r));
const isHoldingBack = (r: Rec, f: Facts): boolean => holdingBack(f).some((x) => x.id === r.id);
const barriers = (change: Rec): readonly Force[] => forces(change).filter((x) => x.side === "holds-back" && x.rank !== undefined);

export const identifyBarriers = activity({
  title: "Identify barriers to change",
  entry: both(
    holds([Project], "a change that has not ended", (f) => projects(f).length > 0),
    changeIsKnown,
    holds([ProjectStakeholderRegister, OrganizationalChange, Project], "something a person the change touches has said about it", (f) => asked(f).length > 0),
  ),
  exit: leftBehind("it is written down who is holding back and why, what holds the change back and what could stop it", [
    { record: ProjectStakeholderRegister, which: isHoldingBack, fields: ["attitude", "interest", "sensitivities"], unless: "nobody is holding back" },
    { record: Request, which: requestsFor(Risk, EVENTS), fields: RAISED, unless: "the change waits on no other work" },
    {
      record: OrganizationalChange, which: (r, f) => asked(f).some((m) => m.change === r), fields: [], unless: "nothing holds the change back",
      wrong: (r) => (barriers(r).length > 0 === (r.value["next_review"] !== undefined) ? null : barriers(r).length ? "has no next_review, the day what holds it back is looked at again" : "has no forces that hold it back, and says when they are looked at again"),
    },
  ], [Risk]),
  tasks: {
    "13.4.1.13.N1": task.person({
      title: "Say where each one stands and what they fear to lose", act: modify(ProjectStakeholderRegister, ["attitude", "interest"]), reads: [ProjectStakeholderRegister, OrganizationalChange, Project],
      asks: { id: "whereTheyStand", text: "What has this person done or said lately that shows where they stand on the change? Ask them: what would you lose if this went ahead?" }, fill: ["attitude", "interest"], confirm: () => ({}), only: isHoldingBack,
    }),
    "13.4.1.13.N2": task.worker.generate({
      title: "Say what would make it worse if told badly", act: modify(ProjectStakeholderRegister, ["sensitivities"]), reads: [ProjectStakeholderRegister, OrganizationalChange, Project], prompt: prompts.toldBadly, fills: ["sensitivities"],
      each: (f) => holdingBack(f).map((r) => ({ about: r.id, inputs: { who: show([r], "attitude", "interest", "feedback") }, fixed: { id: r.id } })),
    }),
    "13.4.1.13.N3": agree(modify(ProjectStakeholderRegister, ["sensitivities"]), "sensitivitiesAreRight", "Agree to what would make it worse if told badly", "what would make this worse for them if it were told badly"),
    "13.4.1.13.N4": request({
      title: "Ask for the events that could stop the change", from: "13.4.1.13", wants: Risk, subject: EVENTS, reads: [Project, OrganizationalChange, ProjectStakeholderRegister], mayRead: [Risk], prompt: prompts.couldStopIt,
      due: (f) => asked(f).map((m) => m.project).filter((p) => waitsOn(p).length > 0).map((p) => {
        const risks = all(f, Risk), open = risks.filter((r) => r.value["status"] !== "closed");
        return { of: p.id, inputs: { change: show([p], "name", "status", "dependencies"), risks: show(risks, "title", "status") }, basis: [...basisOf(Project, [p]), ...basisOf(Risk, open)] };
      }),
    }),
    "13.4.1.13.N5": task.person({
      title: "Say what holds the change back and what comes first", act: modify(OrganizationalChange, ["forces", "next_review"]), reads: [OrganizationalChange, Project, ProjectStakeholderRegister],
      asks: { id: "holdsBack", text: "What holds this change back today? For each: does it come from people, money, time, tools or rules, how strong is it, how easily can it be moved, and which comes first? On what day do you look at these again? Leave what is on the list and add yours to it. Say no when nothing holds it back." },
      fill: ["forces", "next_review"], confirm: () => ({}), only: (r, f) => asked(f).some((m) => m.change.id === r.id),
      shows: (r, f) => `what people fear to lose: ${entries(f, r.value["project"]).filter((e) => !backs(e)).map((e) => wordsIn(e, "interest")).join("; ") || "nobody said"}`,
      refuses: (r, f) => keepsWhatIsThere("forces")(r, f) ?? (barriers(r).length ? null : "none of these is down as holding the change back with its place in the order. Say no when nothing holds it back"),
    }),
  },
});
