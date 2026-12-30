// What the activities of 13.4.3 read in the same way: which change is under way, and the lists a record holds. Pure.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Guard, Rec } from "../../../../engine/program/program.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { all } from "../../activity-parts.ts";

/** One entry of a list a record holds. */
export type Entry = Readonly<Record<string, unknown>>;
/** The entries of a list a record holds, or none when it holds no such list. */
export const entries = (v: unknown): readonly Entry[] => (Array.isArray(v) ? v as readonly Entry[] : []);
/** The named fields of each record, leaving out what is not there. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(fields.flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

export const PROJECTS = placeOf(Project);
/** The changes people are working on now: the projects of kind process that are under way. */
export const underWay = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => r.value["kind"] === "process" && r.value["status"] === "active");
/** At least one change under way. One that is not agreed, on hold or over opens nothing. */
export const changing: Guard = { says: `${PROJECTS} holds a change (a project of kind process) that is agreed and under way`, reads: [PROJECTS], holds: (f) => underWay(f).length > 0 };

/** Why a yes cannot stand when an entry that was in a list is gone from it, or null. `by` names the fields an entry is known by. */
export const losesNone = (r: Rec, field: string, by: readonly string[]): string | null => {
  const known = (e: Entry) => JSON.stringify(by.map((k) => e[k])), now = new Set(entries(r.value[field]).map(known));
  const lost = entries(r.asked?.[field]).find((e) => !now.has(known(e)));
  return lost === undefined ? null : `${by.map((k) => String(lost[k])).join(", ")} was in ${field} already and has to stay there. Add to the list and take nothing out`;
};
