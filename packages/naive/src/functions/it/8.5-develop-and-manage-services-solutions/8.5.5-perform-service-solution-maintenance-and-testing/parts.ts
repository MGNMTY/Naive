// What 8.5.5's own activity adds to what a person agreed it writes (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activity from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_5_5_1 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { fileOf, handedOut, isForward, namesItsBusiness, putForward, takenBack, toStop, toTakeBack, withItsPage } from "../handing-out.ts";
import { at, counts, daysOn } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

const REPAIR = "repair-", UPDATE = "update-";
/** How long before a maker stops mending a version the update is handed out, so that there is time to do it. */
const DAYS_AHEAD = 90;
/** What software is. The machines, networks and accounts it runs on are replaced elsewhere (8.7.4.4). */
const SOFTWARE: readonly string[] = ["application", "dependency", "data-store"];

const softwareIn = (read: Read): readonly Rec[] => read(ConfigurationItem).filter((c) => counts(c) && at(c, "kind").some((k) => SOFTWARE.includes(k)));
const OVER: readonly string[] = ["resolved", "closed"];
/** Customers' troubles that are not over and that no fault on the list explains. Nothing ties one to a piece of software but its words. */
const unexplained = (read: Read, f: Facts): readonly Rec[] => { const known = new Set((f.records.get(placeOf(Bug)) ?? []).map((b) => b.id)); return read(SupportCase).filter((s) => !at(s, "bug").some((b) => known.has(b)) && !at(s, "status").some((x) => OVER.includes(x))); };
const casesOf = (cases: readonly Rec[], bug: Rec): readonly Rec[] => cases.filter((s) => at(s, "bug").includes(bug.id));
/** One thing to mend or bring up to date: its fault, if there is one, the software it may be in, and who is troubled. */
type Job = { readonly id: string; readonly bug?: Rec; readonly software: readonly Rec[]; readonly cases: readonly Rec[] };

/** The faults that call for a repair, the most harmful first. One somebody has begun to mend still does. */
const faults = (read: Read, f: Facts): readonly Rec[] => {
  const open = read(Bug), begun = (f.records.get(placeOf(Bug)) ?? []).filter((b) => b.value["status"] === "in-progress" && !open.some((o) => o.id === b.id));
  return [...open, ...begun].toSorted((a, b) => String(a.value["severity"]).localeCompare(String(b.value["severity"])));
};
const jobsIn = (read: Read, f: Facts): readonly Job[] => {
  const software = softwareIn(read), handedOutBefore = (id: string): boolean => (f.records.get(placeOf(Handoff)) ?? []).some((h) => h.id === id), last = daysOn(f.today, DAYS_AHEAD);
  return [
    // With no software in use there is nobody to hand a new repair to, and one that was handed out is stopped.
    ...faults(read, f).map((bug) => ({ id: `${REPAIR}${bug.id}`, bug, software, cases: casesOf(read(SupportCase), bug) })).filter((j) => software.length > 0 || handedOutBefore(j.id)),
    // The day is in the id, so the update of the next version is a piece of work of its own.
    ...software.flatMap((c) => at(c, "support_ends").filter((day) => day <= last && at(c, "planned_retirement.on").length === 0).map((day) => ({ id: `${UPDATE}${c.id}-${day}`, software: [c], cases: unexplained(read, f) }))),
  ];
};
const restsOn = (j: Job): Item["from"] => [[Bug, j.bug ? [j.bug] : []], [ConfigurationItem, j.software], [SupportCase, j.cases]];
const ownersOf = (item: Item): readonly string[] => [...new Set(item.from.filter(([r]) => r.id === ConfigurationItem.id).flatMap(([, rs]) => rs.flatMap((c) => at(c, "owner"))))];
const requestFor = (work: string): string => `put-${work}-into-use`;

/** What the holder of a repair reads: the fault, with the steps that bring it out, and the customers' own words about it. */
const saidOf = (work: string, f: Facts): readonly string[] => (f.records.get(placeOf(Bug)) ?? []).filter((b) => `${REPAIR}${b.id}` === work)
  .flatMap((b) => [fileOf(Bug, b.id), ...casesOf(f.records.get(placeOf(SupportCase)) ?? [], b).map((s) => fileOf(SupportCase, s.id))]);

