// A made-up product with seven kinds of node, shaped like what a founder does and holding no code of any product. The
// scenarios run the kernel through it, so what fails here is the kernel's and never a product's.
//
//   goal      set by a person: how much a launch may spend
//   plan      drafted by anyone, agreed by a person, may be withdrawn after, and may promise other plans
//   launch    needs its plan agreed and its goal kept. Approving one tells the world, and paying for one spends money
//   contact   somebody the business knows, read only by those it names. Two may turn out to be one person, so it may be joined
//   gate      worked out: locked while anything it requires is not done
//   client    a person the business keeps a note of, who may ask that it be erased
//   partner   another business a person named: what this one tells it, and what it told this one

import { Context, Effect } from "effect";
import { app, causeKey, does, ERASES_OTHERS, guard, none, producer, product, program, type DerivedKind, type EventSpec, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type Product } from "../index.ts";
import type { Outside } from "./host.ts";

export type Fields = Readonly<Record<string, unknown>>;
const parse = (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields });
const anyone = (why: string): EventSpec<Fields> => ({ class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why, parse });
const person = (why: string): EventSpec<Fields> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse });
const keep = (data: Fields, e: { readonly payload: Fields }): Fields => ({ ...data, ...e.payload });

/** What the business asks of the world and does not hold: its site, its mail and its bank. */
export class Site extends Context.Service<Site, Outside>()("studio/Site") {}
export class Mail extends Context.Service<Mail, Outside>()("studio/Mail") {}
export class Bank extends Context.Service<Bank, Outside>()("studio/Bank") {}
export const Announce = program("studio/Announce", Site, Mail), Pay = program("studio/Pay", Bank), Tell = program("studio/Tell");

const goal: NodeKind<"absent" | "set", Fields, { set: Fields; change: Fields }> = {
  id: "goal" as KindId, source: "events", visibility: none("public-to-box"), effects: none("no-outside-world"),
  states: { absent: { stage: "absent" }, set: { stage: "open" } },
  initial: { s: "absent", data: {} },
  events: { set: person("a person sets the goal"), change: person("a person changes the goal") },
  moves: [{ from: "absent", on: "set", to: "set" }, { from: "set", on: "change", to: "same" }],
  reduce: keep,
};

const plan: NodeKind<"absent" | "draft" | "agreed" | "withdrawn", Fields, { write: Fields; agree: Fields; withdraw: Fields }> = {
  id: "plan" as KindId, source: "events", visibility: none("public-to-box"), effects: none("no-outside-world"),
  states: { absent: { stage: "absent" }, draft: { stage: "proposed" }, agreed: { stage: "done" }, withdrawn: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: { write: anyone("anyone drafts a plan"), agree: person("only a person agrees a plan"), withdraw: person("only a person withdraws a plan") },
  moves: [{ from: "absent", on: "write", to: "draft" }, { from: "draft", on: "agree", to: "agreed" }, { from: ["draft", "agreed"], on: "withdraw", to: "withdrawn" }],
  reduce: keep,
  produces: producer(["promises"], ({ data }) => (Array.isArray(data["promises"]) ? data["promises"] as NodeId[] : []).map((on) => ({ kind: "promises", on, at: "promises[]" as never }))),
};

type LaunchEvents = { draft: Fields; approve: Fields; pay: Fields; seen: Fields; lapse: Fields };
const launch: NodeKind<"absent" | "draft" | "approved" | "live" | "lapsed", Fields, LaunchEvents> = {
  id: "launch" as KindId, source: "events", visibility: none("public-to-box"),
  states: {
    absent: { stage: "absent" }, approved: { stage: "open" }, live: { stage: "done", absorbing: true }, lapsed: { stage: "gone", absorbing: true },
    draft: { stage: "proposed", timers: [{ timer: "thirty-days", fires: "lapse", due: (at) => new Date(Date.parse(at) + 30 * 86_400_000).toISOString() as Instant }] },
  },
  initial: { s: "absent", data: {} },
  events: {
    draft: anyone("anyone drafts a launch"),
    approve: { ...person("only a person approves a launch"), overridable: true },
    pay: anyone("anyone asks for a launch to be paid for"),
    seen: { class: "observation", by: { who: "system", id: "sync" }, agent: "refuse", refuse_rule: "wrong-party", why: "the outside world shows the launch", parse },
    lapse: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "nobody approved it in thirty days", parse },
  },
  moves: [
    { from: "absent", on: "draft", to: "draft" }, { from: "draft", on: "approve", to: "approved", when: ["plan-agreed", "within-goal"] },
    { from: "approved", on: "pay", to: "same" }, { from: "approved", on: "seen", to: "live" }, { from: "draft", on: "lapse", to: "lapsed" },
  ],
  guards: {
    "plan-agreed": guard({ edges: ["requires"] }, (c) => { const open = c.depends("requires").filter((d) => d.stage !== "done"); return open.length ? `${open.map((d) => d.id).join(", ")} is not agreed` : null; }),
    "within-goal": guard({ edges: ["on"] }, (c) => { const over = c.depends("on").filter((d) => Number(c.state.data["cost"] ?? 0) > Number((d.own.data as Fields | null)?.["limit"] ?? 0)); return over.length ? `it costs more than ${over.map((d) => d.id).join(", ")} allows` : null; }),
  },
  reduce: keep,
  produces: producer(["requires", "on"], ({ data }) => [
    ...(typeof data["plan"] === "string" ? [{ kind: "requires" as const, on: data["plan"] as NodeId, at: "plan" as never }] : []),
    ...(typeof data["goal"] === "string" ? [{ kind: "on" as const, on: data["goal"] as NodeId, at: "goal" as never }] : []),
  ]),
  effects: [
    { on: "approve", program: Announce, bound: { seconds: 30 }, undo: "compensated", approval: "none" },
    { on: "pay", program: Pay, bound: { seconds: 30 }, undo: "irreversible", approval: "person" },
  ],
};

