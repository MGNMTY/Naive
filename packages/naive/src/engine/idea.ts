#!/usr/bin/env node
// The slot engine of the idea generator (EE-278, EE-279).
// A person says what they want to do in their own words; the slots of their idea's profile, at
// people/<person-id>/ideas/<id>.profile.json beside the idea, hold what was read out of those words; and the person
// confirms each one. Every slot is a node of the idea-slot kind (packages/naive/src/engine/kinds/idea-slot.ts), so
// every write here asks that table first and nothing here holds a rule of who may do what.
//
//   naive idea new <idea> (--words <w> | --chunk <id>) --by <person>
//                                                       start an idea from the person's words, or from a thought they
//                                                       captured (naive capture), kept exactly as they said it
//   naive idea show <idea> [--json]                     each slot with its state, what it holds and the words behind it,
//                                                       the command that confirms each waiting reading, whether the
//                                                       idea is ready to start, and what to ask next
//   naive idea next <idea> [--json]                     the one slot to ask about next, and how
//   naive idea read <idea> <slot> --value <v> --words <w> --confidence <n> [--source person]
//                                                       write down a reading, which waits for the person to confirm it
//   naive idea listen <idea> --words <w> --send [--json]
//                                                       ask the judge to read the slots it can out of the person's words
//   naive idea set <idea> <slot> --value <v> --by <person> [--words <w>]
//   naive idea confirm <idea> <slot> --reading <id> --by <person>
//   naive idea clear <idea> <slot> --by <person>        a person's acts: state a value (which confirms it), confirm a
//                                                       reading in the words shown, or clear a slot
//   node packages/naive/src/engine/idea.ts <workspace> <command> <idea> [<slot>] [...]
//
// <idea> is the idea's id, or its path relative to the workspace (findIdea in idea-resolve.ts). A value is read as
// JSON when it parses and as plain words otherwise, and the whole profile is checked against
// idea-profile.schema.json before anything is written. Only the person whose idea it is (the folder it sits in)
// acts as the person, and an acting agent is refused by the table (person-originates), not by a rule here.
//
// A person confirms exactly the words they were shown. `show` prints the confirm command of each waiting reading, and
// `next` that of the one it asks about. The command's --reading names the reading's value and the words it was read from
// (readingId). A confirm that names another reading than the slot holds is refused with the words it holds now, and
// writes nothing. While a reading waits, a confirm that names none is refused the same way, at a terminal or away from
// one. A slot already confirmed has nothing waiting, so a confirm of it writes nothing and says so.
//
// Code decides and the model only answers. `listen` asks the judge seam (judge in caching.ts) one request with a
// Choice over the industry sectors, a Choice of customer type, a Choice of ambition tier and a Noul that the business
// works online: the slots whose answers are a closed list. Free words (offering, problem, revenue, practice) and
// numbers (team hours, money) are not read by the judge, because a judge answers questions over options and never
// writes a value; an agent or the person writes those with `read` or `set`. The person's words leave the machine
// only on their own command (--send), since no business exists yet to hold judge.send. With no judge or no --send
// nothing is read, the command says so and exits non-zero, and nothing is written.
//
// The profile is a workspace-level record, which the router does not serve, so it is written through
// writeRecordEffect with the workspace as its folder: the line goes to the workspace's provenance.jsonl with the
// bytes in its blob store, as `naive capture resolve` writes the idea itself. Reading and writing are an Effect
// through VentureFs (EE-125).
//
// The ten slots of an idea live in one file, so an act holds that file's record lock (withRecordLockEffect) from its
// read through its provenance line. Two acts at once go one after the other, each judged from what the one before it
// wrote: a reading under way when the person confirmed the slot is refused, and an act on another slot keeps both.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, NotFound, Refused, SchemaInvalid, type NaiveError } from "../core/effect/errors.ts";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import type { ChoiceAnswer, JudgeAnswer, JudgeQuestion, NoulAnswer } from "../core/judge-protocol.ts";
import { question, questionsBeside } from "../core/judge-questions.ts";
import { sha256 } from "../core/line-hash.ts";
import { actingAgent, agentFromEnv } from "../core/provenance.ts";
import { canonicalJson } from "../core/signal-id.ts";
import { localDate, now as clockNow, zoneOf } from "../platform/clock.ts";
import { validateValue } from "../records/validate.ts";
import type { FounderIdea, IdeaProfile, Naics } from "../records/types/records.d.ts";
import { withRecordLockEffect, writeRecordEffect } from "../store/record-write.ts";
import { judge, JudgeWithheld, type Judged } from "./caching.ts";
import { findIdea, ID } from "./idea-resolve.ts";
import { LINES, slotStatus, transition, type ReadPayload, type SlotEvent, type SlotStatus } from "./kinds/idea-slot.ts";
import { childrenOf } from "./naics.ts";

