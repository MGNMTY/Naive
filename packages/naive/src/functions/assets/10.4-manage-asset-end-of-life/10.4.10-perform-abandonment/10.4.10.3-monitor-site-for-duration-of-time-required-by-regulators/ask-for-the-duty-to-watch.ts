// What 10.4.10.3 does: it asks Risk and Compliance, who own obligations, to register the duty to keep watching a place
// after the business has left it. Each permit that was granted and carries a condition gets one request, unless a duty on
// record cites that permit already. The watch begins when the lease the permit names ends, or
// on the permit's own day where no lease is on record. Where that day is not on record, the request says so.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";
import { dutiesOnRecord, holds, rulesCited } from "../../what-records-say.ts";

/** The name of the request about one permit, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(Obligation, { type: Permit, id });

/** What an authority has only been asked for, or refused, binds nobody. */
const GRANTED: readonly unknown[] = ["approved", "fulfilled"];
const permits = (f: Facts): readonly Value[] => live(f, Permit, "cancelled").filter((p) => GRANTED.includes(p["status"]) && typeof p["conditions"] === "string" && p["conditions"].trim() !== "");
const lacks = (f: Facts): string | null => permits(f).length ? null : "a permit that was granted with a condition is on record";
const isCited = (permit: Value, duties: readonly Value[]): boolean => duties.some((o) => holds(o["basis"], permit["reference"]) || holds(o["basis"], refOf(Permit, permit)));
/** The lease on the permit's place. One that is only proposed was never entered into. */
const leaseOf = (f: Facts, permit: Value): Value | undefined => live(f, Lease, "proposed").find((l) => l["id"] === permit["lease"]);

const NO_DAY = "no day is on record";
/** Why the watch begins when it does, or why nobody can say yet. */
const whyThen = (leased: boolean, dated: boolean): string => leased
  ? (dated ? "the business leaves when the lease ends" : "the lease does not say when it ends, so when the business leaves is not known")
  : (dated ? "no lease is on record, so it is the day of the permit" : "no lease is on record, and the permit does not say its day");

const wants: Wants = (f) => {
  const duties = dutiesOnRecord(f), rules = rulesCited(duties);
  return permits(f).filter((p) => !isCited(p, duties)).map((p) => {
    const lease = leaseOf(f, p), day = lease ? lease["end"] : p["issued"], begins = String(day ?? NO_DAY), handedBack = "nothing says how the place was handed back";
    return {
      id: named(String(p["id"])),
      settled: settledRequest("10.4.10.3", "obligation", f.today, [refOf(Permit, p), ...(lease ? [refOf(Lease, lease)] : [])]),
      shows: {
        asked_by: p["authority"], to_be_watched: p["conditions"], place: p["site"] ?? "not on record",
        watch_begins: { on: begins, because: whyThen(lease !== undefined, day !== undefined && day !== null) },
        ...(lease ? { handed_back: lease["handback"] ?? handedBack } : {}),
        other_duties_on_record: rules.length ? rules : "No duty is on record that says anything of a place",
      },
      mustSay: [String(p["authority"]), String(p["conditions"]), begins, ...(lease && !lease["handback"] ? [handedBack] : []), ...(rules.length ? rules : ["No duty is on record"])],
      onlyWhile: [NO_DAY, handedBack, "No duty is on record"],
    };
  });
};
const ask = asking({
  title: "Ask for the duty to keep watching the place", reads: [Permit], mayRead: [Lease, Obligation], wants, ids: named(""),
  words: "Say in `about`, in plain sentences, who asks for the place to be watched, what must be watched, in the authority's own words, and the day the watch begins and why. Say how often and for how long only where the condition says it. Then name the rules the duties on record cite, and say that this duty is another one, or say that none is on record. Use every phrase of must_say word for word. Add nothing that is not shown.",
});

export const askForTheDutyToWatch = activity({
  title: "Monitor site for duration of time required by regulators",
  entry: entryOf("a permit that was granted with a condition is on record", [Permit], lacks),
  exit: exitOf("each duty to watch a place is on record or asked for, in words that hold today", [Permit, Lease, Obligation], ask),
  tasks: tasksOf("10.4.10.3", ask),
});
