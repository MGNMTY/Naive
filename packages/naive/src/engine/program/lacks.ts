// What a run lacks, and who can supply it (docs/master/B8-inputs-import-fail-request/what-a-run-lacks.md, EE-544): a record
// it reads, or a tool it calls. The runner (./run.ts) asks here, and puts what only a person can settle in one question.
//
//   makerOf(facts, process, place, live)    the process that can make a missing record now, or null when only a person can
//   stateOf(place)                          what a person has to say to state a record, from its schema
//   recordFrom(ask, fill, n)                the record their words make
//   toolsOf(task)                           the tools a task calls, in the order it calls them
//   toolText(lack)                          a tool's reason in words, with what to do about it
//
// Every part here is pure except `suppliers`, which reads the facts and asks the run's keeper for the records.
//
// Not built: starting the maker itself (RL-2), the static check that a rule's code declares its tool (RL-9), and the
// reminder of a question a person put off.

import { Effect } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import { DEFAULT_KEY_ENV, NO_MODEL, type ToolLack } from "../../core/effect/model.ts";
import { readSchema } from "../../records/index.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import type { ProgramFacts } from "./facts.ts";
import type { Checked, Fields } from "./looked-at.ts";
import type { Rec, Task } from "./program.ts";
import { DEFAULT_SERVICE, SERVICES } from "./search.ts";
import { readProgramFacts } from "./read-facts.ts";
import { typeAt } from "./records.ts";

/** A schema's property, as far as a question needs it. */
type Prop = { readonly type?: string; readonly description?: string; readonly minItems?: number; readonly minLength?: number; readonly required?: readonly string[]; readonly pattern?: string };
type Shape = { readonly required?: readonly string[]; readonly properties?: Readonly<Record<string, Prop>> };

/** One record a person is asked to state: where it is kept, its type, the fields only they can give, those filled in for them, and the activities that wait. */
export type StateAsk = {
  readonly place: string; readonly type: string; readonly schema: string | null; readonly fill: readonly string[];
  readonly value: Readonly<Record<string, unknown>>; readonly waits: readonly string[];
  /** Whether the record names its business, which the door fills in, so nobody is asked for it. */
  readonly names: boolean;
  /** The fields the waiting work checks besides those, and what it waits for in its own words (./looked-at.ts). */
  readonly checks?: readonly Checked[]; readonly until?: readonly string[];
  /** The record that is there and lacks something, or null for one more beside those that are there. Left out for the first record of a type. */
  readonly there?: string | null;
  /** The day the person said they do not have it yet. */
  readonly later?: string;
  /** Why their last answer was not taken. */
  readonly back?: string;
  /** The fields they gave with it, which they may take back. */
  readonly gave?: readonly string[];
};
/** One tool a person is asked about: which, why it is not usable, and the activities that wait. */
export type ToolAsk = { readonly lack: ToolLack; /** How many times a person said it was seen to, so each time it is asked about is its own question. */ readonly seen: number; readonly waits: readonly string[]; readonly later?: string; readonly back?: string };

/** The id a tool is asked about under, beside the places of records. Pure. */
export const toolId = (tool: ToolLack["tool"]): string => `tool:${tool}`;

/**
 * The process that can make the first record of a place now, or null when there is none: it makes such records, and each
 * record it needs first is live or can itself be made by one that does not wait on this one. A circle has no such
 * process, so a person starts it (WhatARunLacks.tla, Finishes). Pure.
 */
export const makerOf = (facts: ProgramFacts, asker: string, place: string, live: ReadonlySet<string>, asked: ReadonlySet<string> = new Set()): string | null => {
  const now = new Set([...asked, place]);
  const can = (need: string): boolean => live.has(need) || (!now.has(need) && makerOf(facts, asker, need, live, now) !== null);
  return facts.programs.find((p) => p.process !== asker && p.makes?.includes(place) && (p.needs ?? []).every(can))?.process ?? null;
};

/** Every place a maker of these places may need, by the facts, so each is read once. Pure. */
const reachable = (facts: ProgramFacts, places: readonly string[]): ReadonlySet<string> => {
  const seen = new Set(places);
  for (const place of seen) for (const p of facts.programs) if (p.makes?.includes(place)) for (const n of p.needs ?? []) seen.add(n);
  return seen;
};

/** The process that can make each of these missing records, or null for one a person has to state. */
export const suppliers = Effect.fnUntraced(function* <R>(read: (_type: string) => Effect.Effect<readonly Rec[], NaiveError, R>, asker: string, places: readonly string[]) {
  const facts = yield* readProgramFacts(), live = new Set<string>();
  for (const place of reachable(facts, places)) if ((yield* read(place)).length) live.add(place);
  return new Map(places.map((place) => [place, makerOf(facts, asker, place, live)] as const));
});

const schemaAt = (place: string): string | null => (resolveRoute(place).r ?? resolveRoute(`${place}/x`).r)?.schema?.split("/").at(-1) ?? null;
/** What an empty field of this kind holds, or undefined when it has to be said. Pure. */
const empty = (p: Prop | undefined): unknown => (p?.type === "array" && !p.minItems ? [] : p?.type === "object" && !p.required?.length ? {} : undefined);

/** What a founder calls a record whose type is named in our own words. Any other type is called by its name. */
const PLAIN: Readonly<Record<string, string>> = { icp: "the customer", "validation-problem": "the problem", "validation-interview": "a customer interview", "industry-anatomy": "the industry" };
export const plainOf = (type: string): string => PLAIN[type] ?? `the ${type.replaceAll("-", " ")}`;