export type Slots = IdeaProfile["slots"];
export type SlotName = keyof Slots & string;
type Slot = NonNullable<Slots[SlotName]>;

/**
 * The ten slots in the order the generator asks them: first the ones that make an idea ready to start (EE-278:
 * industry, place, and an offering or a problem), then the rest in the design's order of its components.
 */
export const ASK_ORDER: readonly SlotName[] = ["industry", "place", "offering", "problem", "customer", "revenue", "team", "practice", "resources", "ambition"];

/** The name of a reading: the hash of what a person is shown to confirm, its value and the words it was read from. Pure. */
export const readingId = (s: Pick<Slot, "value" | "words">): string => sha256(canonicalJson({ value: s.value, words: s.words ?? null })).slice(0, 12);

/** What a person is shown to confirm: the value, and the words it was read from. Pure. */
export const shownWords = (s: { readonly value?: unknown; readonly words?: string }): string => `${JSON.stringify(s.value)}${s.words ? `, read from ${JSON.stringify(s.words)}` : ""}`;

/** The command that confirms a reading in the words shown. It names the idea by its path, which is never ambiguous. Pure. */
const confirmCommand = (loc: Pick<Located, "path" | "owner">, slot: SlotName, s: Pick<Slot, "value" | "words">): string => {
  const path = /^[\w./-]+$/.test(loc.path) ? loc.path : `'${loc.path.replaceAll("'", "'\\''")}'`;
  return `naive idea confirm ${path} ${slot} --reading ${readingId(s)} --by ${loc.owner}`;
};

/** One slot as `show` reports it. */
export interface SlotView { readonly slot: SlotName; readonly status: SlotStatus; readonly value?: unknown; readonly confidence?: number; readonly source?: string; readonly words?: string; readonly confirmed_by?: string }
/** How the generator asks about a slot: fill an empty one, ask again in the person's words, or confirm a sure reading. */
export type Ask = "fill" | "clarify" | "confirm";
export interface Next { readonly slot: SlotName; readonly ask: Ask; readonly why: string }
export interface Readiness { readonly ready: boolean; readonly missing: readonly string[] }

/** Every slot with its state, in asking order. Pure. */
export const slotsOf = (p: IdeaProfile): SlotView[] => ASK_ORDER.map((slot) => {
  const s = p.slots[slot] as Slot | undefined;
  return { slot, status: slotStatus(s), ...(s ? { value: s.value, confidence: s.confidence, source: s.source, ...(s.words ? { words: s.words } : {}), ...(s.confirmed_by ? { confirmed_by: s.confirmed_by } : {}) } : {}) };
});

const confirmed = (p: IdeaProfile, slot: SlotName): boolean => slotStatus(p.slots[slot] as Slot | undefined) === "confirmed";

/**
 * Whether the idea is ready to start (EE-278, decided 2026-11-30): an industry at any level, a place, and either an
 * offering or a problem, each confirmed by the person, because only a person picks. The place slot holds online or
 * a label until the places reference is built, and either counts as a place. Pure.
 */
export function readiness(p: IdeaProfile): Readiness {
  const missing: string[] = [];
  if (!confirmed(p, "industry")) missing.push("industry: what the business would produce");
  if (!confirmed(p, "place")) missing.push("place: where it would work, or that it works online");
  if (!confirmed(p, "offering") && !confirmed(p, "problem")) missing.push("offering or problem: what it would sell, or the problem it would solve");
  return { ready: missing.length === 0, missing };
}

/**
 * The one slot to ask about next: the first in asking order the person has not confirmed. An empty slot is filled; a
 * reading at or above the judge's yes line is put to the person to confirm as it stands; a reading below it is asked
 * about again in the person's own words. Null once every slot is confirmed. Pure.
 */
