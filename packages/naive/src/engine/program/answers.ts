// The answers a person gave a process, read from the log, so a founder who changes their mind can be asked again. The log
// names who wrote a record and for which task of which run, so nothing more is kept. Only the last answer about a record
// counts, and only one whose task says how it is changed (`PersonTask.again`).

import { createHash } from "node:crypto";
import { Effect } from "effect";
import { entriesEffect } from "../../core/provenance.ts";
import { now } from "../../platform/clock.ts";
import { type Facts, type Program, type Rec, typesOf } from "./program.ts";
import { readType, typeAt } from "./records.ts";
import { onlyIdOf, personTask } from "./run.ts";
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
  const last = new Map<string, { readonly p: Program; readonly task: string; readonly route: string; readonly by: string; readonly at: string; readonly hash: string }>();
  for (const e of yield* entriesEffect(dir)) {
    const task = /^run:[^/]+\/(.+)$/.exec(e.agent?.session ?? "")?.[1], by = e.agent?.id;
    if (task === undefined || by === undefined || e.route === undefined) continue;
    const p = programs.find((x) => personTask(x, task)?.task.again), t = p && personTask(p, task)!.task;
    // A person's task writes as the person, and everything else of a run writes as the function's agent.
    if (!p || !t || by.endsWith("-agent") || (e.route !== t.writes && !e.route.startsWith(`${t.writes}/`))) continue;
    last.set(`${task} ${e.route}`, { p, task, route: e.route, by, at: e.at, hash: e.hash });
  }
  const out: GivenAnswer[] = [], today = now().toISOString().slice(0, 10);
  for (const { p, task, route, by, at, hash } of last.values()) {
    const t = personTask(p, task)!.task, places = typesOf(p);
    const records = new Map(yield* Effect.forEach(places, (x) => Effect.map(readType(dir, x), (rs): readonly [string, readonly Rec[]] => [x, rs])));
    const id = onlyIdOf(t.writes) ?? route.slice(t.writes.length + 1), record = records.get(t.writes)?.find((r) => r.id === id);
    if (!record) continue;
    const facts: Facts = { today, records, met: new Set(), verdicts: new Map() };
    // A record of another type belongs to the run of the one it names. One that names none, or several, is in no one run.
    const owners = p.subject ? [...ownersOf(p.subject, typeAt(t.writes), record)] : [""], subject = owners.length === 1 ? owners[0]! : "";
    const elsewhere = p.subject && !subject ? "it is not about one thing this process runs for" : null;
    out.push({ code: createHash("sha256").update(hash).digest("hex").slice(0, 5), program: p, task, type: typeAt(t.writes), record, subject, by, at, says: t.again!.shows(record, facts), closed: elsewhere ?? t.again!.closed(record, facts) });
  }
  return out.toSorted((a, b) => (a.at < b.at ? 1 : -1));
});
