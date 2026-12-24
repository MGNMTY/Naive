// What the studio's timeline must say, worked out a second time in plain code. It reads the raw files: the lines, the
// keys that are left and the pretend outside world's own log. It imports nothing of the kernel, so a fault in the
// interpreter, the door, the folds or the runner is not a fault here too.
//
// The studio's rules are written out below by hand, kind by kind, from what studio.ts and the kernel's documents say.
// `standAfter` folds lines into states, `verdict` says what the door must answer, and `runsWrong` holds each run to
// what was really done to the world.

import assert from "node:assert/strict";
import { createDecipheriv, createHash, createSecretKey, type KeyObject } from "node:crypto";
import { isDeepStrictEqual } from "node:util";

export type Json = Readonly<Record<string, unknown>>;
interface RawEvent { readonly node: string; readonly kind: string; readonly event: string; readonly seen: number; readonly override: { readonly guard: string; readonly reason: string } | null }
export interface RawEnvelope {
  readonly id: string; readonly source: string; readonly actor: string; readonly entryclass: "act" | "draft" | "observation"; readonly events: readonly RawEvent[];
  readonly accepts: number | null; readonly declines: number | null; readonly payloadDigest: string; readonly payload: string; readonly signature: string;
}
interface RawMoved { readonly guardsHeld: readonly string[]; readonly overridden: readonly { readonly guard: string }[]; readonly timers: readonly { readonly timer: string; readonly due: number }[]; readonly starts?: Readonly<Record<string, readonly string[]>> }
export interface RawLine {
  readonly seq: number; readonly recordedAt: string; readonly prev: string | null; readonly hash: string; readonly nodeSeqs: Readonly<Record<string, number>>; readonly tableVersions: readonly string[];
  readonly outcome: { readonly _tag: "moved"; readonly events: readonly RawMoved[] } | { readonly _tag: "held" } | { readonly _tag: "refused"; readonly rule: string }; readonly envelope: RawEnvelope;
}
interface Change { readonly set: Json; readonly removed: readonly string[] }
type Opened = Change | "erased";

export const PEOPLE: ReadonlySet<string> = new Set(["ada", "ben"]);
const DAY = 86_400_000;
const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
const sorted = (x: unknown): unknown => (Array.isArray(x) ? x.map(sorted) : x !== null && typeof x === "object" ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)])) : x);
const canonical = (x: unknown): string => JSON.stringify(sorted(x));
export const alike = (a: unknown, b: unknown): boolean => isDeepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
const groupBy = <A, K>(all: readonly A[], by: (a: A) => K): ReadonlyMap<K, readonly A[]> => { const out = new Map<K, A[]>(); for (const a of all) { const k = by(a), had = out.get(k); if (had) had.push(a); else out.set(k, [a]); } return out; };
const kindOf = (node: string): string => node.slice(0, node.indexOf("/"));

// ---------------------------------------------------------------- the files

/** The files of a folder by name, as they are at one moment. */
export type Files = ReadonlyMap<string, string>;
/** Every line in these files, in order. A line may be in a segment and in its own file for a moment. */
export const linesIn = (files: Files): readonly RawLine[] => {
  const found = new Map<number, RawLine>();
  for (const [name, text] of files) if (/^\d{12}\.(json|segment)$/.test(name)) {
    for (const row of (name.endsWith(".segment") ? text.slice(text.indexOf("\n") + 1) : text).split("\n")) if (row) { const line = JSON.parse(row) as RawLine; found.set(line.seq, line); }
  }
  return [...found.values()].sort((x, y) => x.seq - y.seq);
};
/** What is wrong with the chain, or null. */
export const chainWrong = (lines: readonly RawLine[]): string | null => {
  let prev: string | null = null, time = "";
  const seqs = new Map<string, number>();
  for (const [i, l] of lines.entries()) {
    const { hash, ...rest } = l;
    if (l.seq !== i + 1) return `line ${i + 1} is missing`;
    if (l.prev !== prev || sha(canonical(rest)) !== hash) return `line ${l.seq} breaks the chain`;
    if (l.recordedAt < time) return `line ${l.seq} is recorded before the line before it`;
    const want: Record<string, number> = {};
    if (l.outcome._tag === "moved") for (const { node } of l.envelope.events) { seqs.set(node, (seqs.get(node) ?? 0) + 1); want[node] = seqs.get(node)!; }
    if (!alike(want, l.nodeSeqs)) return `line ${l.seq} is ${l.outcome._tag} and says it moved ${JSON.stringify(l.nodeSeqs)}`;
    [prev, time] = [hash, l.recordedAt];
  }
  return null;
};
/** Everybody these lines erased. */
export const erasedBy = (lines: readonly RawLine[]): ReadonlySet<string> => new Set(lines.flatMap((l) => (l.outcome._tag === "moved" ? l.envelope.events.filter((e) => e.kind === "erasure").map((e) => e.node.slice("erasure/".length)) : [])));