export function nextQuestion(p: IdeaProfile): Next | null {
  for (const v of slotsOf(p)) {
    if (v.status === "confirmed") continue;
    if (v.status === "empty") return { slot: v.slot, ask: "fill", why: "nobody has said anything for this slot yet" };
    const c = v.confidence ?? 0;
    return c >= LINES.yes
      ? { slot: v.slot, ask: "confirm", why: `a reading at ${c} waits for the person to confirm it` }
      : { slot: v.slot, ask: "clarify", why: `a reading at ${c} is below ${LINES.yes}, so ask again in the person's words` };
  }
  return null;
}

/** What a write carries besides the event: the value, the words, how sure a reading is, who is acting and when. */
export interface Act { readonly value?: unknown; readonly words?: string; readonly confidence?: number; readonly source?: "inferred" | "person"; readonly by: string; readonly at: string }

/** The profile after an admitted event on one slot. The caller has asked the table already. Pure. */
export function applied(p: IdeaProfile, slot: SlotName, event: SlotEvent, a: Act): IdeaProfile {
  const slots: Record<string, unknown> = { ...p.slots };
  const before = p.slots[slot] as Slot | undefined;
  const words = a.words?.trim() ? { words: a.words } : {};
  if (event === "read") {
    const source = a.source ?? "inferred";
    slots[slot] = { value: a.value, confidence: source === "person" ? 1 : a.confidence, source, ...words };
  } else if (event === "set") {
    slots[slot] = { value: a.value, confidence: 1, source: "person", confirmed: true, confirmed_by: a.by, confirmed_at: a.at, ...words };
  } else if (event === "confirm") {
    slots[slot] = { ...before, confirmed: true, confirmed_by: a.by, confirmed_at: a.at };
  } else {
    delete slots[slot];
  }
  return { ...p, updated: a.at, slots: slots as Slots };
}

/** A value as the command line gives it: JSON when it parses, else the words as they are. Pure. */
export const parseValue = (raw: string): unknown => { try { return JSON.parse(raw); } catch { return raw; } };

/** The input of a new idea: the person's words, or the captured thought that holds them. */
export interface NewIdea { readonly idea: string; readonly words?: string; readonly chunk?: string; readonly by?: string; readonly now?: Date }

/** The words of a thought `naive capture` kept, whether or not it was filed in a business since. */
const captured = Effect.fnUntraced(function* (ws: string, chunk: string): Effect.fn.Return<{ readonly text: string; readonly source?: string }, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  if (!ID.test(chunk)) return yield* new Refused({ rule: "idea-path", message: `${chunk} is not a captured thought's id: naive inbox lists them` });
  for (const at of ["inbox", "inbox/assigned"]) {
    const file = join(ws, at, `${chunk}.json`);
    if (yield* fs.exists(file)) return (yield* readJson(file)) as { text: string; source?: string };
  }
  return yield* new NotFound({ what: `captured thought ${chunk}`, path: join(ws, "inbox") });
});

/** Starts an idea in its person's own words, at people/<person>/ideas/<idea>.json. An idea that exists is never rewritten. */
export const newIdea = Effect.fn("newIdea")(function* (ws: string, o: NewIdea): Effect.fn.Return<{ readonly path: string; readonly provenance: string | null }, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  if (!ID.test(o.idea)) return yield* new Refused({ rule: "idea-path", message: `${o.idea} is not an idea id (lowercase letters, digits and hyphens)` });
  if (!o.by) return yield* new Refused({ rule: "person-only", message: "an idea belongs to the person who had it: name yourself (--by)" });
  if (!ID.test(o.by)) return yield* new Refused({ rule: "person-only", message: `${o.by} is not a person id (lowercase letters, digits and hyphens)` });
  const agent = yield* Effect.sync(() => actingAgent(o.by));
  if (agent) return yield* new Refused({ rule: "person-only", message: `${agent} is acting, and only ${o.by} starts an idea of theirs` });
  const said = o.chunk === undefined ? { text: o.words ?? "" } : yield* captured(ws, o.chunk);
  if (!said.text.trim()) return yield* new Refused({ rule: "idea-words", message: "an idea starts from the person's own words (--words, or --chunk for a captured thought)" });
  const path = join("people", o.by, "ideas", `${o.idea}.json`);
  // Two ideas under one id at once: the second waits for the first and is refused, because it finds the file there.
  return yield* withRecordLockEffect(ws, path, Effect.gen(function* () {
    if (yield* fs.exists(join(ws, path))) return yield* new Refused({ rule: "idea-exists", message: `${path} already holds an idea, and an idea is never rewritten: choose another id` });
    const idea: FounderIdea = { id: o.idea, text: said.text, captured: localDate(o.now ?? clockNow(), zoneOf(ws)), ...("source" in said && said.source ? { source: said.source } : {}), status: "open" };
    const checked = validateValue("founder-idea.schema.json", idea);
    if (checked.status !== 0) return yield* new SchemaInvalid({ schema: "founder-idea.schema.json", errors: (checked.stdout || checked.stderr).trim().split("\n").filter(Boolean) });
    const entry = yield* writeRecordEffect(ws, path, idea, { agent: agentFromEnv("person", "cli", { id: o.by }), note: `${o.by} started the idea ${o.idea} in their own words (EE-114)` });
    return { path, provenance: entry.hash };
  }));
});