type ContactEvents = { meet: Fields; note: Fields; trust: Fields; bill: Fields; complain: Fields; answer: Fields; remind: Fields };
const contact: NodeKind<"absent" | "known" | "trusted" | "reminded", Fields, ContactEvents> = {
  id: "contact" as KindId, source: "events", joinable: true, about: { person: "name" as FieldPath },
  states: {
    absent: { stage: "absent" }, trusted: { stage: "done" }, reminded: { stage: "open" },
    known: { stage: "open", timers: [{ timer: "ten-days", fires: "remind", due: (at) => new Date(Date.parse(at) + 10 * 86_400_000).toISOString() as Instant }] },
  },
  initial: { s: "absent", data: {} },
  events: {
    meet: anyone("anyone writes down who they met"), note: anyone("anyone notes something about a contact"), trust: person("only a person says a contact is trusted"),
    bill: anyone("anyone asks for a contact to be billed"), complain: anyone("anyone writes down a complaint"), answer: person("only a person says a complaint is answered"),
    remind: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "nobody called them in ten days", parse },
  },
  moves: [
    { from: "absent", on: "meet", to: "known" }, { from: ["known", "reminded"], on: "trust", to: "trusted" }, { from: "known", on: "remind", to: "reminded" },
    { from: ["trusted", "reminded"], on: "note", to: "same" }, { from: ["trusted", "reminded"], on: "bill", to: "same" },
    { from: ["trusted", "reminded"], on: "complain", to: "same" }, { from: ["trusted", "reminded"], on: "answer", to: "same" },
  ],
  reduce: keep,
  raises: (e) => (e.kind === "complain" ? [{ kind: "anomaly", about: "a complaint", weight: "impaired" }] : []),
  clears: (e) => (e.kind === "answer" ? [causeKey("anomaly", "a complaint")] : []),
  produces: producer(["requires"], ({ data }) => (typeof data["needs"] === "string" ? [{ kind: "requires" as const, on: data["needs"] as NodeId, at: "needs" as never }] : [])),
  visibility: { node: { who: "party", field: "with[]" as never }, history: { who: "party", field: "with[]" as never } },
  effects: [
    { on: "remind", program: Announce, bound: { seconds: 30 }, undo: "compensated", approval: "none" },
    { on: "bill", program: Pay, bound: { seconds: 30 }, undo: "irreversible", approval: "person" },
  ],
};

