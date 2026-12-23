// The noun as a node kind (the Nouns view section 6b, EE-382, EE-404): one node per noun, `noun/<slug>`, on the one
// machine every node kind runs (packages/kernel/src/machine/machine.ts). The table is the statechart TLC checked
// in docs/master/B17-nouns-definitions-and-metrics/models/noun/Noun.tla, whose rules are OnlyPersonAdmits, AdmittedPassedEngine, CodeUsesAdmitted,
// DesignUsesLive and ReplacementLive. Its build contract is docs/master/B17-nouns-definitions-and-metrics/kinds/noun.json.
//
//   transition(state, "admit", { admitted_by: "EE-501" }, person, at)   the machine's answer: moved, held or refused
//   nounState(file)                                                     a noun file's state, derived, never stored
//   textHash(text)                                                      the hash the term engine's verdict is keyed by
//   retireChange(catalog, "client", ["customer"], "EE-502")              the retiring change: uses moved, re-pointed
//   catalogFindings(catalog)                                            the five rules over the whole catalog
//   splitOntology(ontology)                                             today's ontology.json as one file per noun
//
// Five states. Absent is no noun file. Proposed has text and no person's agreement; designs may cite it, code may not.
// Admitted has `admitted_by`, the id of a decided decision of the Decisions view. Retired has `retired_by` and points
// at admitted replacements. Rejected has `rejected_by`. Retired and rejected are absorbing. No status is stored: the
// state is read from the decision ids a noun file carries (`nounState`).
//
// Who sends each event. propose and amend come from anyone, and an agent's wording is held for a person. check is the
// term engine's verdict, code alone. admit, reject, reopen and retire are a person's decisions; an agent's attempt is
// held as a draft, never moved. Three guards, each a TLC bug path:
//
//   engine-passes         the last check passed on the noun's current text (noengine.cfg)
//   uncited               no code cites the noun and no retired noun points to it (reopencited.cfg)
//   replacement-admitted  every replacement is admitted, or there is none and a reason (norepoint.cfg)
//
// Built by build spec noun-kind (docs/master/builds/noun-kind.json). The table (states, events, who sends each, moves
// and the guards' names) is the contract's. Writing the noun files, the catalog check reading them and the door
// calling `transition` are a later build (not built).

import { createHash } from "node:crypto";
import { describe, nodeId, producer } from "../../../../kernel/src/machine/machine.ts";
import type { Actor, EventSpec, FieldPath, Instant, KindId, NodeKind, NodeState, Outcome, Parsed, RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { decision } from "./decision.ts";

const KIND = "noun" as KindId;

export const STATES = ["absent", "proposed", "admitted", "retired", "rejected"] as const;
export type NounState = typeof STATES[number];
export const EVENTS = ["propose", "amend", "check", "admit", "reject", "reopen", "retire"] as const;
export type NounEvent = typeof EVENTS[number];

/** The words of a noun: what the term engine checks and the text hash covers. Decision ids are not text. */
export interface NounText {
  readonly noun: string;
  readonly meaning: string;
  /** The broader noun (genus); one path up must reach exactly one top category. */
  readonly broader: string;
  /** The standard the noun is taken from, or "ours" for a coined one. */
  readonly standard: string;
}

/** One noun file, packages/naive/src/terms/nouns/<slug>.json. Its state is derived from the three decision ids. */
export interface NounFile extends NounText {
  readonly admitted_by?: string;
  readonly rejected_by?: string;
  readonly retired_by?: string;
  /** The admitted nouns a retired noun points at. Empty with `retired_why` when nothing replaces it. */
  readonly replaced_by?: readonly string[];
  readonly retired_why?: string;
}

/** The term engine's answer for one text: keyed by its hash, so an amend makes it stale. */
export interface Verdict { readonly hash: string; readonly pass: boolean; readonly failed: readonly string[] }

/** What the node keeps besides its state. */
export interface NounData {
  readonly text: NounText | null;
  /** textHash of `text`. Null when there is no text. */
  readonly text_hash: string | null;
  /** The last verdict the term engine gave, whatever text it was for. */
  readonly verdict: Verdict | null;
  readonly admitted_by: string | null;
  readonly rejected_by: string | null;
  readonly retired_by: string | null;
  readonly replaced_by: readonly string[];
}

/** admit: the decided decision that admits it. */
export interface AdmitPayload { readonly admitted_by: string }
/** reject: the decided decision that rejects it, and why. */
export interface RejectPayload { readonly rejected_by: string; readonly why: string }
/** reopen: what the caller found citing the noun at the moment of the act, which the uncited guard reads. */
export interface ReopenPayload { readonly cited_in_code: readonly string[]; readonly pointed_by: readonly string[] }
/** One replacement and its state when the retire is asked. */
export interface Replacement { readonly noun: string; readonly state: NounState }
/** retire: the decided decision, the replacements with their states, and a reason when there is none. */
export interface RetirePayload { readonly retired_by: string; readonly replaced_by: readonly Replacement[]; readonly why: string | null }
export type NounEvents = {
  propose: NounText;
  amend: NounText;
  check: Verdict;
  admit: AdmitPayload;
  reject: RejectPayload;
  reopen: ReopenPayload;
  retire: RetirePayload;
};

export const EMPTY: NounData = { text: null, text_hash: null, verdict: null, admitted_by: null, rejected_by: null, retired_by: null, replaced_by: [] };

const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const anyone = <P,>(why: string): EventSpec<P> => ({ class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why, parse: asIs<P>() });
const person = <P,>(why: string): EventSpec<P> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: asIs<P>() });