/** Where an idea and its profile are, and whose idea it is. */
export interface Located { readonly id: string; readonly path: string; readonly profilePath: string; readonly owner: string; readonly profile: IdeaProfile; readonly exists: boolean }

/** The path of an idea's profile, beside the idea. */
const profileOf = (path: string): string => path.replace(/\.json$/, ".profile.json");

/** Finds the idea and reads its profile, or the empty profile a first reading starts. */
export const locateIdea = Effect.fn("locateIdea")(function* (ws: string, idea: string): Effect.fn.Return<Located, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const path = yield* findIdea(ws, idea);
  const [, owner = ""] = path.split("/");
  const id = path.split("/").at(-1)!.replace(/\.json$/, "");
  const profilePath = profileOf(path);
  const exists = yield* fs.exists(join(ws, profilePath));
  const profile = exists ? (yield* readJson(join(ws, profilePath))) as IdeaProfile : { idea: id, slots: {} };
  return { id, path, profilePath, owner, profile, exists };
});

/** What one act wrote: the slot, its state before and after, the provenance line's hash, or null when nothing changed, and the words a confirm confirmed. */
export interface Acted { readonly slot: SlotName; readonly from: SlotStatus; readonly to: SlotStatus; readonly profile: string; readonly provenance: string | null; readonly shown?: string }

/** The input of one act on one slot. `by` names the person for set, confirm and clear. */
export interface ActInput { readonly idea: string; readonly slot: string; readonly event: SlotEvent; readonly value?: unknown; readonly words?: string; readonly confidence?: number; readonly source?: "inferred" | "person"; readonly by?: string; /** The reading a confirm is of (readingId). A confirm of a waiting reading that names none is refused. */ readonly reading?: string; readonly now?: Date; readonly agent?: { readonly id: string; readonly model?: string | null } }

const isSlot = (s: string): s is SlotName => (ASK_ORDER as readonly string[]).includes(s);

/**
 * One act on one slot: who is acting, asked of the idea-slot table, then the profile written with its provenance line.
 * It holds the profile's record lock throughout, so nothing it was judged from moves before it writes.
 */
