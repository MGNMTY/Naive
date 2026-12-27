// When a process may wait for another (EE-542 point 4: inputs decide the order). A process waits only for the records it
// reads. Its activities do that themselves: an entry guard names each record a task cannot do without, and the run says
// what it lacks and asks whoever can give it (EE-544, ./lacks.ts). So `requires` is only for an order that no record
// carries, which a law or a decision wants, and it names that reason.
//   - Two processes that write one type get their order from the record: one starts on what the other writes, or each
//     names the records it makes. `check-programs` holds that already (unordered writers).
import type { RecordHandle } from "../../records/record-type.ts";
import { placeOf } from "./acts.ts";
import type { Program } from "./program.ts";

/** What is wrong with how one process waits, in words that say what to do. `decided` says whether a decision with that id is in force. Pure. */
export const waitProblems = (p: Program, decided: (_id: string) => boolean): readonly string[] => {
  const out: string[] = [];
  const { meetings = [], records = [], because } = p.requires ?? {};
  const waits = [...meetings, ...records.map((r) => r.id)];
  if (waits.length > 0 && because === undefined) out.push(`${p.id} waits for ${waits.join(" and ")} and gives no law or decision for it. Drop the wait, so each activity opens on the records it reads, or name the reason in because`);
  if (because !== undefined && "decision" in because && !decided(because.decision)) out.push(`${p.id} waits because of ${because.decision}, which is no decision in force`);
  if (because !== undefined && "law" in because && because.law.trim() === "") out.push(`${p.id} waits because of a law and does not name it`);
  if (because?.says.trim() === "") out.push(`${p.id} names a law or decision and does not say what it asks for`);
  for (const [id, a] of Object.entries(p.activities)) {
    const tasks = Object.values(a.tasks), made = new Set(tasks.flatMap((t) => ("writes" in t && typeof t.writes === "string" ? [t.writes] : [])));
    const needed = new Set(tasks.flatMap((t) => ("needs" in t ? (t.needs ?? []) as readonly RecordHandle[] : []).map(placeOf)));
    for (const place of needed) if (!made.has(place) && !a.entry.reads.includes(place)) out.push(`${id} cannot do without ${place} and its entry does not look for it, so it would open and fail`);
  }
  return out;
};