const gate: DerivedKind<"locked" | "open", { readonly locks: readonly NodeId[] }, "requires"> = {
  id: "gate" as KindId, source: "edges", visibility: none("public-to-box"), states: { locked: { stage: "open" }, open: { stage: "done" } }, reads: ["requires"], after: [],
  derive: (depends) => { const locks = depends("requires").filter((d) => d.stage !== "done").map((d) => d.id); return { s: locks.length ? "locked" : "open", data: { locks } }; },
};

const client: NodeKind<"absent" | "noted", Fields, { note: Fields }> = {
  id: "client" as KindId, source: "events", visibility: none("public-to-box"), effects: none("no-outside-world"), about: { person: "name" as FieldPath },
  states: { absent: { stage: "absent" }, noted: { stage: "open" } },
  initial: { s: "absent", data: {} },
  events: { note: person("a person notes something of a client") },
  moves: [{ from: "absent", on: "note", to: "noted" }, { from: "noted", on: "note", to: "same" }],
  reduce: keep,
};

/** `partner/<name>`, one in each business: ada's `tell` on hers is a `hear` on ben's, which no other business may send. */
const partner: NodeKind<"absent" | "known", Fields, { know: Fields; tell: Fields; hear: Fields }> = {
  id: "partner" as KindId, source: "events", visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, known: { stage: "open" } },
  initial: { s: "absent", data: {} },
  events: {
    know: person("a person names another business"), tell: person("a person tells another business something"),
    hear: { class: "observation", by: { who: "party", field: "business" as FieldPath }, agent: "refuse", refuse_rule: "wrong-party", why: "only {business} says what it told us", parse },
  },
  moves: [{ from: "absent", on: "know", to: "known" }, { from: "known", on: "tell", to: "same" }, { from: "known", on: "hear", to: "same" }],
  reduce: (data, e) => (e.kind === "hear" ? { ...data, heard: [...(data["heard"] as readonly unknown[] ?? []), e.payload["text"]] } : { ...data, ...e.payload }),
  effects: [{ on: "tell", program: Tell, bound: { seconds: 30 }, undo: "irreversible", approval: "person",
    message: ({ data }, line) => ({ to: String(data["business"]), events: [{ node: `partner/${line.source}`, event: "hear", set: { text: data["text"] } }] }) }],
};

/** ada looks after what the business keeps of its clients, so she may erase one who asks. */
const of = (kinds: Parameters<typeof product>[1]): Product => product("studio", kinds, { holds: (right, actor) => right === ERASES_OTHERS && actor.id === "ada" });
export const STUDIO = of([goal, plan, launch, contact, gate, client, partner]);
/** The next release: a person may put an agreed plan back to a draft. Every line written before stays legal under it. */
const nextPlan = { ...plan, events: { ...plan.events, reopen: person("only a person reopens a plan") }, moves: [...plan.moves, { from: "agreed", on: "reopen", to: "draft" }], earlier: { kind: plan, carry: (was: unknown) => was } };
export const STUDIO_NEXT = of([goal, nextPlan, launch, contact, gate, client, partner]);

/** The studio as an application is handed over. The scenarios' own host gives its programs other bodies, which can fail in every way a call can. */
export const studioApp = app({
  products: [STUDIO],
  programs: [
    does(Announce, Effect.fnUntraced(function* (_, step) {
      yield* step({ name: "post", run: Site.use((w) => Effect.sync(() => { w.posts++; })), happened: Site.use((w) => Effect.sync(() => w.posts > 0)), undo: Site.use((w) => Effect.sync(() => { w.posts--; })) });
      yield* step({ name: "email", run: Mail.use((w) => Effect.sync(() => { w.calls.push("email"); })), happened: Mail.use((w) => Effect.sync(() => w.calls.includes("email"))), undo: "stays" });
    })),
    does(Pay, (_, step) => step({ name: "charge", run: Bank.use((w) => Effect.sync(() => { w.spent++; })), happened: Bank.use((w) => Effect.sync(() => w.spent > 0)), undo: "stays" })),
  ],
  pages: [{ name: "plans", reader: null, show: ({ nodes }) => Object.fromEntries(nodes("plan").map(({ id, s, causes }) => [`${id}.md`, `${s}${causes.length ? `, ${causes.map((c) => c.kind).join(", ")}` : ""}\n`])) }],
});