export const actOnSlot = Effect.fn("actOnSlot")(function* (ws: string, o: ActInput): Effect.fn.Return<Acted, NaiveError, "kernel/Files"> {
  if (!isSlot(o.slot)) return yield* new Refused({ rule: "idea-slot", message: `${o.slot} is not a slot of the idea profile: ${ASK_ORDER.join(", ")}` });
  const at = (o.now ?? clockNow()).toISOString();
  const loc = yield* locateIdea(ws, o.idea);
  const agentId = o.agent?.id ?? (yield* Effect.sync(() => actingAgent(o.by)));
  if (o.event !== "read") {
    if (!o.by) return yield* new Refused({ rule: "person-only", message: `naive idea ${o.event} is a person's act: name yourself (--by)` });
    if (!agentId && o.by !== loc.owner) return yield* new Refused({ rule: "person-only", message: `${o.by} is not the person whose idea ${loc.path} is (${loc.owner}): only they ${o.event} its slots` });
  }
  const held = loc.profile.slots[o.slot] as Slot | undefined;
  const from = slotStatus(held);
  const payload: Partial<ReadPayload> = { source: o.source ?? "inferred", confidence: o.confidence, ...(o.words ? { words: o.words } : {}) };
  const step = transition(from, o.event, agentId ? "agent" : "person", payload, agentId ?? o.by ?? "person");
  if (step.refused) return yield* new Refused({ rule: step.refused.refuse_rule ?? `idea-slot-${step.refused.rule}`, message: `${o.slot}: ${step.refused.why}` });
  if (o.event === "confirm" && held && o.reading !== readingId(held) && (o.reading || from !== "confirmed")) {
    const why = !o.reading ? "a confirm names the reading you were shown (--reading)" : "the slot no longer holds the words you were shown";
    const now = from === "confirmed" ? `You have already confirmed ${shownWords(held)}` : `It holds ${shownWords(held)}\nto confirm these words: ${confirmCommand(loc, o.slot, held)}`;
    return yield* new Refused({ rule: "idea-words-shown", message: `${o.slot}: ${why}, so nothing was written. ${now}` });
  }
  // A confirm of a confirmed slot and a clear of an empty one are the table's same-state rows: nothing to write.
  if ((o.event === "confirm" || o.event === "clear") && step.to === from) return { slot: o.slot, from, to: from, profile: loc.profilePath, provenance: null };
  if ((o.event === "read" || o.event === "set") && o.value === undefined) return yield* new Refused({ rule: "idea-slot", message: `${o.slot}: a ${o.event} carries the value (--value)` });

  const next = applied(loc.profile, o.slot, o.event, { value: o.value, words: o.words, confidence: o.confidence, source: o.source, by: o.by ?? agentId ?? "person", at });
  const checked = validateValue("idea-profile.schema.json", next);
  if (checked.status !== 0) return yield* new SchemaInvalid({ schema: "idea-profile.schema.json", errors: (checked.stdout || checked.stderr).trim().split("\n").filter(Boolean) });
  const who = agentId
    ? agentFromEnv("agent", "cli", { id: agentId, ...(o.agent?.model ? { model: o.agent.model } : {}) })
    : agentFromEnv("person", "cli", { id: o.by });
  const entry = yield* writeRecordEffect(ws, loc.profilePath, next, { agent: who, note: `${o.event} the ${o.slot} slot of idea ${loc.id} (EE-279): ${from} to ${step.to}` });
  return { slot: o.slot, from, to: step.to, profile: loc.profilePath, provenance: entry.hash, ...(o.event === "confirm" && held ? { shown: shownWords(held) } : {}) };
}, (act, ws, o) => Effect.flatMap(findIdea(ws, o.idea), (path) => withRecordLockEffect(ws, profileOf(path), act)));

/** What `show` prints: every slot, whether the idea is ready to start, and what to ask next. */
export const showIdea = Effect.fn("showIdea")(function* (ws: string, idea: string) {
  const loc = yield* locateIdea(ws, idea);
  const slots = slotsOf(loc.profile).map((v) => {
    const s = loc.profile.slots[v.slot] as Slot | undefined;
    return s && v.status === "unconfirmed" ? { ...v, confirm: confirmCommand(loc, v.slot, s) } : v;
  });
  const next = nextQuestion(loc.profile);
  const asked = slots.find((v) => v.slot === next?.slot);
  return {
    idea: loc.id, path: loc.path, profile: loc.exists ? loc.profilePath : null, slots, readiness: readiness(loc.profile),
    next: next && asked && "confirm" in asked ? { ...next, value: asked.value, ...(asked.words ? { words: asked.words } : {}), confirm: asked.confirm } : next,
  };
});

// The judge's reading (plan item 7, from reference data only).

const QUESTIONS = questionsBeside(import.meta.url, "idea-slots");
/** The option a Choice takes when the words do not say. */
export const NONE = "none";
/** The NAICS reference beside the function modules, at the same relative path in the source and in dist/. */
const NAICS_FILE = fileURLToPath(new URL("../functions/naics.json", import.meta.url));

/**
 * The industries the judge chooses among: every NAICS sector, and in place of a sector Census publishes as a range
 * (31-33, 44-45, 48-49), which no business records, the subsectors under it. Keyed by code. Pure.
 */
export function industryOptions(n: Naics): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of n.codes.filter((x) => x.level === 2)) {
    if (/^\d{2}$/.test(c.code)) out[c.code] = c.title;
    else for (const sub of childrenOf(n, c.code)) out[sub.code] = sub.title;
  }
  out[NONE] = "The words do not say what the business would produce";
  return out;
}

