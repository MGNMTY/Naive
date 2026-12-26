// The packaging decisions of 3.3.7, read by all four of its activities: the first question about each product's package,
// which 3.3.7.1 drafts and 3.3.7.2 opens, and each later question whether to change it, which 3.3.7.4 puts. Pure.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { valuesOf } from "../what-a-worker-may-say.ts";

export type Candidate = NonNullable<DecisionRecord["candidates"]>[number];

/** How the ids of the first questions begin, and of the questions whether to change a package. */
export const FIRST = "packaging-strategy-", CHANGE = "packaging-change-";
/** The two options of a change that name no new package. Their ids are fixed, so everyone who reads an answer knows them. */
export const KEEP = "keep", FIND_CAUSE = "find-cause";

/** The product a decision is about, from the file it decides, or null when it names none. */
export const productOf = (d: DecisionRecord): string | null => /^products?\/([a-z0-9-]+)\.json$/.exec(d.decides?.path ?? "")?.[1] ?? null;
export const isPackaging = (d: DecisionRecord): boolean => (d.id.startsWith(FIRST) || d.id.startsWith(CHANGE)) && productOf(d) !== null;
export const productCalled = (f: Facts, id: string | null): Product | undefined => valuesOf(f, Product).find((p) => p.id === id);

/** What a person chose, in the words they said yes to: the label of the option they named, else their own words. */
export const chosenIn = (d: DecisionRecord): string => (d.candidates?.find((c) => c.id === d.answer)?.label ?? d.answer ?? "").trim();
/** Whether a person answered with a new package. */
export const namesAPackage = (d: DecisionRecord): boolean => isPackaging(d) && d.status === "decided" && chosenIn(d) !== "" && d.answer !== KEEP && d.answer !== FIND_CAUSE;
/** For each product with a package a person chose, the last decision that chose one. */
export const packagesInUse = (f: Facts): readonly DecisionRecord[] => {
  const chosen = valuesOf(f, DecisionRecord).filter(namesAPackage).toSorted((a, b) => ((a.decided_at ?? "") < (b.decided_at ?? "") ? 1 : -1));
  return chosen.filter((d, n) => chosen.findIndex((x) => productOf(x) === productOf(d)) === n);
};