interface RawPart { readonly salt?: string; readonly text?: string; readonly of?: string | null; readonly sealed?: string }
export interface Reading { readonly parts: (l: RawLine) => readonly { readonly of: string | null; readonly change: Opened }[] }
/** Opens payloads with the keys still in the folder. Whoever `all` erased has none, whatever the folder holds. */
export const readingWith = (keys: Files, all: readonly RawLine[], read = new Map<string, readonly { readonly of: string | null; readonly change: Opened }[]>()): Reading => {
  const erased = erasedBy(all), held = new Map<string, KeyObject | null>();
  const keyOf = (person: string): KeyObject | null => {
    const had = held.get(person);
    if (had !== undefined) return had;
    const text = keys.get(`${sha(person)}.key`), gone = erased.has(person) || keys.has(`${sha(person)}.destroyed`);
    assert.ok(gone || text !== undefined, `there is no key for ${person}, whom nobody erased`);
    const key = gone ? null : createSecretKey(Buffer.from(text!, "base64"));
    held.set(person, key);
    return key;
  };
  const partsOf = (l: RawLine) => {
    const { digests, parts } = JSON.parse(l.envelope.payload) as { digests: readonly string[]; parts: readonly RawPart[] };
    assert.ok(sha(JSON.stringify(digests)) === l.envelope.payloadDigest && digests.length === parts.length, `line ${l.seq} holds other parts than were signed`);
    return parts.map((p, i) => {
      const of = p.of ?? null, key = p.sealed === undefined || of === null ? null : keyOf(of);
      if (p.sealed !== undefined && !key) return { of, change: "erased" as const };
      let { salt, text } = p;
      if (key) {
        const all = Buffer.from(p.sealed!, "base64"), cipher = createDecipheriv("aes-256-gcm", key, all.subarray(0, 12)).setAuthTag(all.subarray(12, 28));
        [salt, text] = JSON.parse(Buffer.concat([cipher.update(all.subarray(28)), cipher.final()]).toString()) as [string, string];
      }
      assert.equal(sha(JSON.stringify([salt, text])), digests[i], `part ${i} of line ${l.seq} is not what was signed`);
      return { of, change: JSON.parse(text!) as Change };
    });
  };
  return { parts: (l) => { const at = `${l.hash} ${[...erased].sort().join()}`, had = read.get(at) ?? partsOf(l); read.set(at, had); return had; } };
};

// ---------------------------------------------------------------- the states

export interface Thing {
  readonly s: string; readonly data: Json; /** A complaint nobody has answered. */ readonly complaint: boolean; /** When its deadline passes. */ readonly due: number | null;
  readonly events: number; /** Its last line, and which event of it. */ readonly last: { readonly seq: number; readonly index: number; readonly table: string };
  /** Whom the last thing said of it was sealed for. */ readonly person: string | null; /** Something said of it can no longer be read. */ readonly wordless: boolean;
}
/** A deadline that passed. */
export interface Rang { readonly node: string; readonly timer: string; readonly due: number; readonly after: Thing["last"] }
export interface Stand { readonly at: number; readonly things: Map<string, Thing>; readonly rang: Rang[]; readonly lines: readonly RawLine[]; readonly reading: Reading }

const EMPTY: Thing = { s: "absent", data: {}, complaint: false, due: null, events: 0, last: { seq: 0, index: 0, table: "" }, person: null, wordless: false };
const RUN_DATA: Json = { key: null, needs_person: true, approved: false, cancel: false, why: null, asked: 0, attempt: 1, final: false, stays: [] };
const first = (kind: string): Thing => ({ ...EMPTY, data: kind === "run" ? RUN_DATA : kind === "relation" ? { related: null, observed: false } : kind === "erasure" ? { by: null } : kind === "same" ? { same: null, why: null, joined: null, parted: null, settled: [], starts: [] } : {} });
export const thingOf = (at: Pick<Stand, "things">, node: string): Thing => at.things.get(node) ?? first(kindOf(node));

/** Where an event leads from a state, or null where nothing leads on. */
const next = (kind: string, { s, data }: Pick<Thing, "s" | "data">, event: string): string | null => {
  const go = (table: Readonly<Record<string, string>>): string | null => table[`${s} ${event}`] ?? null;
  const cancel = data["cancel"] === true;
  switch (kind) {
    case "goal": return go({ "absent set": "set", "set change": "set" });
    case "plan": return go({ "absent write": "draft", "draft agree": "agreed", "draft withdraw": "withdrawn", "agreed withdraw": "withdrawn" });
    case "launch": return go({ "absent draft": "draft", "draft approve": "approved", "approved pay": "approved", "approved seen": "live" });
    case "client": return go({ "absent note": "noted", "noted note": "noted" });
    case "partner": return go({ "absent know": "known", "known tell": "known", "known hear": "known" });
    case "contact": return s === "absent" ? go({ "absent meet": "known" }) : s === "known" ? go({ "known trust": "trusted" }) : event === "trust" ? go({ "reminded trust": "trusted" }) : ["note", "bill", "complain", "answer"].includes(event) ? s : null;
    case "relation": return go({ "absent propose": "proposed", "proposed assert": "active", "proposed reject": "retracted", "active retract": "retracted" });
    case "same": return go({ "absent propose": "proposed", "proposed join": "joined", "proposed reject": "rejected", "joined settle": "joined", "joined part": "parted" });
    case "erasure": return go({ "absent erase": "erased" });
    case "run": return go({
      "absent owe": "pending", "pending hold": "held", "held approve": "pending", "pending start": "running", "pending cancel": "cancelled", "held cancel": "cancelled", "running cancel": "cancelling",
      "running finish": "done", "cancelling finish": "done", "reconciling finish": "done", "running fail": "failed", "cancelling fail": "failed", "reconciling fail": "failed", "running lose": "unknown", "cancelling lose": "unknown",
      "cancelling stop": "cancelled", "reconciling stop": "cancelled", "unknown ask": "reconciling", "unknown cancel": "unknown", "reconciling cancel": "reconciling", "reconciling giveup": "held",
      "reconciling resume": cancel ? "cancelling" : "running", "failed retry": "pending", "failed settle": "settled",
    });
    default: return null;
  }
};
const FINAL = new Set(["plan withdrawn", "launch live", "launch lapsed", "relation retracted", "same parted", "same rejected", "erasure erased", "run done", "run settled", "run cancelled"]);
/** The states a person decided on the way to, so what the node says there is theirs. */
const AGREED = new Set(["goal set", "plan agreed", "launch approved", "contact trusted", "client noted", "partner known", "same joined"]);
const PERSONS: ReadonlySet<string> = new Set(["goal set", "goal change", "plan agree", "plan withdraw", "launch approve", "client note", "partner know", "partner tell", "contact trust", "contact answer",
  "relation assert", "relation reject", "relation retract", "same join", "same reject", "same settle", "same part", "erasure erase", "run approve", "run cancel", "run retry", "run settle"]);
