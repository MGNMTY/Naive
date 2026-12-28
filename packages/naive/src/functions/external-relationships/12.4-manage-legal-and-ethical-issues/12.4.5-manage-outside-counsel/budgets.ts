// The budgets lawyers send for a legal matter, and whether a lawyer may be given work. Pure.

import type { Facts } from "../../../../engine/program/program.ts";
import { MatterBudget } from "../../../../records/types/matter-budget.record.ts";
import type { LegalMatter as Matter, MatterBudget as Sent } from "../../../../records/types/records.d.ts";
import { beforeStart, chosen, underWay } from "./matters.ts";
import { all, sums, type Money } from "./records.ts";

/** What a budget adds up to: the fees of every stage, and its expenses. */
export const totalOf = (b: Sent): readonly Money[] => sums(b.stages.flatMap((s) => [s.cost, ...(s.expenses ?? []).map((e) => e.amount)]));
/** Where a budget stands. A record that says nothing starts as a draft. */
export const stageOf = (b: Sent): NonNullable<Sent["status"]> => b.status ?? "draft";
const sentBy = (f: Facts, m: Matter, party: string): readonly Sent[] => all<Sent>(f, MatterBudget)
  .filter((b) => b.matter === m.id && b.from === party && stageOf(b) !== "retired" && stageOf(b) !== "superseded").toSorted((a, b) => a.version - b.version);
/** The newest budget a lawyer sent for a matter, and the newest one the business accepted. */
export const latestBudget = (f: Facts, m: Matter, party: string): Sent | null => sentBy(f, m, party).at(-1) ?? null;
export const acceptedBudget = (f: Facts, m: Matter, party: string): Sent | null => sentBy(f, m, party).findLast((b) => stageOf(b) === "approved") ?? null;

/** The lawyer who may be given work in a matter, or null: chosen, free, under agreement, and with a budget the business accepted. */
export const acting = (f: Facts, m: Matter): string | null => {
  const c = chosen(f, m);
  return underWay(m) && c.is === "party" && !beforeStart(f, m, c.party).length && acceptedBudget(f, m, c.party) ? c.party : null;
};
