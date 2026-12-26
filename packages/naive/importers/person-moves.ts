// Writes down for the tables on Postgres which moves of a record are a person's, so that the tables hold what the files'
// door holds (packages/naive/src/store/postgres/tables.sql, `persons_own`). It reads every kind that is a record with a
// status, and writes packages/naive/src/store/postgres/person-moves.json: one entry for each record type.
//
//   at      the field that says where the record stands
//   first   where a record stands that says nothing there, empty where every record has to say it
//   free    the moves a program may make on its own, as `open>deferred`; a new record comes from `absent`
//   held    the states only a person puts it in, where what they approved is not reworded without them
//   open    the fields a program may still fill in such a state
//   signs   the fields that say who said yes, which only a person fills
//
//   node packages/naive/importers/person-moves.ts            write it
//   node packages/naive/importers/person-moves.ts --check    exit 1 when the committed file differs from a fresh run
//
// Nobody edits the file by hand. A record type gets its entry from its schema's `transitions` block, and the few whose
// kind is written by hand from that kind.

import { join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../src/core/effect/fs.ts";
import { runMain } from "../src/core/effect/run.ts";
import { LIFECYCLE_FIELDS } from "../src/engine/goals.ts";
import { personStates } from "../src/engine/kinds/approved-edit.ts";
import { BLOCKS } from "../src/engine/kinds/blocks.ts";
import { KINDS } from "../src/engine/kinds/index.ts";
import { COMMITMENT_FIELDS } from "../src/engine/version-scopes.ts";

const root = new URL("../../..", import.meta.url).pathname;
export const PERSON_MOVES = "packages/naive/src/store/postgres/person-moves.json";
const ABSENT = "absent", SAME = "same";

export type PersonMoves = {
  readonly type: string; readonly at: string; readonly first: string; readonly free: readonly string[];
  readonly held: readonly string[]; readonly open: Readonly<Record<string, readonly string[]>>; readonly signs: readonly (readonly string[])[];
};
type Move = { readonly from: string | readonly string[]; readonly on: string; readonly to: string };
type Table = { readonly states: Readonly<Record<string, { readonly stage: string; readonly still_open?: readonly string[] | undefined }>>; readonly events: Readonly<Record<string, { readonly by?: unknown } | undefined>>; readonly moves: readonly Move[] };

/** The hand-written kinds whose record has one status. The words of a role, worker, permission or connection have a rule of their own in its kind, so only a decision's are held. */
const BY_HAND: Readonly<Record<string, { readonly at: string; readonly words: boolean }>> = {
  connection: { at: "status", words: false }, decision: { at: "status", words: true }, permission: { at: "status", words: false },
  phase: { at: "phase", words: false }, role: { at: "status", words: false }, worker: { at: "status", words: false },
};
/** The fields that say who said yes, where they are not the status itself. */
const SIGNS: Readonly<Record<string, readonly (readonly string[])[]>> = {
  "artifact": [["approved_by"]],
  "decision-record": [["provenance", "approved_by"], ["provenance", "approved_at"], ["decided_by"], ["withdrawn_by"]],
  "goal": LIFECYCLE_FIELDS.filter((f) => f !== "status").map((f) => [f]),
  "version-scope": COMMITMENT_FIELDS.filter((f) => f !== "status").map((f) => [f]),
};

/** Whether Naive's own code may fire an event. What only a named system reports is not a program's to say. Pure. */
const programs = (by: unknown): boolean => {
  const who = typeof by === "object" && by !== null && "who" in by ? by.who : by;
  return who === "anyone" || who === "code-or-person";
};
const froms = (m: Move): readonly string[] => (typeof m.from === "string" ? [m.from] : m.from);

/** One type's entry from its kind's table. Pure. */
export const movesOf = (type: string, at: string, first: string, k: Table, words = true): PersonMoves => {
  const steps = k.moves.filter((m) => m.to !== SAME && programs(k.events[m.on]?.by)).flatMap((m) => froms(m).map((f) => [f, m.to] as const));
  // A new record may be written where a program could have brought it, step by step. One that exists moves one step.
  const reached = new Set<string>();
  for (let grew = [ABSENT]; grew.length;) { grew = steps.filter(([f, t]) => grew.includes(f) && !reached.has(t)).map(([, t]) => t); for (const t of grew) reached.add(t); }
  const free = [...new Set([...[...reached].map((to) => [ABSENT, to] as const), ...steps].filter(([f, t]) => f !== t).map(([f, t]) => `${f}>${t}`))].sort();
  const stages = Object.fromEntries(Object.entries(k.states).filter(([s]) => s !== ABSENT).map(([s, x]) => [s, x.stage]));
  const held = words ? [...personStates(k.moves.map((m) => ({ from: froms(m), to: m.to, anyone: programs(k.events[m.on]?.by) })), ABSENT, stages)] : [];
  return { type, at, first, free, held, open: Object.fromEntries(held.flatMap((s) => { const o = k.states[s]?.still_open; return o ? [[s, o]] : []; })), signs: SIGNS[type] ?? [] };
};

/** Every record type a person alone moves somewhere, in order of its name. */
export const personMoves = (): readonly PersonMoves[] => {
  const blocks = BLOCKS.filter((b) => b.list === null).map((b) => movesOf(b.record, b.at, b.fallback ?? "", b as unknown as Table));
  const hand = KINDS.flatMap((k) => {
    const own = BY_HAND[k.id], stored = "stored" in k ? k.stored as { readonly record: string; readonly read: (_r: unknown) => { readonly s: string } | null } | undefined : undefined;
    if (!own || !stored) return [];
    const table = k as unknown as Table, says = stored.read({ id: "x" })?.s;
    return [movesOf(stored.record, own.at, says && says !== ABSENT ? says : Object.keys(table.states).find((s) => s !== ABSENT)!, table, own.words)];
  });
  const some = new Set([...blocks, ...hand].map((x) => x.type));
  // A type with a field for the yes and no status the tables can read: its status never moves here.
  const signed = Object.entries(SIGNS).filter(([type]) => !some.has(type)).map(([type, signs]): PersonMoves =>
    type === "version-scope" ? { type, at: "status", first: "proposed", free: [`${ABSENT}>proposed`], held: [], open: {}, signs } : { type, at: "", first: "", free: [], held: [], open: {}, signs });
  return [...blocks, ...hand, ...signed].sort((a, b) => (a.type < b.type ? -1 : 1));
};

const text = (): string => `[\n${personMoves().map((m) => `  ${JSON.stringify(m)}`).join(",\n")}\n]\n`;

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const fs = yield* VentureFs, at = join(root, PERSON_MOVES), now = text();
    if (!process.argv.includes("--check")) { yield* fs.writeText(at, now); console.log(`wrote ${personMoves().length} record types to ${PERSON_MOVES}`); return; }
    if ((yield* fs.exists(at)) && (yield* fs.readText(at)) === now) { console.log(`${PERSON_MOVES} matches the kinds`); return; }
    console.error(`${PERSON_MOVES} is stale: run node packages/naive/importers/person-moves.ts`);
    process.exitCode = 1;
  }));
}