const ANYONES: ReadonlySet<string> = new Set(["plan write", "launch draft", "launch pay", "contact meet", "contact note", "contact bill", "contact complain", "relation propose", "same propose"]);
export const isPersonsOnly = (kind: string, event: string): boolean => PERSONS.has(`${kind} ${event}`);
export const isOver = (kind: string, s: string): boolean => FINAL.has(`${kind} ${s}`);
const CONTENT = new Set(["amend", "revise"]);

const says = (kind: string, thing: Thing, event: string, set: Json, by: string, iso: string): Json => {
  const d = thing.data;
  if (kind === "partner" && event === "hear") return { ...d, heard: [...(d["heard"] as readonly unknown[] ?? []), set["text"]] };
  if (kind === "relation") return event === "propose" ? { related: set, observed: false } : d;
  if (kind === "erasure") return { by };
  if (kind === "same") switch (event) {
    case "propose": return { ...d, same: { kept: set["kept"], other: set["other"] }, why: set["why"] };
    case "join": return { ...d, joined: iso };
    case "settle": return { ...d, settled: [...new Set([...d["settled"] as readonly string[], ...set["settled"] as readonly string[]])] };
    case "part": return { ...d, why: set["why"], parted: iso, starts: set["starts"] };
    default: return { ...d, why: set["why"] };
  }
  if (kind === "run") switch (event) {
    case "hold": return { ...d, asked: Number(d["asked"]) + 1 };
    case "giveup": return { ...d, ...set, needs_person: true, approved: false, asked: Number(d["asked"]) + 1 };
    case "approve": return { ...d, approved: true, why: null, stays: [] };
    case "retry": return { ...d, attempt: Number(d["attempt"]) + 1, approved: true, cancel: false };
    case "finish": return { ...d, why: null, stays: [] };
    case "cancel": return { ...d, cancel: true };
    case "resume": return { ...d, why: null };
    case "owe": case "fail": case "lose": case "stop": return { ...d, ...set };
    default: return d;
  }
  return { ...d, ...set };
};
/** The deadline a state starts when it is entered. */
const deadline = (kind: string, s: string, at: number): { readonly timer: string; readonly due: number } | null =>
  kind === "launch" && s === "draft" ? { timer: "thirty-days", due: at + 30 * DAY } : kind === "contact" && s === "known" ? { timer: "ten-days", due: at + 10 * DAY } : null;

/** The node after an event that lands. `s` is where its row led when it was judged. */
const after = (kind: string, was: Thing, event: string, change: Opened, by: string, time: number, last: Thing["last"]): Thing => {
  const moved = { ...was, events: was.events + 1, last }, s = CONTENT.has(event) ? was.s : next(kind, was, event) ?? was.s, entered = s !== was.s || was.events === 0;
  const due = entered ? deadline(kind, s, time)?.due ?? null : was.due;
  if (change === "erased") return { ...moved, s, due, wordless: true };
  if (CONTENT.has(event)) return { ...moved, data: { ...Object.fromEntries(Object.entries(was.data).filter(([k]) => !change.removed.includes(k))), ...change.set } };
  const complaint = event === "complain" || (was.complaint && event !== "answer");
  return { ...moved, s, due, complaint: kind === "contact" && complaint, data: says(kind, was, event, change.set, by, new Date(time).toISOString()) };
};
const ring = (at: { readonly things: Map<string, Thing>; readonly rang: Rang[] }, until: number): void => {
  for (const [node, t] of at.things) if (t.due !== null && t.due <= until) {
    at.rang.push({ node, timer: kindOf(node) === "launch" ? "thirty-days" : "ten-days", due: t.due, after: t.last });
    at.things.set(node, { ...t, s: kindOf(node) === "launch" ? "lapsed" : "reminded", due: null });
  }
};
/** Every node after these lines, with each deadline due by `at` passed. */
export const standAfter = (lines: readonly RawLine[], at: number, reading: Reading): Stand => {
  const stand: Stand = { at, things: new Map(), rang: [], lines, reading };
  for (const l of lines) {
    if (l.outcome._tag !== "moved") continue;
    const time = Date.parse(l.recordedAt), parts = reading.parts(l);
    ring(stand, time);
    for (const [index, e] of l.envelope.events.entries()) {
      const now = after(e.kind, thingOf(stand, e.node), e.event, parts[index]!.change, l.envelope.actor, time, { seq: l.seq, index, table: l.tableVersions[index]! });
      stand.things.set(e.node, { ...now, person: parts[index]!.of ?? now.person });
    }
  }
  ring(stand, at);
  return stand;
};

