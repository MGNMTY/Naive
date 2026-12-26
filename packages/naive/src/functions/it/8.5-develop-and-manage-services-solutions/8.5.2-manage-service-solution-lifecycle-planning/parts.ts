// What 8.5.2's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_5_2_2, E8_5_2_3, E8_5_2_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { at, counts, daysOn, mayShare, openOr, planOfMoney } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

export const whatServicesAreMadeOf: readonly [Writing, How] = [specOf(writing, E8_5_2_2), {
  title: "Identify IT services/solutions",
  parts: {
    [Service.id]: {
      prompt: "Say what the service in the inputs really is and what it is made of. Go by what the service does and by the parts and outside systems shown. Name a part only if this service runs on it.",
      items: (read) => read(Service).filter(counts).map((s) => ({ about: s.id, from: [
        [Service, [s]],
        [ConfigurationItem, read(ConfigurationItem).filter((c) => counts(c) && openOr(c, "services", s.id))],
        // An outside system that may not be connected is left off.
        [Connection, read(Connection).filter((c) => at(c, "status").includes("connected") && openOr(s, "connections", c.id))],
      ] })),
      question: "Who answers for this whole service, so that people know whom to turn to when it fails?",
    },
  },
}];

const approachId = (project: Rec): string => `approach-to-${project.id}`;
const OF_THINGS: readonly string[] = ["capital", "fit-out", "move"];
/** The projects still ahead or under way that may bring a solution. Buying a building, fitting it out or moving house does not. */
const bringers = (read: Read): readonly Rec[] => read(Project).filter((p) => counts(p) && !at(p, "kind").some((k) => OF_THINGS.includes(k)));
const approachFrom = (read: Read, f: Facts, p: Rec): Item["from"] => [
  [Project, [p]],
  [Requirement, read(Requirement).filter((r) => counts(r) && openOr(r, "constrains", "it"))],
  [Budget, planOfMoney(read(Budget), f.today)],
  [Connection, read(Connection).filter((c) => openOr(c, "status", "connected", "failing"))],
];
const decisionOf = (f: Facts, id: string): Rec | undefined => f.records.get(placeOf(DecisionRecord))?.find((d) => d.id === id);

export const approaches: readonly [Writing, How] = [specOf(writing, E8_5_2_3), {
  title: "Determine IT service/solution approach",
  parts: {
    [DecisionRecord.id]: {
      named: ["approach-to-"],
      prompt: "The project in the inputs brings the business a solution. Set out two or three ways to put it in place, such as all at once or one group of users at a time. Say what each asks of the systems already connected and of the money set aside. Do not choose one, and leave who runs it afterwards out.",
      items: (read, f) => bringers(read).map((p) => ({ about: approachId(p), from: approachFrom(read, f, p), settled: { decides: { record: Project.id } } })),
      question: "Which way do we put this in place, and why does it keep the cost and the delivery in hand better than the others?",
      yes: () => ({ status: "decided" }),
    },
    [Project.id]: {
      prompt: "The way this project is done has been chosen. Name the stages it goes through, and what is handed over at the end of each. Do not set any day.",
      // A project gets its days and stages once somebody has said which way it is done.
      items: (read, f) => bringers(read).flatMap((p) => { const d = decisionOf(f, approachId(p)); return d && at(d, "answer").length ? [{ about: p.id, from: approachFrom(read, f, p) }] : []; }),
      question: "Who runs this project from day to day? On which day does it start, on which day should it be finished, and what are its stages with the day each one is done?",
    },
  },
}];

const futureId = (system: Rec): string => `future-of-system-${system.id}`;
/** The ways a question lists, each as a record of its own. */
const waysOf = (d: Rec): readonly Rec[] => (Array.isArray(d.value["candidates"]) ? d.value["candidates"] as readonly Record<string, unknown>[] : []).map((c) => ({ id: String(c["id"]), value: c }));
/** What somebody answers to keep a system. The question tells them so. */
const KEEP = /^\s*keep/i;
/** Whether the answer is that the system goes: it was given, and it is not the way that keeps it. */
export const goes = (d: Rec): boolean => at(d, "answer").some((a) => !KEEP.test(a) && !waysOf(d).some((w) => w.id === a && at(w, "label").some((l) => KEEP.test(l))));
/** A charge that falls every month, or by use, forces nothing when it falls. */
const EVERY_MONTH: readonly string[] = ["monthly", "usage"];
/** Whether something forces the question of how long a system stays: its maker stops, what is paid for it renews next month, or nobody knows its version or its use. */
const pressed = (system: Rec, charges: readonly Rec[], today: string): boolean =>
  at(system, "support_ends").some((d) => d <= daysOn(today, 365))
  || charges.some((c) => !at(c, "cadence").some((x) => EVERY_MONTH.includes(x)) && at(c, "renewal_date").some((d) => d >= today.slice(0, 10) && d <= daysOn(today, 31)))
  || ["version", "services"].some((p) => !at(system, p).length);

export const howLongSystemsStay: readonly [Writing, How] = [specOf(writing, E8_5_2_4), {
  title: "Define IT solution lifecycle",
  parts: {
    [ConfigurationItem.id]: {
      prompt: "Somebody decided that this system goes. Do not guess the day.",
      items: (read, f) => read(ConfigurationItem).flatMap((s) => { const d = decisionOf(f, futureId(s)); return counts(s) && d && goes(d) ? [{ about: s.id, from: [[ConfigurationItem, [s]]] }] : []; }),
      question: "This system goes. On which day does it go out of use? Pick a day before its maker stops fixing it.",
    },
    [DecisionRecord.id]: {
      named: ["future-of-system-"],
      prompt: "Somebody has to say how much longer the system in the inputs stays in use. Set keeping it to a named day, moving to something else and stopping without a replacement side by side. Begin the short name and the words of the first with keep. Do not choose one, and give no last day by guesswork.",
      items: (read, f) => read(ConfigurationItem).filter(counts).flatMap((s): readonly Item[] => {
        const charges = read(SpendRegister).filter((c) => counts(c) && mayShare(s, c, "connection"));
        // One that has a last day is settled, unless its question was asked here and is kept beside it.
        const asked = decisionOf(f, futureId(s)) !== undefined || (!at(s, "planned_retirement.on").length && pressed(s, charges, f.today));
        return asked ? [{ about: futureId(s), from: [[ConfigurationItem, [s]], [SpendRegister, charges]] }] : [];
      }),
      question: "How much longer does this system stay in use, and what forces the question now? Begin your answer with Keep if it stays. If it goes, say what takes its place, if anything does.",
      yes: () => ({ status: "decided" }),
    },
  },
}];
