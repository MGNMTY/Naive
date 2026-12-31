// Writes down for the tables on Postgres which moves of a record are a person's, so that the tables hold what the files'
// door holds (packages/naive/src/store/postgres/tables.sql, `persons_own`). It reads every kind that is a record with a
// status, and writes packages/naive/src/store/postgres/person-moves.json. `types` names every record type, so that the
// tables refuse one they do not know, and says which of them an AI may not change without a person's yes. `moves` has an entry for each record type or list inside one that has a status.
//
//   class      the kind of decision a change to this type is, as on files (`gateOf` in records/routes/routes.ts)
//   level      who makes that decision unless the business says otherwise, from template/governance/decision-rights.json.
//              Empty when a change to the type needs no yes. A type no route leads to is one an AI cannot write on files
//              either, so it says "escalate"
//   proposed   the states a program may keep working in on such a record, while no person has acted on it (EE-531)
//
//   live_after what a record of this type waits for before it goes live, for the few that wait (engine/live-after.ts,
//              EE-700): the record type, the place as a folder names it, the decision, and the status in which a record
//              is only proposed and so not live yet
//   acts       the fields that say a person did something (x-person-act, records/person-acts.ts): `at` is the way to the
//              field, with [] for each entry of a list, and `unless` the words that say Naive set it. Left out for none
//
//   list       the field its parts sit in, such as a meeting's agenda, and empty for the record itself
//   part       the field that names one part
//   at         the field that says where it stands
//   first      where it stands when it says nothing there, empty where it has to say it
//   signs      the fields that say who said yes, which only a person fills
//   kept       whether a part with such a yes on it is changed or taken out by a person alone
//   rows       the moves its lifecycle has for anybody, a new record's from `absent`: any other is refused, for a person
//              too. Null where the files' door judges the move with more than the two states
//   program    what a program that speaks for a person may do on its own, and `assistant` what one with its own key may:
//     free     the moves it may make, as `open>deferred`; a new record comes from `absent`
//     held     the states only a person puts it in, where what they approved is not reworded without them
//     open     the fields it may still fill in such a state
//
//   node packages/naive/importers/person-moves.ts            write it
//   node packages/naive/importers/person-moves.ts --check    exit 1 when the committed file differs from a fresh run
//
// Nobody edits the file by hand. The full test run and person-moves-test.ts fail when it is stale. A record type gets its entry from its schema's `transitions` block, and the few whose
// kind is written by hand from that kind.