// ---------------------------------------------------------------- what is read off the states

interface Joined { readonly id: string; readonly kept: string; readonly other: string; readonly joined: number; readonly parted: number | null; readonly starts: readonly string[] }
export const joinsIn = (at: Pick<Stand, "things">): readonly Joined[] => [...at.things].flatMap(([id, { data: d }]) => {
  const pair = kindOf(id) === "same" ? d["same"] as { kept: string; other: string } | null : null;
  return pair && d["joined"] ? [{ id, ...pair, joined: Date.parse(String(d["joined"])), parted: d["parted"] ? Date.parse(String(d["parted"])) : null, starts: d["starts"] as readonly string[] }] : [];
});
/** The node each joined one is read as. */
export const readAs = (at: Pick<Stand, "things">): ReadonlyMap<string, string> => new Map(joinsIn(at).filter((j) => j.parted === null).map((j) => [j.other, j.kept]));
export const rangName = (r: Rang): string => `${r.timer} ${new Date(r.due).toISOString()}`;
/** Whether a deadline passed while its node was joined to another and nobody has said its work starts. */
const isQuiet = (at: Stand, r: Rang): boolean => joinsIn(at).some((j) => j.other === r.node && j.joined < r.due && (j.parted === null || (r.due <= j.parted && !j.starts.includes(rangName(r)))));
/** The deadlines of `other` that passed while this pair was joined, which whoever parts them must speak to. */
export const passedWhileJoined = (at: Stand, id: string): readonly string[] => { const j = joinsIn(at).find((x) => x.id === id)!; return at.rang.filter((r) => r.node === j.other && r.due > j.joined && isQuiet(at, r)).map(rangName); };

const requires = (at: Pick<Stand, "things">, node: string): readonly string[] => [
  ...(kindOf(node) === "launch" && typeof thingOf(at, node).data["plan"] === "string" ? [String(thingOf(at, node).data["plan"])] : []),
  ...[...at.things].flatMap(([id, t]) => { const r = kindOf(id) === "relation" && t.s === "active" ? t.data["related"] as { edge: string; dependent: string; on: string } | null : null; return r?.edge === "requires" && r.dependent === node ? [r.on] : []; }),
];
/** Whether a plan is agreed and everything it promised is too. Two that promise each other wait for neither. */
export const isDone = (at: Pick<Stand, "things">, plan: string): boolean => {
  const seen = new Set<string>(), all = (p: string): boolean => {
    if (seen.has(p)) return true;
    seen.add(p);
    const t = thingOf(at, p), promised = t.data["promises"];
    return t.s === "agreed" && (!Array.isArray(promised) || promised.every((x) => x === p || all(String(x))));
  };
  return all(plan);
};
/** The gates an edge names, and whether each is open. */
export const gatesIn = (at: Stand): ReadonlyMap<string, string> => {
  const named = [...at.things].flatMap(([id, t]) => (kindOf(id) === "relation" && t.s === "active" ? [(t.data["related"] as { dependent: string } | null)?.dependent ?? ""] : [])).filter((x) => kindOf(x) === "gate");
  return new Map(named.map((g) => [g, requires(at, g).every((p) => isDone(at, p)) ? "open" : "locked"]));
};
/** What a person would say they read of a contact. Two that are equal are the same reading. */
export const readingOf = (at: Pick<Stand, "things">, node: string): string => { const { s, data, complaint, due } = thingOf(at, node); return canonical({ s, data, complaint, due }); };
const differs = (at: Pick<Stand, "things">, kept: string, other: string): readonly string[] => {
  const of = (node: string) => { const t = thingOf(at, node); return new Map<string, unknown>([["state", t.s], ...Object.entries(t.data), ...(t.complaint ? [["cause anomaly:a complaint", 1] as const] : []), ...(t.due === null ? [] : [["deadline ten-days", t.due] as const])]); };
  const a = of(kept), b = of(other);
  return [...new Set([...a.keys(), ...b.keys()])].filter((k) => !isDeepStrictEqual(a.get(k), b.get(k))).sort();
};
const KINDS = new Set(["goal", "plan", "launch", "gate", "partner", "erasure", "same"]);
/** Whom a node is about, once this much is said of it. Undefined when nobody can say. */
const personOf = (at: Pick<Stand, "things">, node: string): string | null | undefined => {
  const kind = kindOf(node), t = thingOf(at, node);
  if (kind === "contact" || kind === "client") { const name = t.data["name"]; return typeof name === "string" && name ? name : t.person ?? undefined; }
  // A run is about whom its node is, and a relation about whom the node it hangs on is.
  if (kind === "run" || kind === "relation") {
    const of = kind === "run" ? (t.data["key"] as { node: string } | null)?.node : (t.data["related"] as { dependent: string } | null)?.dependent;
    return of ? personOf(at, of) ?? null : t.person ?? undefined;
  }
  return KINDS.has(kind) ? null : undefined;
};