/** The one judge request: the person's words as the state, and the four questions with closed answers. Pure. */
export function listenRequest(words: string, n: Naics): { state: { words: string }; questions: Record<string, JudgeQuestion> } {
  return {
    state: { words },
    questions: {
      industry: question(QUESTIONS, "industry", { industries: industryOptions(n) }),
      customer: question(QUESTIONS, "customer"),
      ambition: question(QUESTIONS, "ambition"),
      online: question(QUESTIONS, "online"),
    },
  };
}

/** One reading the answers give: the slot, its value and how sure the judge is, or why the slot was not read. */
export type Reading = { readonly slot: SlotName; readonly value: unknown; readonly confidence: number } | { readonly slot: SlotName; readonly skipped: string };

/** The readings the answers give, read at the judge's lines by code. A reading below the no line is not kept. Pure. */
export function readingsOf(a: Readonly<Record<string, JudgeAnswer>>, n: Naics): Reading[] {
  const out: Reading[] = [];
  const choice = (key: string, slot: SlotName, value: (_choice: string) => unknown): void => {
    const c = a[key] as ChoiceAnswer | undefined;
    if (!c) { out.push({ slot, skipped: "the judge did not answer" }); return; }
    if (c.choice === NONE) { out.push({ slot, skipped: "the words do not say" }); return; }
    if (c.confidence < LINES.no) { out.push({ slot, skipped: `too unsure to keep (${c.confidence.toFixed(2)}, below ${LINES.no})` }); return; }
    out.push({ slot, value: value(c.choice), confidence: c.confidence });
  };
  const sectors = industryOptions(n);
  choice("industry", "industry", (code) => ({ system: "naics", code, label: sectors[code] }));
  choice("customer", "customer", (type) => ({ type }));
  choice("ambition", "ambition", (tier) => tier);
  const online = a.online as NoulAnswer | undefined;
  if (!online) out.push({ slot: "place", skipped: "the judge did not answer" });
  else if (online.noul < LINES.yes) out.push({ slot: "place", skipped: online.noul <= LINES.no ? "the words name no online business; a place is the person's to say" : `unsure whether it works online (${online.noul.toFixed(2)})` });
  else out.push({ slot: "place", value: { kind: "online" }, confidence: online.noul });
  return out;
}

/** What `listen` did with each slot it could read: written as a reading, or left as it was and why. */
export type Heard = { readonly slot: SlotName; readonly wrote: boolean; readonly why: string; readonly confidence?: number };

/**
 * Asks the judge to read the closed-answer slots out of the person's words, and writes each reading the table admits.
 * The words are sent only with `send`, the person's own command. With no judge or no consent it fails closed and says
 * so, and nothing is written.
 */
