// Which of the records an activity may read its work is about: what still counts, and what a link leaves out.
// The processes 8.3.1 to 8.3.4 share these. A link that is not there narrows nothing, so every record stays in; a link
// that is there and names something else leaves a record out.
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";

/** The words at a path of a record, without empty ones. */
export const words = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).filter((x): x is string => typeof x === "string" && x !== "");

/** States in which a record no longer counts, or, for an agreement, does not count yet. */
const GONE: readonly unknown[] = ["retired", "superseded", "withdrawn", "revoked", "void", "not-applicable"];
/** Whether a record still counts. One that does not say where it stands does. */
export const live = (r: Rec): boolean => !GONE.includes(r.value["status"]);

/** Topics under which a policy on systems is filed. */
export const ON_SYSTEMS: readonly unknown[] = ["it", "security", "privacy", "risk", "compliance"];
/** The same day a year later, or the day after the end of February where there is none. */
export const aYearOn = (today: string): string => { const d = new Date(today); d.setUTCFullYear(d.getUTCFullYear() + 1); return d.toISOString().slice(0, 10); };

/** Whether links allow a record: they name it, or there are none. */
export const allows = (links: readonly string[], id: string): boolean => links.length === 0 || links.includes(id);

/** The routes of the records a risk concerns, such as `it/services/shop`. */
const routes = (risk: Rec): readonly string[] => words(risk, "related[]").filter((x) => /^[\w-]+(\/[\w.-]+)+$/.test(x));
/** Kinds of risk that are not about systems unless the risk names one. */
const ELSEWHERE: readonly unknown[] = ["financial", "strategic", "reputational"];
/** The risks to the systems that are still open. One that names only records of other functions is theirs to deal with. */
export const risksToSystems = (risks: readonly Rec[]): readonly Rec[] => risks.filter((r) => {
  const about = routes(r);
  return r.value["status"] !== "closed" && (about.length ? about.some((x) => x.startsWith("it/")) : !ELSEWHERE.includes(r.value["category"]));
});
/** Those of the records that a risk concerns, or all of them where it names none of any type. */
export const concerned = (risk: Rec, type: RecordHandle, all: readonly Rec[]): readonly Rec[] => all.filter((r) => allows(routes(risk), `${placeOf(type)}/${r.id}`));
