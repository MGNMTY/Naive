// What the three processes on health, safety and the environment (13.9.1, 13.9.2 and 13.9.3) read in the same way: which
// duties and which substances count, and the dates a yearly round works with.

import type { Facts, Rec } from "../../../engine/program/program.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { all } from "../activity-parts.ts";

/** Each record with its id and only these fields, for a worker to read. A field it does not have is left out. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

/** Kinds of duty that are never about safe work or the environment. */
const NEVER_SAFETY: readonly unknown[] = ["tax", "election", "privacy-request"];
/** The duties on the register that can be about safe work or the environment, those judged not to apply included. No field says which are, so a worker is told to pass over the rest. */
export const duties = (f: Facts): readonly Rec[] => all(f, Obligation).filter((r) => !NEVER_SAFETY.includes(r.value["kind"]));
/** The ones of them that apply to the business. */
export const applying = (f: Facts): readonly Rec[] => duties(f).filter((r) => r.value["status"] !== "not-applicable");
/** The dangerous substances the business still holds. */
export const held = (f: Facts): readonly Rec[] => all(f, HazardousSubstance).filter((r) => r.value["status"] !== "retired");
/** Which safeguards for a substance are on the shelf. */
export const safeguards = (r: Rec): readonly unknown[] => (Array.isArray(r.value["controls_held"]) ? r.value["controls_held"] : []);

/** The first and the last day of the last full year. */
export const lastYear = (f: Facts): { readonly year: number; readonly first: string; readonly last: string } => { const year = Number(f.today.slice(0, 4)) - 1; return { year, first: `${year}-01-01`, last: `${year}-12-31` }; };
/** The first day of this month, one year on: when something written today is read again. */
export const nextYear = (f: Facts): string => `${Number(f.today.slice(0, 4)) + 1}${f.today.slice(4, 7)}-01`;

/** The portfolio a piece of safety or environment work sits in. A project says it there, and nothing else on it does. */
export const PORTFOLIO = "safety-and-environment";