/** Every run the lines and the deadlines have started, by the id its cause gives it. */
export interface Owed { readonly id: string; readonly node: string; readonly program: string; readonly seq: number; /** A person signed the act that caused it. */ readonly signed: boolean; readonly needsPerson: boolean; readonly text: unknown }
const PROGRAMS: Readonly<Record<string, string>> = { "launch approve": "studio/Announce", "launch pay": "studio/Pay", "contact bill": "studio/Pay", "contact remind": "studio/Announce", "partner tell": "studio/Tell" };
export const owedIn = (at: Stand, source: string): readonly Owed[] => {
  const owed = (node: string, event: string, table: string, cause: Json, seq: number, signed: boolean, text?: unknown): readonly Owed[] => {
    const program = PROGRAMS[`${kindOf(node)} ${event}`];
    return program ? [{ id: `run/${sha(canonical({ source, node, program, cause, table }))}`, node, program, seq, signed, needsPerson: program !== "studio/Announce", text }] : [];
  };
  // An act that tells and names no text says again what this one said last.
  const last = new Map<string, unknown>();
  return [
    ...at.lines.flatMap((l) => (l.outcome._tag !== "moved" ? [] : l.envelope.events.flatMap((e, index) => {
      const change = at.reading.parts(l)[index]!.change;
      if (e.event !== "hear" && change !== "erased" && "text" in change.set) last.set(e.node, change.set["text"]);
      return owed(e.node, e.event, l.tableVersions[index]!, { _tag: "Line", envelope: l.envelope.id, index }, l.seq, l.envelope.entryclass === "act", last.get(e.node));
    }))),
    ...at.rang.filter((r) => r.timer === "ten-days" && !isQuiet(at, r)).flatMap((r) => owed(r.node, "remind", r.after.table, { _tag: "Timer", timer: r.timer, after: r.after.seq, due: r.due }, r.after.seq, false)),
  ];
};

// ---------------------------------------------------------------- what the door must say

export type Said = "moved" | "held" | "refused";
export interface Asked { readonly envelope: Omit<RawEnvelope, "payload" | "payloadDigest" | "signature">; readonly changes: readonly (Opened)[]; /** For a join: the readings the person took of the two, which their `saw` names. */ readonly saw?: { readonly kept: string; readonly other: string } | undefined }

/** What the door must say of one event, and the first reason it is not simply moved. */
const judge = (at: Stand, a: Asked, i: number, source: string): readonly [Said, string] => {
  const { envelope: { actor, entryclass, events } } = a, e = events[i]!, change = a.changes[i]!, kind = kindOf(e.node), was = thingOf(at, e.node), row = `${kind} ${e.event}`, person = entryclass === "act";
  const no = (why: string): readonly [Said, string] => ["refused", why];
  if (change === "erased") return ["moved", "nobody can read it any more"];
  if (["launch lapse", "contact remind"].includes(row)) return no("nobody sends a deadline");
  const system = kind === "run" && !PERSONS.has(row) ? "runner" : row === "launch seen" ? "sync" : row === "partner hear" ? String(was.data["business"] ?? "") : null;
  if (!PERSONS.has(row) && !ANYONES.has(row) && system === null && !CONTENT.has(e.event)) return no("no such event");
  if (entryclass === "observation" && (PERSONS.has(row) || ANYONES.has(row))) return no("a system decides nothing");
  if (kind === "erasure" && person && e.node !== `erasure/${actor}` && actor !== "ada") return no("not theirs to erase");
  if (readAs(at).has(e.node)) return no("it was joined to another");
  if (!CONTENT.has(e.event) && change.removed.length) return no("a move takes no field away");
  const state = `${kind} ${was.s}`, writes = Object.keys(change.set).length + change.removed.length > 0;
  let held = false;
  if (writes && entryclass !== "observation") {
    if (FINAL.has(state)) return no("it is over");
    if (AGREED.has(state) && !person) held = true;
  }
  if (CONTENT.has(e.event)) {
    if (!writes || entryclass === "observation" || was.s === "absent" || FINAL.has(state) || (e.event === "revise") !== AGREED.has(state)) return no("not how it changes there");
    return held ? ["held", "a person agreed it"] : ["moved", ""];
  }
  if (next(kind, was, e.event) === null) return no("no row");
  if (kind === "erasure" && writes) return no("a tombstone says nothing");
  // An agent may ask for a join that cannot land yet. Whoever signs it is told so.
  if (kind === "same" && was.s !== "absent" && person) { const why = sameWrong(at, a, i, source); if (why) return no(why); }
  if (row === "launch approve") {
    const passes = person ? e.override?.guard : undefined;
    if (passes !== "plan-agreed" && !requires(at, e.node).every((p) => isDone(at, p))) return no("its plan is not agreed");
    const goal = was.data["goal"];
    if (passes !== "within-goal" && typeof goal === "string" && Number(was.data["cost"] ?? 0) > Number(thingOf(at, goal).data["limit"] ?? 0)) return no("it costs more than the goal allows");
  }
  if (kind === "run") {
    const d = was.data, needs = d["needs_person"] === true && d["approved"] !== true, cancel = d["cancel"] === true;
    if ((e.event === "hold" && !needs) || (e.event === "start" && needs) || (e.event === "stop" && !cancel) || (e.event === "retry" && d["final"] === true)) return no("a guard");
  }
  if (system !== null) return actor === system && entryclass === "observation" ? ["moved", ""] : no("only the system that saw it");
  if (PERSONS.has(row) && !person) return kind === "erasure" ? no("only a person erases") : ["held", "only a person"];
  return held ? ["held", "a person agreed it"] : ["moved", ""];
};
/** What is wrong with a join, a settling or a parting. */
const sameWrong = (at: Stand, a: Asked, i: number, source: string): string | null => {
  const e = a.envelope.events[i]!, change = a.changes[i] as Change, { kept, other } = thingOf(at, e.node).data["same"] as { kept: string; other: string };
  if (e.event === "reject") return null;
  if (a.envelope.events.some((x) => x.node !== e.node)) return "signed with something else";
  if (e.event === "settle") {
    const o = thingOf(at, other), brings = [...(o.complaint ? [`anomaly:a complaint:${other}`] : []), ...(typeof o.data["needs"] === "string" ? [String(o.data["needs"])] : [])];
    return (change.set["settled"] as readonly string[]).every((x) => brings.includes(x)) ? null : "it brings no such thing";
  }
  if (e.event === "part") {
    const passed = passedWhileJoined(at, e.node), starts = change.set["starts"] as readonly string[], leaves = change.set["leaves"] as readonly string[];
    return passed.every((p) => starts.includes(p) !== leaves.includes(p)) && [...starts, ...leaves].every((p) => passed.includes(p)) ? null : "it does not say what becomes of a deadline that passed";
  }
  if (kindOf(kept) !== "contact" || kindOf(other) !== "contact") return "only contacts are joined";
  if (!at.things.has(kept) || !at.things.has(other)) return "nothing was written of one";
  for (const j of joinsIn(at)) if (j.parted === null && (j.other === other || j.other === kept || j.kept === other)) return "one is joined already";
  if (thingOf(at, kept).wordless || thingOf(at, other).wordless) return "somebody was erased from one";
  if (owedIn(at, source).some((o) => o.node === other && !isOver("run", thingOf(at, o.id).s))) return "its work is under way";
  if (!a.saw || a.saw.kept !== readingOf(at, kept) || a.saw.other !== readingOf(at, other)) return "one moved since they read it";
  return alike([...change.set["differs"] as readonly string[]].sort(), differs(at, kept, other)) ? null : "it does not say what differs";
};