/** The hash of a noun's words: sha256 hex over noun, meaning, broader and standard, in that order. Pure. */
export function textHash(text: NounText): string {
  return createHash("sha256").update(JSON.stringify([text.noun, text.meaning, text.broader, text.standard])).digest("hex");
}

/** A noun file's state: no file is absent; rejected_by, then retired_by, then admitted_by; else proposed. Pure. */
export function nounState(file: NounFile | null): NounState {
  if (file === null) return "absent";
  if (file.rejected_by !== undefined) return "rejected";
  if (file.retired_by !== undefined) return "retired";
  if (file.admitted_by !== undefined) return "admitted";
  return "proposed";
}

export const noun: NodeKind<NounState, NounData, NounEvents> = {
  id: KIND,
  source: "events",
  states: {
    absent: { stage: "absent" },
    proposed: { stage: "proposed" },
    admitted: { stage: "open" },
    retired: { stage: "gone", absorbing: true },
    rejected: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: EMPTY },
  events: {
    propose: anyone("anyone proposes a noun; an agent's wording waits in its pull request for the verifier and a person"),
    amend: anyone("anyone rewords a proposed noun; the term engine's verdict goes stale and runs again"),
    check: { class: "observation", by: { who: "system", id: "naive:evaluator" }, agent: "refuse", refuse_rule: "wrong-party", why: "the term engine and the catalog checks run on the noun's current text; code decides whether they pass", parse: asIs() },
    admit: person("a decided decision of the Decisions view admits it; only a person decides"),
    reject: person("a decided decision rejects it; designs that cite it drop it in the same change"),
    reopen: person("reopening the admission decision returns it to proposed, refused while code cites it or a retired noun points to it"),
    retire: person("a decided decision retires it for admitted replacements; every use moves and every noun retired onto it is re-pointed in the same change"),
  },
  moves: [
    { from: "absent", on: "propose", to: "proposed" },
    { from: "proposed", on: "amend", to: "same" },
    { from: "proposed", on: "check", to: "same" },
    { from: "proposed", on: "admit", to: "admitted", when: ["engine-passes"] },
    { from: "proposed", on: "reject", to: "rejected" },
    { from: "admitted", on: "reopen", to: "proposed", when: ["uncited"] },
    { from: "admitted", on: "retire", to: "retired", when: ["replacement-admitted"] },
  ],
  // Each guard answers null when it holds, else the reason it refuses.
  guards: {
    "engine-passes": ({ state }) => {
      const { verdict, text_hash } = state.data;
      if (verdict === null) return "the term engine has not checked this noun's text";
      if (verdict.hash !== text_hash) return "the term engine's verdict is for an earlier text of this noun: it runs again on the current text";
      if (!verdict.pass) return `the term engine refuses this noun's text: ${verdict.failed.join("; ") || "a check failed"}`;
      return null;
    },
    uncited: ({ payload }) => {
      const p = payload as Partial<ReopenPayload> | null;
      const cited = p?.cited_in_code ?? [];
      const pointed = p?.pointed_by ?? [];
      if (cited.length) return `the noun is cited in code (${cited.join(", ")}): move those uses first`;
      if (pointed.length) return `a retired noun points to it (${pointed.join(", ")}): re-point it first`;
      return null;
    },
    "replacement-admitted": ({ payload }) => {
      const p = payload as Partial<RetirePayload> | null;
      const onto = p?.replaced_by ?? [];
      const notAdmitted = onto.filter((r) => r.state !== "admitted");
      if (notAdmitted.length) return `a replacement must be an admitted noun: ${notAdmitted.map((r) => `${r.noun} is ${r.state}`).join(", ")}`;
      if (!onto.length && !p?.why) return "a noun retired with no replacement needs a reason";
      return null;
    },
  },
  // What each admitted event keeps.
  /** A noun rests on the decisions that admitted, rejected and retired it, and each noun that replaced it takes its place. */
  produces: producer(["naive:cites", "supersedes"], ({ data }) => [
    ...(["admitted_by", "rejected_by", "retired_by"] as const).flatMap((at) => {
      const by = data[at];
      return by ? [{ kind: "naive:cites" as const, on: nodeId(decision.id, by), at: at as FieldPath }] : [];
    }),
    ...data.replaced_by.map((other) => ({ kind: "supersedes" as const, dependent: nodeId(KIND, other), at: "replaced_by" as FieldPath })),
  ]),
  reduce: (data, event): NounData => {
    switch (event.kind) {
      case "propose":
      case "amend": return { ...data, text: event.payload, text_hash: textHash(event.payload) };
      case "check": return { ...data, verdict: event.payload };
      case "admit": return { ...data, admitted_by: event.payload.admitted_by };
      case "reject": return { ...data, rejected_by: event.payload.rejected_by };
      case "reopen": return { ...data, admitted_by: null };
      case "retire": return { ...data, retired_by: event.payload.retired_by, replaced_by: event.payload.replaced_by.map((r) => r.noun) };
    }
  },
};

