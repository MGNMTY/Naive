// 9.4.1.4: whether a proposed project is worth its money: what it brings back in today's money, how soon it pays for itself,
// whether it beats the return the business asks for, and how far its risks could move that. Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { forEachOne, rounded, sum, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept } from "../../../records-of-a-run.ts";
import { directionOf, forecastFor, isCosted, projectsIn, unsourced, type Costed, type Plan } from "../../project-money.ts";

/** What the sums of one project cannot be done without. */
const missingFor = (f: Facts, p: Plan): readonly string[] => {
  const x = forecastFor(f, p), lines = (x?.value.lines ?? []).filter((l) => l.amount);
  return [
    ...(isCosted(p) ? [] : [`what project ${p.id} costs`]), ...(p.value.starts ? [] : [`when project ${p.id} starts`]),
    ...(x ? [
      ...unsourced(x),
      ...lines.filter((l) => !directionOf(l)).map((l) => `whether the ${l.measure} of ${l.period} in forecast ${x.id} is money in or money out`),
      ...lines.filter((l) => isCosted(p) && l.amount?.currency !== p.value.budget.currency).map((l) => `the ${l.measure} of ${l.period} in forecast ${x.id} in the currency of project ${p.id}`),
      ...lines.filter((l) => !/^\d{4}/.test(l.period)).map((l) => `the year of ${l.period} in forecast ${x.id}`),
    ] : [`an approved forecast for project ${p.id}`]),
  ];
};

/** The return a project must beat, as a policy states it. Null when no agreed policy asks for one, and `unclear` when one does and gives no figure. */
const requiredReturn = (f: Facts): number | "unclear" | null => {
  const asked = kept(f, Policy).filter((p) => p.value.status === "approved").flatMap((p) => p.value.limits ?? []).filter((l) => /\breturn\b/i.test(`${l.id} ${l.name}`));
  if (!asked.length) return null;
  const percent = asked.flatMap((l) => /(\d+(?:\.\d+)?)\s*(?:percent|%)/i.exec(l.text ?? "")?.[1] ?? [])[0];
  return percent === undefined ? "unclear" : Number(percent) / 100;
};
interface Case { readonly p: Costed; /** What comes in less what goes out, by how many years after the start. */ readonly years: readonly (readonly [number, number])[] }
const caseOf = (f: Facts, p: Plan): readonly Case[] => {
  if (!isCosted(p) || missingFor(f, p).length) return [];
  const start = Number(p.value.starts?.slice(0, 4)), lines = (forecastFor(f, p)?.value.lines ?? []).map((l) => ({ year: Number(l.period.slice(0, 4)) - start, net: (l.amount?.value ?? 0) * (directionOf(l) === "out" ? -1 : 1) }));
  return [{ p, years: [...new Set(lines.map((l) => l.year))].toSorted((a, b) => a - b).map((n) => [n, sum(lines.filter((l) => l.year === n).map((l) => l.net))]) }];
};
const cases = (f: Facts): readonly Case[] => projectsIn(f, "proposed").flatMap((p) => caseOf(f, p));

const worth = ({ p, years }: Case, rate: number): number => rounded(years.reduce((all, [n, net]) => all + net / (1 + rate) ** Math.max(n, 0), -p.value.budget.value));
/** Null when the forecast ends before the money is back. */
const yearsToPay = ({ p, years }: Case): number | null => {
  let left = p.value.budget.value;
  for (const [n, net] of years) { left -= net; if (left <= 0) return Math.max(n, 1); }
  return null;
};
/** The worth less what the open risks would cost. Null when nobody listed the project's risks or one is priced in another currency, because a range would then be a guess. */
const range = (f: Facts, c: Case, rate: number) => {
  const all = kept(f, Risk).filter((r) => r.value.related?.some((x) => x === c.p.id || x === `project/${c.p.id}`)), open = all.filter((r) => r.value.status !== "closed");
  if (!all.length || open.some((r) => r.value.impact.currency !== c.p.value.budget.currency)) return null;
  const less = (cost: "low" | "high"): number => rounded(worth(c, rate) - sum(open.map((r) => r.value.impact[cost])));
  return { badly: less("high"), well: less("low") };
};

const missingForCases = (f: Facts): readonly string[] => [
  ...(projectsIn(f, "proposed").length ? projectsIn(f, "proposed").flatMap((p) => missingFor(f, p)) : ["a project that is proposed"]),
  ...(requiredReturn(f) === "unclear" ? ["how much a year the return in the policy is"] : []),
];
export const projectsToJudge = goodEnough({
  says: "a proposed project says its cost and its start, its forecast rests on named sources, and the policy says what return to beat", needs: [Project, Forecast], weighs: [Policy],
  lacking: missingForCases, opens: (f) => requiredReturn(f) !== "unclear" && cases(f).length > 0,
});
export const projectCase = (f: Facts): Figures => {
  const rate = requiredReturn(f), each = (figure: (_c: Case) => unknown) => forEachOne(cases(f), (c) => c.p.id, figure), withReturn = (figure: (_c: Case, _rate: number) => unknown) => typeof rate === "number" ? each((c) => figure(c, rate)) : null;
  return {
    "What the project is worth after its costs, in today's money": withReturn(worth),
    "How many years it takes to pay for itself": each(yearsToPay),
    "Whether it beats the return the business asks for": withReturn((c, r) => worth(c, r) > 0),
    "The result if things go badly, and if they go well": withReturn((c, r) => range(f, c, r)),
  };
};
/** The projects that are left out of the figures, and why. */
export const besideTheCase = missingForCases;