/** The node every event leaves behind, taken in order, and whom each part is about: the person its node names once that event is in. */
const walk = (at: Stand, a: Asked, seq: number, source: string): { readonly said: Said; readonly why: string; readonly people: readonly (string | null | undefined)[] } => {
  const now: Stand = { ...at, things: new Map(at.things) }, people: (string | null | undefined)[] = [];
  let said: Said = "moved", why = "";
  for (const [i, e] of a.envelope.events.entries()) {
    const change = a.changes[i]!;
    // A held event stops nothing: one after it that breaks a rule for everyone still refuses the whole.
    if (said !== "refused") { const [is, because] = judge(now, a, i, source); if (is === "refused" || (is === "held" && said === "moved")) [said, why] = [is, `${e.event} on ${e.node}: ${because}`]; }
    if (change !== "erased" && (next(kindOf(e.node), thingOf(now, e.node), e.event) !== null || CONTENT.has(e.event))) now.things.set(e.node, { ...after(kindOf(e.node), thingOf(now, e.node), e.event, change, a.envelope.actor, at.at, { seq, index: i, table: "" }), person: thingOf(now, e.node).person });
    people.push(personOf(now, e.node));
  }
  // What is said before the envelope names anybody is about the first it names for that node.
  for (const [i, { node }] of a.envelope.events.entries()) people[i] = people.find((p, j) => j >= i && p !== undefined && a.envelope.events[j]!.node === node);
  return { said, why, people };
};
const quietPart = (c: Opened): boolean => c !== "erased" && !Object.keys(c.set).length && !c.removed.length;

export type Answer = Said | "refused line" | "SubjectMoved" | "DraftAnswered";
/** The held line a sequence names, while nobody has answered it. */
export const openDraft = (lines: readonly RawLine[], seq: number): RawLine | null => {
  const l = lines[seq - 1];
  return l?.outcome._tag === "held" && !lines.some((x) => x.outcome._tag !== "held" && (x.envelope.accepts === seq || x.envelope.declines === seq)) ? l : null;
};
/** What must come of an envelope that was signed well and never sent before, against the lines there are. */
export const verdict = (at: Stand, a: Asked, source: string): { readonly answer: Answer; readonly why: string } => {
  const { envelope: e } = a, draft = e.accepts ?? e.declines, open = draft === null ? null : openDraft(at.lines, draft), erased = erasedBy(at.lines);
  const is = (answer: Answer, why: string) => ({ answer, why });
  if (e.accepts !== null && e.entryclass !== "act") return is("refused", "only a person accepts");
  if (e.declines !== null && e.entryclass === "observation") return is("refused", "a system answers no draft");
  if (e.entryclass === "act") { const stale = e.events.find((x) => x.seen !== thingOf(at, x.node).events); if (stale) return is("SubjectMoved", `${stale.node} moved since`); }
  if (e.declines !== null) {
    if (e.entryclass === "draft" && at.lines[e.declines - 1]?.envelope.actor !== e.actor) return is("refused", "not its own draft");
    return open ? is("refused line", "declined") : is("DraftAnswered", "answered before");
  }
  const { said, why, people } = walk(at, a, at.lines.length + 1, source);
  const gone = e.entryclass !== "observation" && people.some((p) => typeof p === "string" && erased.has(p)), nameless = said !== "refused" && people.some((p, i) => p === undefined && !quietPart(a.changes[i]!));
  const end = gone ? is("refused", "somebody was erased") : nameless ? is("refused", "nobody can say whom it is about") : is(said, why);
  if (draft === null) return end;
  return !open ? is("DraftAnswered", "answered before") : end.answer === "refused" ? is("refused line", end.why) : end;
};