/** The machine's answer for one event on one noun: the registered kind's stepRaw, admitted at the door. */
export type Answer = Outcome<NounState, NounData>;
export function transition(state: NodeState<NounState, NounData>, event: NounEvent, payload: unknown, actor: Actor, at: Instant): Answer {
  // No edge is read by a guard, no override is offered and no event names a party, so the step needs only who and when.
  const answer = REGISTERED[0]!.stepRaw(state, event, payload, { actor, at, depends: () => [], override: null, party: () => false, admitted: false });
  return answer as Answer;
}

/** A decision as the catalog sees it: its status, and whether a person agreed it. */
export interface DecisionRef { readonly status: string; readonly by_person: boolean }
/** One structured citation: a kind contract's terms, a handoff type or the gate's function nouns (code), or a view (design). */
export interface Citation { readonly noun: string; readonly where: string }
/** The whole catalog at one commit, as the check reads it. */
export interface Catalog {
  readonly nouns: readonly NounFile[];
  readonly decisions: ReadonlyMap<string, DecisionRef>;
  /** The term engine's last verdict per noun. */
  readonly verdicts: ReadonlyMap<string, Verdict>;
  readonly code: readonly Citation[];
  readonly designs: readonly Citation[];
  /** Today's code citations of nouns that are not admitted, `noun@where`: a list that may only shrink. */
  readonly allow: ReadonlySet<string>;
}
export type Rule = "OnlyPersonAdmits" | "AdmittedPassedEngine" | "CodeUsesAdmitted" | "DesignUsesLive" | "ReplacementLive";
export interface Finding { readonly rule: Rule; readonly noun: string; readonly why: string }

