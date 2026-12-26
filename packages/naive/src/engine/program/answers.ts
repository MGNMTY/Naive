// The answers a person gave a process, read from the log, so a founder who changes their mind can be asked again. The log
// names who wrote a record and for which task of which run, so nothing more is kept. Only the last answer about a record
// counts, and only one whose task says how it is changed (`PersonTask.again`).

import { createHash } from "node:crypto";
import { Effect } from "effect";
import { now } from "../../platform/clock.ts";
import { Keeper, type Written } from "./keeper.ts";
import { askedOf, type Facts, type Program, type Rec, typesOf } from "./program.ts";
import { typeAt } from "./records.ts";
import { personTask } from "./run.ts";
import { ownersOf } from "./subject.ts";

/** One answer that was taken: its code, what it was about, who gave it and when, what it says now, and why it can no longer be changed, or null when it can. */
export type GivenAnswer = {
  readonly code: string; readonly program: Program; readonly task: string; readonly type: string; readonly record: Rec;
  /** The record the run it belongs to is for, by id, or "" for a process that runs once for the business. */
  readonly subject: string;
  readonly by: string; readonly at: string; readonly says: string; readonly closed: string | null;
};

/** Every answer these programs took that a person may look at again, the newest first. */
export const answersGiven = Effect.fnUntraced(function* (dir: string, programs: readonly Program[]) {
  const last = new Map<string, { readonly p: Program; readonly e: Written }>(), keeper = (yield* Keeper)(dir);
  for (const e of yield* keeper.wrote([...new Set(programs.flatMap(typesOf))])) {
    const p = programs.find((x) => personTask(x, e.task)?.task.again), t = p && personTask(p, e.task)!.task;
    if (p && t && e.person && e.place === t.writes) last.set(`${e.task} ${e.place}/${e.id}`, { p, e });
  }
  const out: GivenAnswer[] = [], today = now().toISOString().slice(0, 10);
  for (const { p, e: { task, id, by, at, hash } } of last.values()) {
    const t = personTask(p, task)!.task, places = typesOf(p), asked = askedOf(p);
    const records = new Map(yield* Effect.forEach(places, (x) => Effect.map(keeper.read(x, asked[x]), (rs): readonly [string, readonly Rec[]] => [x, rs])));
    const record = records.get(t.writes)?.find((r) => r.id === id);
    if (!record) continue;
    const facts: Facts = { today, records, met: new Set(), verdicts: new Map() };
    // A record of another type belongs to the run of the one it names. One that names none, or several, is in no one run.
    const owners = p.subject ? [...ownersOf(p.subject, typeAt(t.writes), record)] : [""], subject = owners.length === 1 ? owners[0]! : "";
    const elsewhere = p.subject && !subject ? "it is not about one thing this process runs for" : null;
    out.push({ code: createHash("sha256").update(hash).digest("hex").slice(0, 5), program: p, task, type: typeAt(t.writes), record, subject, by, at, says: t.again!.shows(record, facts), closed: elsewhere ?? t.again!.closed(record, facts) });
  }
  return out.toSorted((a, b) => (a.at < b.at ? 1 : -1));
});