/** What is wrong with the lines from `from` on, each held to the lines before it. `saw` gives the readings a join was signed on. */
export const linesWrong = (lines: readonly RawLine[], from: number, reading: Reading, source: string, saw: (id: string) => Asked["saw"]): string | null => {
  for (const l of lines.slice(from)) {
    const before = lines.slice(0, l.seq - 1), at = standAfter(before, Date.parse(l.recordedAt), reading), { envelope: e } = l, parts = e.events.length ? reading.parts(l) : [], where = `line ${l.seq} (${e.actor}: ${e.events.map((x) => `${x.event} ${x.node}`).join(", ") || `declines ${String(e.declines)}`})`;
    if (e.entryclass === "act" ? !PEOPLE.has(e.actor) : PEOPLE.has(e.actor)) return `${where} is ${e.entryclass} by ${e.actor}`;
    if (l.outcome._tag === "moved") for (const x of e.events) if (isPersonsOnly(x.kind, x.event) && !PEOPLE.has(e.actor)) return `${where} is for a person and ${e.actor} signed it`;
    const known = parts.every((p) => p.change !== "erased"), foreign = e.source !== source;
    if (known) {
      const asked: Asked = { envelope: e, changes: parts.map((p) => p.change), saw: saw(e.id) }, want = verdict(at, asked, source), got = l.outcome._tag === "refused" ? "refused line" : l.outcome._tag;
      if (got !== (foreign && want.answer === "refused" ? "refused line" : want.answer)) return `${where} is ${got} and must be ${want.answer}: ${want.why}`;
      const { people } = walk(at, asked, l.seq, source);
      for (const [i, p] of parts.entries()) { const of = quietPart(p.change) ? null : people[i] ?? null; if (p.of !== of) return `${where}: part ${i} is kept under ${String(p.of)} and is about ${String(of)}`; }
    }
    if (l.outcome._tag !== "moved") continue;
    const stood = standAfter(lines.slice(0, l.seq), Date.parse(l.recordedAt), reading);
    for (const [i, x] of e.events.entries()) {
      const was = thingOf(at, x.node), now = thingOf(stood, x.node), last = e.events.findLastIndex((y) => y.node === x.node) === i, wrote = l.outcome.events[i]!.timers;
      const want = last && now.due !== null && now.due !== was.due ? [now.due] : [];
      if (last && !alike(wrote.map((t) => t.due), want)) return `${where} starts deadlines ${JSON.stringify(wrote)} and must start ${JSON.stringify(want)}`;
    }
  }
  return null;
};

// ---------------------------------------------------------------- the outside world's own log

export interface Did { readonly what: "called" | "did" | "undone" | "declined" | "asked"; readonly step: string; readonly key: Json; /** How many lines there were at the time. */ readonly lines: number }
/** The run a call was made for, whichever try. */
const runOf = (key: Json): string => { const { attempt: _a, ...rest } = key; return `run/${sha(canonical(rest))}`; };
const STEPS: Readonly<Record<string, readonly string[]>> = { "studio/Announce": ["post", "email"], "studio/Pay": ["charge", "receipt"], "studio/Tell": [] };

/** Holds every run to what was done to the world, whatever is still going on. */
export const runsWrong = (at: Stand, log: readonly Did[], source: string): string | null => {
  const owed = new Map(owedIn(at, source).map((o) => [o.id, o])), byRun = groupBy(log, (d) => runOf(d.key));
  for (const id of [...at.things.keys()].filter((x) => kindOf(x) === "run")) if (!owed.has(id)) return `${id} has no cause on the timeline`;
  for (const id of byRun.keys()) if (!owed.has(id)) return `the world was called for ${id}, which nothing on the timeline started`;
  for (const o of owed.values()) {
    const run = thingOf(at, o.id), did = byRun.get(o.id) ?? [], where = `${o.id.slice(0, 12)} (${o.program} for ${o.node}, ${run.s}, try ${String(run.data["attempt"])})`;
    const stand = (step: string, of: readonly Did[] = did): number => of.reduce((n, d) => n + (d.step !== step ? 0 : d.what === "did" ? 1 : d.what === "undone" ? -1 : 0), 0);
    const times = (event: string, before = Infinity): readonly number[] => at.lines.filter((l) => l.seq <= before && l.outcome._tag === "moved" && l.envelope.events.some((e) => e.node === o.id && e.event === event)).map((l) => l.seq);
    const tries = groupBy(did, (d) => Number(d.key["attempt"] ?? 1));
    for (const [n, of] of tries) for (const step of STEPS[o.program]!) if (of.filter((d) => d.what === "called" && d.step === step).length > 1) return `${where} called ${step} twice in try ${n}`;
    for (const d of did.filter((x) => x.what === "called")) {
      if (d.lines < o.seq) return `${where} called ${d.step} before its cause was a line`;
      const n = Number(d.key["attempt"] ?? 1);
      if (n > 1 && times("retry", d.lines).length < n - 1) return `${where} made try ${n} that nobody signed`;
      if (o.needsPerson && !o.signed && !times("approve", d.lines).length) return `${where} called ${d.step} and no person had approved it`;
    }
    for (const n of times("cancel")) { const late = did.filter((d) => d.what === "called" && d.lines > n && times("retry").filter((r) => r > n && r <= d.lines).length === 0); if (late.length > 1) return `${where} went on calling the world after it was cancelled: ${late.map((d) => d.step).join(", ")}`; }
    for (const step of STEPS[o.program]!) if (stand(step) > 1 || stand(step) < 0) return `${where}: ${step} stands ${stand(step)} times for one cause`;
    if (did.filter((d) => d.what === "did" && d.step === "charge").length > 1) return `${where} charged twice for one cause`;
    if (o.program === "studio/Tell") continue;
    const steps = STEPS[o.program]!, stays = steps.filter((s) => s !== "post" && stand(s) === 1);
    if (run.s === "done" && !steps.every((s) => stand(s) === 1)) return `${where} is done and the world has ${steps.map((s) => `${s} ${stand(s)}`).join(", ")}`;
    if (run.s === "failed" || run.s === "cancelled" || run.s === "settled") {
      if (stand("post") !== 0) return `${where} ended without its work and its post stands`;
      // What the run says of somebody erased can no longer be read.
      if (!run.wordless && !alike([...run.data["stays"] as readonly string[]].sort(), [...stays].sort())) return `${where} says ${JSON.stringify(run.data["stays"])} stands and the world has ${JSON.stringify(stays)}`;
      if (run.s === "failed" && steps.every((s) => stand(s, tries.get(Number(run.data["attempt"])) ?? []) === 1)) return `${where} failed and all of its work was done`;
    }
  }
  return null;
};