/** Every break of the five rules, sorted by rule then noun. Empty when the catalog holds. Pure. */
export function catalogFindings(catalog: Catalog): Finding[] {
  const files = new Map(catalog.nouns.map((n) => [n.noun, n]));
  const stateOf = (name: string): NounState => nounState(files.get(name) ?? null);
  const found: Finding[] = [];
  for (const n of catalog.nouns) {
    const state = nounState(n);
    if (state === "admitted") {
      const d = catalog.decisions.get(n.admitted_by ?? "");
      if (!d) found.push({ rule: "OnlyPersonAdmits", noun: n.noun, why: `admitted_by ${n.admitted_by} names no decision` });
      else if (d.status !== "decided") found.push({ rule: "OnlyPersonAdmits", noun: n.noun, why: `decision ${n.admitted_by} is ${d.status}, not decided` });
      else if (!d.by_person) found.push({ rule: "OnlyPersonAdmits", noun: n.noun, why: `decision ${n.admitted_by} was not agreed by a person` });
      const v = catalog.verdicts.get(n.noun);
      if (!v) found.push({ rule: "AdmittedPassedEngine", noun: n.noun, why: "the term engine has given no verdict on it" });
      else if (v.hash !== textHash(n)) found.push({ rule: "AdmittedPassedEngine", noun: n.noun, why: "the term engine's verdict is for another text than the file holds" });
      else if (!v.pass) found.push({ rule: "AdmittedPassedEngine", noun: n.noun, why: `the term engine refuses it: ${v.failed.join("; ")}` });
    }
    if (state === "retired") {
      for (const r of n.replaced_by ?? []) {
        const rs = stateOf(r);
        if (rs !== "admitted") found.push({ rule: "ReplacementLive", noun: n.noun, why: rs === "absent" ? `its replacement ${r} has no noun file` : `its replacement ${r} is ${rs}, not admitted` });
      }
    }
  }
  for (const c of catalog.code) {
    const s = stateOf(c.noun);
    if (s !== "admitted" && !catalog.allow.has(`${c.noun}@${c.where}`)) found.push({ rule: "CodeUsesAdmitted", noun: c.noun, why: `${c.where} cites it and it is ${s}, not admitted` });
  }
  for (const c of catalog.designs) {
    const s = stateOf(c.noun);
    if (s !== "admitted" && s !== "proposed") found.push({ rule: "DesignUsesLive", noun: c.noun, why: `${c.where} cites it and it is ${s}` });
  }
  const order = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
  return found.sort((a, b) => order(a.rule, b.rule) || order(a.noun, b.noun));
}

/**
 * The retiring change, pure: the noun gets `retired_by` and `replaced_by`, every code and design citation of it moves
 * to the first replacement, and every noun already retired onto it is re-pointed to the replacements.
 */
export function retireChange(catalog: Catalog, retiring: string, replaced_by: readonly string[], decision: string): Catalog {
  const first = replaced_by[0];
  const move = (cites: readonly Citation[]): Citation[] => cites.flatMap((c) => (c.noun !== retiring ? [c] : first === undefined ? [] : [{ ...c, noun: first }]));
  const nouns = catalog.nouns.map((n): NounFile => {
    if (n.noun === retiring) return { ...n, retired_by: decision, replaced_by: [...replaced_by] };
    if (nounState(n) === "retired" && (n.replaced_by ?? []).includes(retiring)) {
      return { ...n, replaced_by: [...new Set((n.replaced_by ?? []).flatMap((r) => (r === retiring ? replaced_by : [r])))] };
    }
    return n;
  });
  return { ...catalog, nouns, code: move(catalog.code), designs: move(catalog.designs) };
}

/** One noun of today's ontology.json, as written there. */
export interface LegacyNoun extends NounText {
  readonly status: "new" | "kept" | "proposed" | "retired";
  readonly replaced_by?: string;
}
/** What splitting today's ontology gives: the files, and what each of the two person decisions must cover. */
export interface Split {
  /** One file per noun, sorted by noun, carrying no decision id: a person's decision is not migrated. */
  readonly files: readonly NounFile[];
  /** The new and kept nouns, for one admission decision. */
  readonly to_admit: readonly string[];
  /** The retired nouns with their replacements as lists, for one retirement decision. */
  readonly to_retire: readonly { readonly noun: string; readonly replaced_by: readonly string[] }[];
}
/** Splits today's ontology.json nouns: status dropped, replaced_by a list. Pure. */
export function splitOntology(nouns: readonly LegacyNoun[]): Split {
  const sorted = [...nouns].sort((a, b) => (a.noun < b.noun ? -1 : a.noun > b.noun ? 1 : 0));
  return {
    files: sorted.map((n): NounFile => ({ noun: n.noun, meaning: n.meaning, broader: n.broader, standard: n.standard })),
    to_admit: sorted.filter((n) => n.status === "new" || n.status === "kept").map((n) => n.noun),
    to_retire: sorted.filter((n) => n.status === "retired").map((n) => ({ noun: n.noun, replaced_by: n.replaced_by === undefined ? [] : [n.replaced_by] })),
  };
}

/** The kind described: its table, its sha and its raw step. */
export const REGISTERED: readonly RegisteredKind[] = [describe(noun)];
