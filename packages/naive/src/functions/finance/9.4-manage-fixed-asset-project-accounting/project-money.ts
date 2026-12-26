// What the activities on large projects share: which decisions are about a project, what its forecast says it brings in and costs,
// and what the budget sets aside for it.
import type { Facts } from "../../../engine/program/program.ts";
import { filesOf } from "../../../engine/program/acts.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { recordsOf, type Kept } from "../figures-and-requests.ts";

export type Plan = Kept<Project>;
/** A project that says what it asks for. Without an amount there is nothing to weigh, agree or follow. */
export type Costed = Plan & { readonly value: { readonly budget: NonNullable<Project["budget"]> } };
export const isCosted = (p: Plan): p is Costed => p.value.budget !== undefined;
export const projectsIn = (f: Facts, ...states: readonly NonNullable<Project["status"]>[]): readonly Plan[] => recordsOf(f, Project).filter((p) => states.some((s) => s === p.value.status));

/** The file a project is kept in, which is how a decision says what it decides on. */
export const fileOfProject = (id: string): string => (filesOf(Project)[0] ?? "").replace("*", id);
export const decisionsOn = (f: Facts, p: Plan): readonly Kept<DecisionRecord>[] => recordsOf(f, DecisionRecord).filter((d) => d.id === p.value.decision || d.value.decides?.record === Project.id && d.value.decides.path === fileOfProject(p.id));

/** Every number written in words, so that 8,000 and 8000 are one. */
export const numbersIn = (words: string): readonly number[] => (words.replace(/(\d),(?=\d{3}(?!\d))/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

type ForecastLine = Forecast["lines"][number];
/** The newest agreed forecast made for the project. */
export const forecastFor = (f: Facts, p: Plan): Kept<Forecast> | undefined => recordsOf(f, Forecast).filter((x) => x.value.project === p.id && x.value.status === "approved").toSorted((a, b) => (b.value.updated ?? "").localeCompare(a.value.updated ?? ""))[0];
/** Which way a line of a forecast counts: money in, money out, or not said. */
export const directionOf = (l: ForecastLine): "in" | "out" | null => /income|revenue|sales|saving/i.test(l.measure) ? "in" : /cost|spend|expense/i.test(l.measure) ? "out" : null;
/** The amounts of a forecast that count one way, in one currency. */
export const amountsOf = (x: Kept<Forecast>, way: "in" | "out", currency: string): readonly number[] => x.value.lines.flatMap((l) => l.amount?.currency === currency && directionOf(l) === way ? [l.amount.value] : []);
/** The figures of a forecast that rest on nothing anybody named. */
export const unsourced = (x: Kept<Forecast>): readonly string[] => x.value.lines.filter((l) => l.amount && !l.source).map((l) => `where the ${l.measure} of ${l.period} in forecast ${x.id} comes from`);

/** What the budget the business works by plans to spend on a project, with the budget each line is in. */
export const setAside = (f: Facts, p: Costed): readonly { readonly budget: string; readonly period: string; readonly amount: number }[] =>
  recordsOf(f, Budget).filter((b) => b.value.scenario === "base" && b.value.currency === p.value.budget.currency).flatMap((b) => b.value.lines.filter((l) => l.kind === "spend" && l.project === p.id).map((l) => ({ budget: b.id, period: l.period, amount: l.amount })));