const REST = new Set(["done", "settled", "cancelled"]);
/** The runs that have not come to rest, once the world is healthy and time has passed. One that waits for a person rests. */
export const stuckIn = (at: Stand, source: string): readonly string[] => owedIn(at, source).flatMap(({ id, node, program, signed }) => {
  const { s, data } = thingOf(at, id), wordless = thingOf(at, node).wordless;
  // Nothing starts for somebody erased.
  if (REST.has(s) || s === "failed" || (wordless && ["absent", "pending", "held"].includes(s))) return [];
  if (s === "held" && (data["why"] !== null || (!signed && data["approved"] !== true))) return [];
  return [`${id.slice(0, 12)} (${program} for ${node}) is ${s}: ${String(data["why"])}`];
});

/** Holds what the other business heard to what this one told it, once every message has come to rest. */
export const messagesWrong = (at: Stand, theirs: readonly RawLine[], reading: Reading, source: string): string | null => {
  const told = owedIn(at, source).filter((o) => o.program === "studio/Tell"), came = theirs.filter((l) => l.envelope.source === source);
  for (const l of came) if (!told.some((o) => o.id === `run/${l.envelope.id}`)) return `the other business has line ${l.seq} from ${source}, which nothing here told it`;
  for (const o of told) {
    const { s, data } = thingOf(at, o.id), kept = came.filter((l) => `run/${l.envelope.id}` === o.id), where = `the message ${JSON.stringify(o.text)} (${s})`;
    if (kept.length > 1) return `${where} was kept ${kept.length} times`;
    const l = kept[0], change = l && reading.parts(l)[0]!.change;
    if (l && (change === "erased" || !alike(change!.set, { text: o.text }))) return `${where} came as ${JSON.stringify(change)}`;
    if (s === "done" && l?.outcome._tag !== "moved") return `${where} is done and the other business has ${l ? "refused it" : "no such line"}`;
    if (s === "failed" && l?.outcome._tag !== "refused") return `${where} failed and the other business ${l ? "kept it" : "never refused it"}`;
    if (s === "cancelled" && l && !(data["stays"] as readonly string[]).includes("send") && !at.lines.some((x) => x.envelope.events.some((e) => e.node === o.id && e.event === "giveup"))) return `${where} says it was never sent and the other business has it`;
  }
  const straight = told.filter((o) => at.lines.every((l) => !l.envelope.events.some((e) => e.node === o.id && ["hold", "giveup", "cancel", "fail"].includes(e.event)))).sort((a, b) => a.seq - b.seq);
  const order = straight.flatMap((o) => came.filter((l) => `run/${l.envelope.id}` === o.id).map((l) => l.seq));
  return order.every((seq, i) => i === 0 || order[i - 1]! < seq) ? null : "messages came in another order than they were sent";
};

// ---------------------------------------------------------------- what one reader may see

/** The nodes ada may read, each as she reads it: a contact only when it names her, a run and a join only with what they are about. */
export const seenBy = (at: Stand, actor: string): ReadonlySet<string> => {
  const may = (node: string): boolean => {
    const { data } = thingOf(at, node), kind = kindOf(node);
    if (kind === "contact") return Array.isArray(data["with"]) && data["with"].includes(actor);
    if (kind === "erasure") return data["by"] === actor;
    if (kind === "run") return data["key"] !== null && may((data["key"] as { node: string }).node);
    if (kind === "same") { const pair = data["same"] as { kept: string; other: string } | null; return pair !== null && may(pair.kept) && may(pair.other); }
    return kind !== "relation" || data["related"] !== null;
  };
  return new Set([...at.things.keys()].filter(may));
};
