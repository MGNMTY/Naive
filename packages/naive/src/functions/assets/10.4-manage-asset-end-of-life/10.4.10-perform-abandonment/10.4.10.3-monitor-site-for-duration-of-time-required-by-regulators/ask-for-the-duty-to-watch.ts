// What 10.4.10.3 does: it asks Risk and Compliance, who own obligations, to register the duty to keep watching a place
// after the business has left it. Each permit that was granted and carries a condition gets one request, unless a duty on
// record cites that permit already. The watch begins when the lease the permit names ends, or
// on the permit's own day where no lease is on record. Where that day is not on record, the request says so.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { asking, entryOf, exitOf, live, refOf, row, sentences, settledRequest, tasksOf, type Asked, type Value } from "../../../ask-and-decide.ts";
import { dutiesOnRecord, holds, others, rulesCited } from "../../what-records-say.ts";

/** The name of the request about one permit, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(Obligation, { type: Permit, id });

/** What an authority has only been asked for, or refused, binds nobody. */
const GRANTED: readonly unknown[] = ["approved", "fulfilled"];
const permits = (f: Facts): readonly Value[] => live(f, Permit, "cancelled").filter((p) => GRANTED.includes(p["status"]) && typeof p["conditions"] === "string" && p["conditions"].trim() !== "");
const lacks = (f: Facts): string | null => permits(f).length ? null : "a permit that was granted with a condition is on record";
const isCited = (permit: Value, duties: readonly Value[]): boolean => duties.some((o) => holds(o["basis"], permit["reference"]) || holds(o["basis"], refOf(Permit, permit)));
/** The lease on the permit's place. One that is only proposed was never entered into. */
const leaseOf = (f: Facts, permit: Value): Value | undefined => live(f, Lease, "proposed").find((l) => l["id"] === permit["lease"]);

const wants = (f: Facts): readonly Asked[] => {
  const duties = dutiesOnRecord(f), rules = rulesCited(duties);
  return permits(f).filter((p) => !isCited(p, duties)).map((p) => {
    const lease = leaseOf(f, p), issued = p["issued"];
    return {
      id: named(String(p["id"])),
      settled: settledRequest("10.4.10.3", "obligation", f.today, [refOf(Permit, p), ...(lease ? [refOf(Lease, lease)] : [])]),
      about: sentences(
        `${String(p["authority"])} asks for this to be watched: ${String(p["conditions"])}`,
        lease ? `The watch begins when the business leaves, ${lease["end"] ? `on ${String(lease["end"])}` : "and the lease does not say when it ends"}${lease["handback"] ? "" : ", and nothing says how the place was handed back"}` : issued ? `The watch begins on ${String(issued)}, the day of the permit` : "No day is on record for the watch to begin",
        others(rules, "No duty is on record"),
      ),
    };
  });
};
const ask = asking({
  title: "Ask for the duty to keep watching the place", reads: [Permit], mayRead: [Lease, Obligation], wants, ids: named(""),
});

export const askForTheDutyToWatch = activity({
  title: "Monitor site for duration of time required by regulators",
  entry: entryOf("a permit that was granted with a condition is on record", [Permit], lacks),
  exit: exitOf("each duty to watch a place is on record or asked for, in words that hold today", [Permit, Lease, Obligation], ask),
  tasks: tasksOf("10.4.10.3", ask),
});