export const keepingInRepair: readonly [Writing, How] = [specOf(writing, E8_5_5_1), {
  title: "Execute IT service/solution maintenance lifecycle",
  parts: {
    [Handoff.id]: {
      named: ["repair-", "update-"],
      // How far a mender may go is for a person to say, and nothing is handed out before they have.
      first: true,
      prompt: "Where a fault is shown, this is its repair: name the fault, and make the first check the steps that bring it out, run again. Where the fault has no such steps, the first task is to find out how it happens, and the first check is that somebody else can make it happen from what was written down. Where no fault is shown and software is, this brings that software up to a version its maker still mends, and the checks show that it does what it did before. Where no software is shown, or neither a fault nor software is, the work is no longer called for, so say in the title that it is stopped. At least one check is for a machine to run, and at least one is the holder showing it working. The role is one that looks after the software.",
      items: (read, f) => {
        const made = (id: string, from: Item["from"]): Item => {
          const [only, ...others] = ownersOf({ about: id, from }), stands = f.records.get(placeOf(Handoff))?.find((h) => h.id === id)?.value["role"];
          const role = only === undefined ? stands : others.length ? undefined : only;
          return { about: id, from, settled: handedOut(f, id, from, role === undefined ? {} : { role }) };
        };
        const wanted = jobsIn(read, f).map((j) => made(j.id, restsOn(j)));
        const stopped = [REPAIR, UPDATE].flatMap((begins) => toStop(f, begins, wanted)).map((h) => made(h.id, [[Bug, []], [ConfigurationItem, []], [SupportCase, []]]));
        return [...wanted, ...stopped];
      },
      refuse: (d, item) => namesItsBusiness(item) ?? (item.settled?.["role"] !== undefined || ownersOf(item).includes(String(d["role"])) ? null : `the role is one that looks after the software: ${ownersOf(item).join(", ")}`),
      question: "This is to be mended or brought up to date. What may the person who does it settle alone, leaving out any change to customers' data? After how many failed tries must somebody else look, and how much time or money may one try take, such as 2h or $20? Allow more where people can't work.",
      yes: withItsPage(saidOf),
      none: "No fault is open, and the maker of each piece of software still mends the version in use.",
    },
    [ChangeRequest.id]: {
      named: ["put-repair-", "put-update-"],
      prompt: "Ask for this repair or update to be put into use. Name only the software that the fault or the update is in. A case shown beside an update has no known fault behind it, so use it only where its words are about this software. Where no customer's case is shown, say that no customer has complained, and where no fault is shown, say that nothing was broken. Where the fault shown is no longer open or in progress and was not fixed, or neither a fault nor software is shown, say that the request is taken back. Do not say that the work is finished or that it holds.",
      items: (read, f) => {
        const asked = jobsIn(read, f).map((j): Item => ({ about: requestFor(j.id), from: restsOn(j), settled: { type: j.bug?.value["severity"] === "P0" ? "emergency" : "normal", ...putForward(f, requestFor(j.id), [j.id]) } }));
        // Work that nothing calls for any more was finished, so its request goes forward, or it was not, so its request is taken back.
        const over = [REPAIR, UPDATE].flatMap((begins) => toTakeBack(f, `put-${begins}`, asked)).filter((r) => r.value["status"] === "draft").map((r): Item => {
          const work = r.id.slice("put-".length, -"-into-use".length), done = putForward(f, r.id, [work]);
          return { about: r.id, from: [[Bug, (f.records.get(placeOf(Bug)) ?? []).filter((b) => `${REPAIR}${b.id}` === work)], [ConfigurationItem, softwareIn(read).filter((c) => at(r, "configuration_items").includes(c.id))], [SupportCase, []]], settled: { type: r.value["type"], ...(done["status"] === undefined ? takenBack : done) } };
        });
        return [...asked, ...over];
      },
      written: isForward,
      none: "Nothing was mended or brought up to date, so there is nothing to put into use.",
    },
  },
}];