export const listen = Effect.fn("listen")(function* (ws: string, o: { idea: string; words: string; send?: boolean; now?: Date; cmd?: string | string[] }): Effect.fn.Return<{ idea: string; model: string | null; heard: Heard[] }, NaiveError, "kernel/Files"> {
  if (!o.words.trim()) return yield* new Refused({ rule: "idea-listen", message: "listen reads the person's own words: give them (--words)" });
  yield* locateIdea(ws, o.idea);
  const n = (yield* readJson(NAICS_FILE)) as Naics;
  const judged: Judged = yield* Effect.tryPromise({
    try: () => judge(null, listenRequest(o.words, n), { site: "idea-slots", send: o.send === true, ...(o.cmd ? { cmd: o.cmd } : {}) }),
    catch: (e) => new CannotRun({ message: e instanceof JudgeWithheld
      ? `nothing was read and nothing was written: ${o.send === true ? e.message : "the person's words are sent to a judge only with --send, their own command"}. Write each slot with naive idea read or naive idea set`
      : `the judge failed, so nothing was read and nothing was written: ${(e as Error).message}`, cause: e }),
  });
  const heard: Heard[] = [];
  for (const r of readingsOf(judged.answers, n)) {
    if ("skipped" in r) { heard.push({ slot: r.slot, wrote: false, why: r.skipped }); continue; }
    const out = yield* actOnSlot(ws, { idea: o.idea, slot: r.slot, event: "read", value: r.value, words: o.words, confidence: r.confidence, source: "inferred", now: o.now, agent: { id: "idea-slots", model: judged.model } }).pipe(
      Effect.map((a): Heard => ({ slot: r.slot, wrote: true, why: `${a.from} to ${a.to}`, confidence: r.confidence })),
      Effect.catchTag("Refused", (e) => Effect.succeed<Heard>({ slot: r.slot, wrote: false, why: e.message, confidence: r.confidence })),
    );
    heard.push(out);
  }
  return { idea: o.idea, model: judged.model, heard };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const valued = ["--value", "--words", "--confidence", "--source", "--by", "--chunk", "--reading"];
  const flag = (name: string): string | undefined => { const i = argv.indexOf(name); return i < 0 ? undefined : argv[i + 1]; };
  const [root, cmd, idea, slot] = argv.filter((a, i) => !a.startsWith("--") && !valued.includes(argv[i - 1]));
  const json = argv.includes("--json");
  const usage = "usage: node packages/naive/src/engine/idea.ts <workspace> <new|show|next|read|listen|set|confirm|clear> <idea> [<slot>] [--value <v>] [--words <w>] [--chunk <id>] [--confidence <n>] [--source person] [--reading <id>] [--by <person>] [--send] [--json]";
  const say = (o: unknown, text: string): void => console.log(json ? JSON.stringify(o, null, 2) : text);
  await runMain(Effect.gen(function* () {
    if (!root || !cmd || !idea) return yield* new CannotRun({ message: usage });
    if (cmd === "new") {
      const out = yield* newIdea(root, { idea, words: flag("--words"), chunk: flag("--chunk"), by: flag("--by") });
      return say(out, `kept ${out.path}\nnext: naive idea next ${idea}`);
    }
    if (cmd === "show" || cmd === "next") {
      const s = yield* showIdea(root, idea);
      const under = (...rows: string[]): string => rows.map((row) => `\n             ${row}`).join("");
      if (cmd === "next") return say(s.next, s.next ? `${s.next.ask} ${s.next.slot}: ${s.next.why}${"confirm" in s.next ? under(shownWords(s.next), `to confirm these words: ${s.next.confirm}`) : ""}` : "every slot is confirmed");
      const lines = s.slots.map((v) => `  ${v.slot.padEnd(10)} ${v.status.padEnd(12)}${v.status === "empty" ? "" : ` ${JSON.stringify(v.value)} (${v.source}, ${v.confidence}${v.confirmed_by ? `, confirmed by ${v.confirmed_by}` : ""})`}${"confirm" in v ? under(...(v.words ? [`read from ${JSON.stringify(v.words)}`] : []), `to confirm these words: ${v.confirm}`) : ""}`);
      const ready = s.readiness.ready ? "ready to start: naive capture resolve" : `not ready to start: ${s.readiness.missing.join("; ")}`;
      return say(s, [`${s.idea} (${s.path})`, ...lines, ready, s.next ? `next: ${s.next.ask} ${s.next.slot}` : "next: nothing, every slot is confirmed"].join("\n"));
    }
    if (cmd === "listen") {
      const out = yield* listen(root, { idea, words: flag("--words") ?? "", send: argv.includes("--send") });
      return say(out, out.heard.map((h) => `  ${h.slot.padEnd(10)} ${h.wrote ? "read" : "left"}: ${h.why}`).join("\n"));
    }
    if (!["read", "set", "confirm", "clear"].includes(cmd) || !slot) return yield* new CannotRun({ message: usage });
    const raw = flag("--value"), conf = flag("--confidence"), said = flag("--source");
    const source = said === "inferred" || said === "person" ? said : undefined;
    if (said !== undefined && !source) return yield* new CannotRun({ message: "--source is inferred or person" });
    const out = yield* actOnSlot(root, { idea, slot, event: cmd as SlotEvent, value: raw === undefined ? undefined : parseValue(raw), words: flag("--words"), confidence: conf === undefined ? undefined : Number(conf), source, by: flag("--by"), reading: flag("--reading") });
    say(out, out.provenance ? `${out.slot}: ${out.from} to ${out.to} (${out.profile})${out.shown ? `\nconfirmed: ${out.shown}` : ""}` : `${out.slot}: ${out.to} already, nothing written`);
  }));
}