import { join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../src/core/effect/fs.ts";
import { runMain } from "../src/core/effect/run.ts";
import { LIFECYCLE_FIELDS } from "../src/engine/goals.ts";
import { personStates } from "../src/engine/kinds/approved-edit.ts";
import { BLOCKS } from "../src/engine/kinds/blocks.ts";
import { KINDS } from "../src/engine/kinds/index.ts";
import { OPEN_FIELDS } from "../src/engine/kinds/connection.ts";
import { atProposed } from "../src/engine/kinds/record-kind.ts";
import { liveWaitOf } from "../src/engine/live-after.ts";
import { listSchemas, readSchema } from "../src/records/index.ts";
import { personActMarks, type PersonActMark } from "../src/records/person-acts.ts";
import { gateOf, resolve, routes } from "../src/records/routes/routes.ts";
import { CONOPS_FIELD, RECORD as TARGET } from "../src/engine/target-parts.ts";
import { COMMITMENT_FIELDS } from "../src/engine/version-scopes.ts";

const root = new URL("../../..", import.meta.url).pathname;
export const PERSON_MOVES = "packages/naive/src/store/postgres/person-moves.json";
const NO_BUSINESS = join(root, "packages/naive/src/store/postgres");
const ABSENT = "absent", SAME = "same";

type Rules = { readonly free: readonly string[]; readonly held: readonly string[]; readonly open: Readonly<Record<string, readonly string[]>> };
type Signs = readonly (readonly string[])[];
export type PersonMoves = {
  readonly type: string; readonly list: string; readonly part: string; readonly at: string; readonly first: string;
  readonly signs: Signs; readonly kept: boolean; readonly rows: readonly string[] | null; readonly program: Rules; readonly assistant: Rules;
};
type Move = { readonly from: string | readonly string[]; readonly on: string; readonly to: string };
type Table = { readonly states: Readonly<Record<string, { readonly stage: string; readonly still_open?: readonly string[] | undefined }>>; readonly events: Readonly<Record<string, { readonly by?: unknown } | undefined>>; readonly moves: readonly Move[] };

/**
 * The hand-written kinds whose record has one status, whether their words are held where only a person puts them, and
 * the fields still open to anybody there. The files refuse some changes to a live worker, permission or key and let
 * others through. Here all of them wait. A role's words are anybody's on files too. A new decision may come settled, as a
 * new record of a generated kind may, and the others start at their first state. A phase is moved by its gate, so its
 * moves are not judged here.
 */
const BY_HAND: Readonly<Record<string, { readonly at: string; readonly words: boolean; readonly rows?: "far" | "none"; readonly open?: readonly string[] }>> = {
  "connection": { at: "status", words: true, open: OPEN_FIELDS }, "decision": { at: "status", words: true, rows: "far" }, "permission": { at: "status", words: true },
  "phase": { at: "phase", words: false, rows: "none" }, "role": { at: "status", words: false }, "signing-key": { at: "status", words: true }, "worker": { at: "status", words: true },
};
/** The fields that say who said yes, where they are not the status itself. */
const SIGNS: Readonly<Record<string, Signs>> = {
  "artifact": [["approved_by"]],
  "decision-record": [["provenance", "approved_by"], ["provenance", "approved_at"], ["decided_by"], ["withdrawn_by"]],
  "goal": LIFECYCLE_FIELDS.filter((f) => f !== "status").map((f) => [f]),
  "version-scope": COMMITMENT_FIELDS.filter((f) => f !== "status").map((f) => [f]),
};

/** Whether a program, or an assistant with its own key, may fire an event. What only a named system reports is neither's to say. Pure. */
const may = (by: unknown, who: "program" | "assistant"): boolean => {
  const said = typeof by === "object" && by !== null && "who" in by ? by.who : by;
  return said === "anyone" || who === "program" && said === "code-or-person";
};
const froms = (m: Move): readonly string[] => (typeof m.from === "string" ? [m.from] : m.from);

const stepsOf = (k: Table, fires: (by: unknown) => boolean): readonly (readonly [string, string])[] =>
  k.moves.filter((m) => m.to !== SAME && fires(k.events[m.on]?.by)).flatMap((m) => froms(m).map((f) => [f, m.to] as const));
/** The moves these steps give. A record that exists moves one step, and a new one may be written wherever the steps lead from nothing, when `far`. Pure. */
const reach = (steps: readonly (readonly [string, string])[], far = true): readonly string[] => {
  const reached = new Set<string>();
  for (let grew = [ABSENT]; far && grew.length;) { grew = steps.filter(([f, t]) => grew.includes(f) && !reached.has(t)).map(([, t]) => t); for (const t of grew) reached.add(t); }
  return [...new Set([...[...reached].map((to) => [ABSENT, to] as const), ...steps].filter(([f, t]) => f !== t).map(([f, t]) => `${f}>${t}`))].sort();
};

/** What one of the two may do on its own, from the kind's table. Pure. */
const rulesOf = (k: Table, who: "program" | "assistant", words: boolean, always: readonly string[]): Rules => {
  const free = reach(stepsOf(k, (by) => may(by, who)));
  const stages = Object.fromEntries(Object.entries(k.states).filter(([s]) => s !== ABSENT).map(([s, x]) => [s, x.stage]));
  const held = words ? [...personStates(k.moves.map((m) => ({ from: froms(m), to: m.to, anyone: may(k.events[m.on]?.by, who) })), ABSENT, stages)] : [];
  const open = held.flatMap((s) => { const o = [...always, ...(who === "program" ? k.states[s]?.still_open ?? [] : [])]; return o.length ? [[s, o] as const] : []; });
  return { free, held, open: Object.fromEntries(open) };
};
const NONE: Rules = { free: [], held: [], open: {} };
/** One entry from its kind's table. Pure. */
const movesOf = (type: string, at: string, first: string, k: Table, words = true, always: readonly string[] = [], list = "", part = "", rows: readonly string[] | null = reach(stepsOf(k, () => true))): PersonMoves =>
  ({ type, list, part, at, first, signs: list ? [] : SIGNS[type] ?? [], kept: false, rows, program: rulesOf(k, "program", words, always), assistant: rulesOf(k, "assistant", words, always) });

/** Every record type, or list inside one, that a person alone moves somewhere, in order of its name. */
export const personMoves = (): readonly PersonMoves[] => {
  const blocks = BLOCKS.map((b) => movesOf(b.record, b.at, b.fallback ?? "", b as unknown as Table, !b.own_field_only, [], b.list ?? "", b.part_id ?? ""));
  const hand = KINDS.flatMap((k) => {
    const own = BY_HAND[k.id], stored = "stored" in k ? k.stored as { readonly record: string; readonly read: (_r: unknown) => { readonly s: string } | null } | undefined : undefined;
    if (!own || !stored) return [];
    const table = k as unknown as Table, says = stored.read({ id: "x" })?.s;
    return [movesOf(stored.record, own.at, says && says !== ABSENT ? says : Object.keys(table.states).find((s) => s !== ABSENT)!, table, own.words, own.open, "", "", own.rows === "none" ? null : reach(stepsOf(table, () => true), own.rows === "far"))];
  });
  const some = new Set([...blocks, ...hand].map((x) => x.type));
  // A type with a field for the yes and no status the tables can read: its status never moves here.
  const plain = { list: "", part: "", at: "", first: "", signs: [], kept: false, rows: null, program: NONE, assistant: NONE };
  const signed = Object.entries(SIGNS).filter(([type]) => !some.has(type)).map(([type, signs]): PersonMoves => {
    const starts: Rules = { ...NONE, free: [`${ABSENT}>proposed`] };
    return type === "version-scope" ? { ...plain, type, at: "status", first: "proposed", signs, program: starts, assistant: starts } : { ...plain, type, signs };
  });
  // A part of a target stands where the yes on it says, not at a word of its own.
  const parts = ["parts", CONOPS_FIELD].map((list): PersonMoves => ({ ...plain, type: TARGET, list, part: "id", signs: [["accepted_by"], ["accepted_at"]], kept: true }));
  return [...blocks, ...hand, ...signed, ...parts].sort((a, b) => (`${a.type} ${a.list} ${a.at}` < `${b.type} ${b.list} ${b.at}` ? -1 : 1));
};

export type HeldType = { readonly type: string; readonly class: string | null; readonly level: string | null; readonly proposed: readonly string[]; readonly live_after?: { readonly type: string; readonly place: string; readonly decision: string; readonly open_at?: string }; readonly acts?: readonly PersonActMark[] };
/** Who has to say yes to an AI's change of each of these record types, by the same rule and template as on files. */
export const heldTypes = (types: readonly string[]): readonly HeldType[] => { const schemas = new Set(listSchemas()); return types.map((type) => {
  const mine = routes().filter((r) => r.record === type), at = mine.find((r) => r.decision_class);
  // A place with no register of its own is read by the template alone.
  const gate = at ? gateOf(at, NO_BUSINESS) : null, own = gate ? BLOCKS.filter((b) => b.record === type && !b.own_field_only) : [];
  const proposed = [...new Set(own.flatMap((b) => Object.keys(b.states)))].filter((s) => own.every((b) => atProposed(b, { [b.at]: s })));
  const wait = liveWaitOf(type), waits = wait && { type: resolve(wait.after).r?.record ?? "", place: wait.after, decision: wait.decision, ...(wait.open_at !== undefined && { open_at: wait.open_at }) };
  const acts = schemas.has(`${type}.schema.json`) ? personActMarks(readSchema(type)) : [];
  return { type, class: gate?.class ?? null, level: gate?.level ?? (mine.length ? null : "escalate"), proposed, ...(waits && { live_after: waits }), ...(acts.length > 0 && { acts }) };
}); };

/** The file's text: every record type that has a module (records/types/<id>.record.ts), and the moves. */
export const personMovesText = Effect.fn("personMovesText")(function* () {
  const files = yield* (yield* VentureFs).list(join(root, "packages/naive/src/records/types")), end = ".record.ts";
  const types = files.filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)).sort();
  return `{\n"types": [\n${heldTypes(types).map((t) => `  ${JSON.stringify(t)}`).join(",\n")}\n],\n"moves": [\n${personMoves().map((m) => `  ${JSON.stringify(m)}`).join(",\n")}\n]\n}\n`;
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const fs = yield* VentureFs, at = join(root, PERSON_MOVES), now = yield* personMovesText();
    if (!process.argv.includes("--check")) { yield* fs.writeText(at, now); console.log(`wrote ${personMoves().length} entries to ${PERSON_MOVES}`); return; }
    if ((yield* fs.exists(at)) && (yield* fs.readText(at)) === now) { console.log(`${PERSON_MOVES} matches the kinds`); return; }
    console.error(`${PERSON_MOVES} is stale: run node packages/naive/importers/person-moves.ts`);
    process.exitCode = 1;
  }));
}
