// Which records the work of this group's activities rests on: what is in use, what was taken back, and what is linked to
// what. A link nobody has written down narrows nothing, and one that names another record rules this one out.
import { valuesAt } from "../../../core/field-path.ts";
import type { Rec } from "../../../engine/program/program.ts";
import { addDays } from "../../../platform/clock.ts";

/** The words at a path of a record that say something, those of a list one by one. */
export const wordsAt = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).flat().filter((x): x is string => typeof x === "string" && x !== "");
/** The lines of a list of a record. */
export const linesOf = (r: Rec, field: string): readonly Readonly<Record<string, unknown>>[] => { const v = r.value[field]; return Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null) : []; };

const OVER: readonly unknown[] = ["retired", "withdrawn", "cancelled", "rejected", "superseded", "dropped", "revoked", "not-applicable", "disposed", "met", "missed", "deleted"];
/** Whether a record still counts: nobody has ended it or taken it back. */
export const stands = (r: Rec): boolean => !OVER.includes(r.value["status"]);
/** Whether something on a register is in use, so neither only planned nor ended. One with no state is taken to be. */
export const inUse = (r: Rec): boolean => stands(r) && r.value["status"] !== "proposed";
/** Whether something that was asked for counts as asked: it was sent, and nobody took it back. */
export const asked = (r: Rec): boolean => stands(r) && r.value["status"] !== "draft";

/** Whether two ends of a link go together. */
export const linked = (one: readonly string[], other: readonly string[]): boolean => one.length === 0 || other.length === 0 || one.some((x) => other.includes(x));
/** Whether a service runs on a system, as either of the two says. */
export const runsOn = (service: Rec, system: Rec): boolean => {
  const systems = wordsAt(service, "configuration_items"), services = wordsAt(system, "services");
  return systems.includes(system.id) || services.includes(service.id) || (systems.length === 0 && services.length === 0);
};
/** Whether a spend line may be for a service, by the outside system it pays for. */
export const mayPayFor = (line: Rec, service: Rec): boolean => linked(wordsAt(line, "connection"), wordsAt(service, "connections"));
/** Whether a request may be against a service. */
export const mayBeAbout = (request: Rec, service: Rec): boolean => linked(wordsAt(request, "service"), [service.id]);

/** How the ids of the kinds of help with IT begin that 8.7.2.2 puts on the list of services. */
export const HELP = "help-with-";
export const isHelp = (service: Rec): boolean => service.id.startsWith(HELP);
/**
 * The services that are help with IT. Nothing on a service says that it is one, so it is told by the id 8.7.2.2 gives it.
 * Where that has given none yet, it is any service that is not for customers.
 */
export const helpIn = (services: readonly Rec[]): readonly Rec[] => {
  const named = services.filter(isHelp);
  return named.length ? named : services.filter((s) => s.value["kind"] !== "customer-facing");
};

/** The month after the one a day is in, as YYYY-MM. */
export const monthAfter = (day: string): string => addDays(`${day.slice(0, 7)}-01`, 31).slice(0, 7);
/** The last day of a month given as YYYY-MM. */
export const lastDayOf = (month: string): string => addDays(`${monthAfter(`${month}-01`)}-01`, -1);

/** What a yes adds to what the person hopes for: the day somebody looks back, on each line that has none yet. */
export const lookedBackOn = (r: Rec, day: string): { readonly outcomes?: readonly Readonly<Record<string, unknown>>[] } => {
  const lines = linesOf(r, "outcomes");
  return lines.length ? { outcomes: lines.map((x) => typeof x["by"] === "string" && x["by"] !== "" ? x : { ...x, by: day }) } : {};
};

/** Records sorted into groups by what they have in common, in the order each group is first met. */
export const groupedBy = (records: readonly Rec[], by: (_: Rec) => string): readonly (readonly [string, readonly Rec[]])[] => {
  const groups = new Map<string, readonly Rec[]>();
  for (const r of records) groups.set(by(r), [...(groups.get(by(r)) ?? []), r]);
  return [...groups];
};