/** What a person has to say to state the first record of a place. The door names the business, and code names the record. */
export const stateOf = (place: string): Pick<StateAsk, "place" | "type" | "schema" | "fill" | "value" | "names"> => {
  const schema = schemaAt(place), s = (schema === null ? {} : readSchema(schema)) as Shape;
  const said = (s.required ?? []).filter((f) => f !== "venture" && f !== "id"), of = (f: string): unknown => empty(s.properties?.[f]);
  return { place, type: typeAt(place), schema, names: s.required?.includes("venture") === true, fill: said.filter((f) => of(f) === undefined), value: Object.fromEntries(said.flatMap((f) => { const v = of(f); return v === undefined ? [] : [[f, v]]; })) };
};

/** The fields of a record, by its schema. */
export const fieldsOf = (schema: string | null): Fields => (schema === null ? {} : (readSchema(schema) as { readonly properties?: Fields }).properties ?? {});

/** What one field means, in the words of the record's own schema, or null. */
export const meaningOf = (schema: string | null, field: string): string | null => (schema === null ? null : (readSchema(schema) as Shape).properties?.[field]?.description ?? null);

/** Fields a record may take its id from. A person's name is never one, because an id is not erased with its record. */
const NAMES = ["title", "name", "who"] as const;
/** The record a person's words make, with an id worked out from its name, or from its type where it has none. One of `there` keeps its id, so the new one is numbered on. Pure. */
export const recordFrom = (ask: Pick<StateAsk, "type" | "schema" | "value">, fill: Readonly<Record<string, unknown>>, only: string | null, there: readonly string[] = []): { readonly id: string; readonly value: Readonly<Record<string, unknown>> } => {
  const s = (ask.schema === null ? {} : readSchema(ask.schema)) as Shape, value = { ...ask.value, ...fill };
  const named = NAMES.map((k) => (value as Record<string, unknown>)[k]).find((v): v is string => typeof v === "string");
  const first = only ?? ((named ?? "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40).replace(/-$/, "") || `${ask.type}-1`), numbered = /^(.*)-(\d+)$/.exec(first);
  const [stem, from] = named === undefined && numbered ? [numbered[1]!, Number(numbered[2])] : [first, 1], taken = new Set(there);
  let id = first;
  for (let n = from + 1; only === null && taken.has(id); n++) id = `${stem}-${n}`;
  return { id, value: { ...(s.properties?.["id"] ? { id } : {}), ...value } };
};

/** Whether each kind of task calls a model. A person's own step and what code works out from records call none. */
const TOOLS: Readonly<Record<Task["kind"], ToolLack["tool"] | null>> = { generate: "model", judge: "model", label: null, compute: null, rule: null, person: null, sources: null, repository: null, send: null, hole: null };
/** The tools a task needs before it begins: the model first, so nobody pays for a search whose pages no model can read. Pure. */
export const toolsOf = (t: Task): readonly ToolLack["tool"][] => [...(TOOLS[t.kind] === null ? [] : [TOOLS[t.kind]!]), ...(t.kind === "generate" && t.search ? ["search" as const] : [])];

const REASON: Readonly<Record<ToolLack["reason"], string>> = { "not-built": "Not built", "not-chosen": "Not chosen", "not-signed-in": "Not signed in", refused: "Refused", "not-answering": "Not answering" };
const KEY = `the variable model.key_env names, or ${DEFAULT_KEY_ENV}`;
const FIX: Readonly<Record<ToolLack["reason"], string>> = {
  "not-built": "Naive has to add this before the work can go on.",
  "not-chosen": NO_MODEL.replace(/^[^:]*: s/, "S") + ".",
  "not-signed-in": `Put a working key in ${KEY}. Never type the key into an answer.`,
  refused: "Settle it with the service that turned the call down, or name another one in naive.config.json.",
  "not-answering": "Check that the address is right and that the service is up.",
};
/** What a founder reads when our own search is down (WS-4). Why it is stays in the trace and on the run's line, for our staff. */
const DOWN = "Naive's search is down. There is nothing for you to do, and this goes on once it is back.";
/** What to do about a search on a service the founder chose. Pure. */
const searchFix = (l: ToolLack): string => l.reason === "not-signed-in" ? `Put a working key in the variable ${l.key_env ?? "search.key_env names"}. Never type the key into an answer.` : l.reason === "not-built" || l.reason === "not-chosen" ? "Name another service in naive.config.json." : FIX[l.reason].replace(/, or name another one.*$/, ", or name another one in naive.config.json.");
/** Whether a person can do something about a tool. Our own search is ours to put right. Pure. */
export const theirs = (l: ToolLack): boolean => !(l.tool === "search" && l.ours);
/** A tool's reason in words, with what to do about it. Pure. */
export const toolText = (l: ToolLack): string => !theirs(l) ? DOWN
  : l.tool === "search" ? `This work searches the web with ${l.service}, and it cannot be used. ${REASON[l.reason]}: ${l.says.replace(/\.$/, "")}.\n${searchFix(l)}\nSay yes once it is fixed, or go back to ${SERVICES[DEFAULT_SERVICE]!.name}, on Naive's own account, with --set service=${DEFAULT_SERVICE}.`
  : `This work asks an AI model, and it cannot be used. ${REASON[l.reason]}: ${l.says.replace(/\.$/, "")}.\n${FIX[l.reason]}\nSay yes once it is fixed, and the work goes on.`;
