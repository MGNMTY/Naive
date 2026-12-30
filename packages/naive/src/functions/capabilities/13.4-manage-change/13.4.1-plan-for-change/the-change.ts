// The change the activities of 13.4.1 plan, worked out from the records. The change itself is a project of kind process.
// How people come to work the new way is on one organizational change that names the project, and 13.4.1.5 makes that one.
// The processes a change touches are the ones that record covers, so no activity here takes up work the change leaves alone.

import { placeOf, type ModifyAct } from "../../../../engine/program/acts.ts";
import { task, type Facts, type Guard, type PersonTask, type Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { all } from "../../activity-parts.ts";

/** The members of a list field, or none. Pure. */
export const listIn = <T>(r: Rec | undefined, field: string): readonly T[] => { const v = r?.value[field]; return Array.isArray(v) ? v as readonly T[] : []; };
/** The words in a field, or none. Pure. */
export const wordsIn = (r: Rec | undefined, field: string): string => { const v = r?.value[field]; return typeof v === "string" ? v : ""; };
/** The named fields of each record, with its id, for a worker to read. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

const ENDED = ["completed", "cancelled"];
const live = (r: Rec): boolean => !ENDED.includes(wordsIn(r, "status"));
/** The projects that carry a change and have not ended. */
export const projects = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => r.value["kind"] === "process" && live(r));
/** The records of a change that still goes on. */
export const changes = (f: Facts): readonly Rec[] => all(f, OrganizationalChange).filter(live);
/** A change under way: its record, and the project that carries it. */
export type Move = { readonly change: Rec; readonly project: Rec };
export const moves = (f: Facts): readonly Move[] => projects(f).flatMap((project) => changes(f).filter((c) => c.value["project"] === project.id).map((change) => ({ change, project })));
export const onHold = (project: Rec): boolean => project.value["status"] === "on-hold";

/** Something a change alters, as its record names it. */
export type Covered = { readonly what: string; readonly how?: string };
/** How a change names a process it covers. */
export const processRoute = (id: string): string => `${placeOf(Process)}/${id}`;
export const covers = (change: Rec, process: string): boolean => listIn<Covered>(change, "covers").some((c) => c.what === processRoute(process));
/** The processes in use that a change covers. */
export const touched = (f: Facts, change: Rec): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active" && covers(change, r.id));
/** The processes in use that any of these changes covers, each once. */
export const touchedBy = (f: Facts, ms: readonly Move[]): readonly Rec[] => all(f, Process).filter((r) => ms.some((m) => touched(f, m.change).includes(r)));

/** The people and groups the register holds for one project. An entry nobody has agreed to is left out, and so is a retired one. */
export const entries = (f: Facts, project: unknown): readonly Rec[] => all(f, ProjectStakeholderRegister).filter((r) => r.value["status"] === "active" && r.value["project"] === project);
export const backs = (r: Rec): boolean => ["champion", "supporter"].includes(wordsIn(r, "attitude"));

export type Person = { readonly id: string; readonly name: string; readonly role: string; readonly hours_per_week?: number };
export const people = (f: Facts): readonly Person[] => all(f, People).flatMap((r) => listIn<Person>(r, "people"));

export type Role = { readonly id: string; readonly name?: string; readonly occupant: string; readonly status: string };
export const roles = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((r) => listIn<Role>(r, "roles"));
export const roleName = (r: Role): string => r.name ?? r.id;
/** What a decision says when there was no team plan to read. */
export const NO_TEAM_PLAN = "No team plan was read.";

/** Something for or against a change, as its record names it. */
export type Force = { readonly what: string; readonly side: string; readonly rank?: number; readonly strength?: string; readonly strength_needed?: string };
export const forces = (change: Rec | undefined): readonly Force[] => listIn<Force>(change, "forces");
/** Why a yes cannot stand that takes something off a list others also write to, or null. */
export const keepsWhatIsThere = (field: "covers" | "forces") => (r: Rec, f: Facts): string | null => {
  const now = listIn<{ readonly what: string }>(r, field).map((x) => x.what);
  const gone = listIn<{ readonly what: string }>(changes(f).find((c) => c.id === r.id), field).filter((x) => !now.includes(x.what));
  return gone.length ? `${gone.map((x) => `"${x.what}"`).join(" and ")} was on the list and is gone. Leave what is there and add yours to it` : null;
};

/** The goals a project serves: the ones it names, or every goal when it names none. */
export const goalsOf = (goals: readonly Rec[], project: Rec): readonly Rec[] => { const named = listIn<string>(project, "serves"); return goals.some((g) => named.includes(g.id)) ? goals.filter((g) => named.includes(g.id)) : goals; };

/** Whether a goal still stands to be worked for: agreed, or put forward and not agreed yet. */
export const stands = (goal: Rec): boolean => ["", "proposed", "active"].includes(wordsIn(goal, "status"));

/** A guard on records of the first type, which says what it waits for by the place they are kept. The other types are read to settle it. */
export const holds = (types: readonly [RecordHandle, ...RecordHandle[]], what: string, test: (_f: Facts) => boolean): Guard => ({ says: `${placeOf(types[0])} holds ${what}`, reads: types.map(placeOf), holds: test });
/** The record of a change that goes on is there. */
export const changeIsKnown: Guard = holds([OrganizationalChange], "a change that goes on", (f) => changes(f).length > 0);
/** Nobody has retired one of the measures an activity reads by. */
export const notRetired = (what: string, ids: (_f: Facts) => readonly string[], reads: readonly RecordHandle[] = []): Guard =>
  holds([Metric, ...reads], `no retired measure of ${what}`, (f) => !all(f, Metric).some((r) => ids(f).includes(r.id) && r.value["status"] === "retired"));
/** Whether the business has a measure already. */
export const hasMeasure = (f: Facts, id: string): boolean => all(f, Metric).some((r) => r.id === id);
/** The fields a decision holds once a person has taken it. */
export const DECIDED = ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] as const;

/**
 * Shows a person what a worker wrote into a record that stands, when the door holds it for them. It is asked right after the
 * worker, because nothing later may rest on words nobody has agreed to. When the door let it through, nobody is asked.
 */
export const agree = (act: ModifyAct, id: string, title: string, what: string): PersonTask => task.person({
  title, act, reads: [act.record], confirm: {}, only: (r) => r.held !== undefined,
  asks: { id, text: `Is ${what} right as it is written here? A yes puts it on the record. A no leaves the record as it was.` },
});
