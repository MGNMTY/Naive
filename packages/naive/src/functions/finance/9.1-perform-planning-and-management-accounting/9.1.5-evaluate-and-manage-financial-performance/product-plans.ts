// What a new product is planned to cost and to sell, read by the activities that weigh one (9.1.5.2, 9.1.5.3 and 9.1.5.4).
// A project and a goal carry no field for the product they are about, so they are matched by the product's name in their words.
import type { Facts } from "../../../../engine/program/program.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { distinct } from "../figures.ts";
import { sum } from "../../figures-and-words.ts";
import { valuesOf } from "../../records-of-a-run.ts";

/** A product as other records may name it: by its id, or by its name. */
export interface Named { readonly id: string; readonly name?: string | undefined }
const plain = (words: string): string => ` ${words.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
const names = (text: string, product: Named): boolean => [product.id, product.name ?? ""].some((n) => plain(n).trim() !== "" && plain(text).includes(plain(n)));
/** The records that name a product in their words. When none does, those that name no other product either. */
export const about = <T>(records: readonly T[], wordsOf: (_r: T) => string, product: Named, all: readonly Named[]): readonly T[] => {
  const own = records.filter((r) => names(wordsOf(r), product));
  return own.length ? own : records.filter((r) => !all.some((p) => names(wordsOf(r), p)));
};

/** The projects that develop or launch a product, those that were called off included. */
export const projectsFor = (f: Facts, product: Named, all: readonly Named[]): readonly Project[] =>
  about(valuesOf(f, Project).filter((p) => p.kind === "product"), (p) => [p.id, p.name, p.purpose, ...(p.deliverables ?? [])].join(" "), product, all);
/** Whether projects say what they cost. One that was called off costs nothing more. */
export const areCosted = (projects: readonly Project[]): boolean => projects.some((p) => p.status === "cancelled" || p.budget !== undefined);
/** What the projects may spend, in one currency. */
export const budgetOf = (projects: readonly Project[], currency: string): number =>
  sum(projects.flatMap((p) => p.status !== "cancelled" && p.budget?.currency === currency ? [p.budget.value] : []));
/** The projects whose cost no figure in this currency can count. */
export const uncosted = (projects: readonly Project[], currency: string): readonly string[] =>
  projects.filter((p) => p.status !== "cancelled" && p.budget?.currency !== currency).map((p) => p.id);

/** The case a business plans on. */
export const BASE = "base";
type Line = Forecast["lines"][number];
/** One case of the forecast for one product, in the order of its periods. */
export interface Case { readonly kind: Forecast["kind"]; readonly scenario: string; readonly lines: readonly Line[]; /** Whether it says what it rests on. */ readonly rests: boolean; readonly ends: string }
/** Every case of one kind somebody approved for a product, by its name. Where two forecasts of one case cover a period, the later one says it. */
const casesOfKind = (f: Facts, product: string, kind: Forecast["kind"]): readonly Case[] => {
  const all = valuesOf(f, Forecast).filter((x) => x.status === "approved" && x.kind === kind && x.lines.some((l) => l.product === product)).toSorted((a, b) => a.period_start.localeCompare(b.period_start) || a.id.localeCompare(b.id));
  return distinct(all.map((x) => x.scenario)).map((scenario) => {
    const own = all.filter((x) => x.scenario === scenario), byPeriod = new Map<string, readonly Line[]>();
    for (const x of own) {
      const mine = x.lines.filter((l) => l.product === product);
      for (const period of distinct(mine.map((l) => l.period))) byPeriod.set(period, mine.filter((l) => l.period === period));
    }
    return { kind, scenario, rests: own.every((x) => (x.assumptions ?? []).length > 0), ends: own.map((x) => x.period_end).toSorted().at(-1) ?? "", lines: [...byPeriod].toSorted(([a], [b]) => a.localeCompare(b)).flatMap(([, lines]) => lines) };
  });
};
/**
 * The approved cases for a product, all from one kind of forecast. Other functions keep their own beside Finance's
 * (EE-658), and what is wanted, sold and made in a month are three numbers, so two kinds are never read as one. The first
 * kind with a base case that has not ended is taken, or else the first that says anything. `counts` leaves a case out.
 */
export const casesOf = (f: Facts, product: string, kinds: readonly Forecast["kind"][], counts: (_c: Case) => boolean = () => true): readonly Case[] => {
  const found = kinds.map((kind) => casesOfKind(f, product, kind).filter(counts)).filter((cases) => cases.length), base = found.filter((cases) => cases.some((c) => c.scenario === BASE));
  return base.find((cases) => cases.some((c) => c.scenario === BASE && c.ends >= f.today)) ?? base[0] ?? found[0] ?? [];
};
export const unitsOf = (lines: readonly Line[]): number => sum(lines.map((l) => l.quantity ?? 0));
