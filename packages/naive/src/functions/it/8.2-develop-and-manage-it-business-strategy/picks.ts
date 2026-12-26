// How the activities of 8.2 pick the records their work is about: what still stands, what a link names, and the period a
// day falls in. A link that says nothing leaves every record in, and one that names another record leaves this one out.
import { valuesAt } from "../../../core/field-path.ts";
import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";

/** Every record of a type the business has, also the ones that do not call for the work. */
export const all = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];
/** The words at a path, those of a list one by one and without the empty ones. */
export const wordsAt = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).flat().filter((v): v is string => typeof v === "string" && v.trim() !== "");
export const has = (r: Rec, path: string): boolean => valuesAt(r.value, path).some((v) => v !== null && v !== "" && !(Array.isArray(v) && !v.length));
export const state = (r: Rec): string | undefined => wordsAt(r, "status")[0];

const OVER: ReadonlySet<string> = new Set(["retired", "withdrawn", "cancelled", "dropped", "superseded", "deleted", "revoked", "rejected", "completed", "done", "met", "missed"]);
/** The records that are neither taken back nor finished. One that does not say where it stands is taken to stand. */
export const standing = (rs: readonly Rec[]): readonly Rec[] => rs.filter((r) => !OVER.has(state(r) ?? ""));
/** The records a list of ids names, or all of them where nothing is named. */
export const named = (ids: readonly string[], rs: readonly Rec[]): readonly Rec[] => ids.length ? rs.filter((r) => ids.includes(r.id)) : rs;
/** The records whose own link names this id, and those whose link says nothing. */
export const about = (rs: readonly Rec[], path: string, id: string): readonly Rec[] => rs.filter((r) => { const to = wordsAt(r, path); return !to.length || to.includes(id); });
/** Where a record is kept, for a decision that says what it settles. */
export const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? "").replace("*", id);

/** The IT projects: those that say so, and those that do not say what kind they are. */
export const ofIt = (projects: readonly Rec[]): readonly Rec[] => projects.filter((p) => ["it", undefined].includes(wordsAt(p, "kind")[0]));
/** The goals for how a part of the business works, or every goal where none is said to be one. A goal does not say which part. */
export const forServices = (goals: readonly Rec[]): readonly Rec[] => { const own = goals.filter((g) => wordsAt(g, "kind")[0] === "function"); return own.length ? own : goals; };
/** The services people use today. */
export const inUse = (services: readonly Rec[]): readonly Rec[] => services.filter((s) => ["active", undefined].includes(state(s)));
/** The plans the founder works to that are not over yet. The other scenarios are what-ifs. */
export const budgetsNow = (budgets: readonly Rec[], f: Facts): readonly Rec[] => budgets.filter((b) => ["base", undefined].includes(wordsAt(b, "scenario")[0]) && (wordsAt(b, "end")[0] ?? f.today) >= f.today.slice(0, 7));

/** The quarter a day falls in, such as 2026-q1. */
export const quarterOf = (today: string): string => `${today.slice(0, 4)}-q${Math.ceil(Number(today.slice(5, 7)) / 3)}`;
/** Whether a field that should hold a day says one that has come. Words that are no day can't be held against the calendar. */
export const isDay = (words: string): boolean => /^\d{4}-\d{2}-\d{2}/.test(words);
export const hasCome = (words: string, f: Facts): boolean => isDay(words) && words.slice(0, 10) <= f.today.slice(0, 10);

/** What a person answered to a decision, or nothing yet. */
export const answerOf = (d: Rec | undefined): string | undefined => d === undefined ? undefined : wordsAt(d, "answer")[0];
/** The decision an activity put to a person itself, by its id. */
export const decisionIn = (f: Facts, type: RecordHandle, id: string): Rec | undefined => all(f, type).find((d) => d.id === id);
