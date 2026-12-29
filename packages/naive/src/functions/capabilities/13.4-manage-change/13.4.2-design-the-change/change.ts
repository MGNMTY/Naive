// What the activities of 13.4.2 "Design the change" share: which project is a change, which groups it touches, which
// plan of the money it falls under, and the check that every change got what the activity makes. Everything here is pure.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Check, Facts, Guard, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { all } from "../../activity-parts.ts";

const PROJECTS = placeOf(Project);
const goesOn = (r: Rec): boolean => r.value["status"] !== "completed" && r.value["status"] !== "cancelled";
/** A field as text, or nothing when it holds none. */
export const text = (r: Rec, field: string): string => { const v = r.value[field]; return typeof v === "string" ? v.trim() : ""; };
/** A list field, or an empty list when there is none. The schema of the record says what is in it. */
export const list = <T>(r: Rec, field: string): readonly T[] => { const v = r.value[field]; return Array.isArray(v) ? v as readonly T[] : []; };
/** The id of each record and the named fields it has, for a worker to read. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

/** The projects that are neither finished nor cancelled. */
export const openProjects = (f: Facts): readonly Rec[] => all(f, Project).filter(goesOn);
/** Whether a project is a change to how people work: one of kind process that goes on. */
export const isChange = (r: Rec): boolean => r.value["kind"] === "process" && goesOn(r);
export const changes = (f: Facts): readonly Rec[] => all(f, Project).filter(isChange);
/** The people and groups a change touches. An entry that names no project belongs to the change when there is only one. */
export const groupsOf = (f: Facts, change: Rec): readonly Rec[] => all(f, ProjectStakeholderRegister).filter((r) =>
  r.value["status"] !== "retired" && (r.value["project"] === change.id || (r.value["project"] === undefined && changes(f).length === 1)));
/** Whether an entry of the register is for a change that goes on. */
export const isTouched = (r: Rec, f: Facts): boolean => changes(f).some((c) => groupsOf(f, c).some((g) => g.id === r.id));
/** Whether a change record is of a change that goes on, and goes on itself. */
export const isRecordOfChange = (r: Rec, f: Facts): boolean => goesOn(r) && changes(f).some((c) => c.id === r.value["project"]);

/** The budgets the business works to and that are not over yet. The hopeful and the cautious case are not plans to spend from. */
export const budgets = (f: Facts): readonly Rec[] => all(f, Budget).filter((r) => r.value["scenario"] === "base" && text(r, "end") >= f.today.slice(0, 7));

/** Opens when there is a change that goes on. */
export const changeUnderWay: Guard = { says: `${PROJECTS} holds a change (a project of kind process) that is neither finished nor cancelled`, reads: [PROJECTS], holds: (f) => changes(f).length > 0 };
/** Opens when this activity can work on one record at least, such as a change that says what it will produce. */
export const someReady = (says: string, reads: readonly RecordHandle[], ready: (_f: Facts) => readonly Rec[]): Guard => ({ says, reads: reads.map(placeOf), holds: (f) => ready(f).length > 0 });
/** The check that each record the activity could work on has the record made for it, so that with two changes under way one is not forgotten. */
export const oneForEach = (made: RecordHandle, ready: (_f: Facts) => readonly Rec[], idFor: (_id: string) => string): Check => ({
  says: `each has its ${made.id}`,
  reads: [placeOf(made)],
  check: (f) => {
    const short = ready(f).find((c) => !all(f, made).some((r) => r.id === idFor(c.id)));
    return short ? { ok: false, why: `no ${made.id} was written for ${short.id}` } : { ok: true, why: `each has its ${made.id}` };
  },
});
