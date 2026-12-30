// What the activities of 13.3.1 "Establish quality requirements" share: how a record is shown to a worker, and which
// requirements and duties count. Each activity is in a file of its own beside ./program.ts.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { all } from "../../activity-parts.ts";

/** The named fields of each record, with its id. A field a record does not have is left out. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** Whether a record's id begins with one of these, for a person task that asks only about what its own activity made. Pure. */
export const named = (r: Rec, ...starts: readonly string[]): boolean => starts.some((s) => r.id.startsWith(s));

/** The measures 13.3.1.1 makes, and the traits they show, have ids that begin with this. 13.3.1.5 sets their targets. */
export const CRITICAL = "critical-to-quality";
/** The requirements that still hold. */
export const standing = (f: Facts): readonly Rec[] => all(f, Requirement).filter((r) => r.value["status"] !== "deleted");
/** The legal duties that apply to the business. */
export const applying = (f: Facts): readonly Rec[] => all(f, Obligation).filter((r) => r.value["status"] !== "not-applicable");
/** What a worker is told about duties: the ones that apply, the ones that do not, or that none was ever written down. */
export const duties = (f: Facts) => (all(f, Obligation).length
  ? { duties: show(applying(f), "title", "kind", "authority"), duties_that_do_not_apply: show(all(f, Obligation).filter((r) => !applying(f).includes(r)), "title") }
  : { duties: "none on record" });
