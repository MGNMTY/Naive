// Polity, as an application of the kernel: people who are equals, a contract among several of them, and the duty each
// one owes under it. SPCT names the parts: entry is consented per party, an operation is assigned to one party, exit
// is a party's own act, and authority is only what the contract gives. No founder decides for anybody.
import { Context, type Effect, Schema } from "effect";
import { causeKey, edgeWord, edgeWordsOf, guard, nodeId, none, parseNodeId, producer, program, type AnyKind, type Audience, type FieldPath, type GuardCtx, type Instant, type KindId, type NodeKind, type Parsed, type Product } from "../../../src/index.ts";

/** An event that says nothing beside its name. */
const nothing = () => ({ ok: true, value: {} }) as const;
const reads = <S extends Schema.Decoder<unknown>>(schema: S, why: string) => (raw: unknown): Parsed<S["Type"]> => (Schema.is(schema)(raw) ? { ok: true, value: raw } : { ok: false, why });
const day = 86_400_000;
const path = (p: string) => p as FieldPath;
const after = (at: string, days: number) => new Date(Date.parse(at) + days * day).toISOString() as Instant;
const own = <D,>(n: { readonly own: { readonly data: unknown } }) => n.own.data as D;

export const MEMBER = "member" as KindId, CONTRACT = "contract" as KindId, DUTY = "duty" as KindId;

// ---------------------------------------------------------------- a member

interface Member { readonly person?: string }
export const member: NodeKind<"absent" | "here" | "left", Member, { join: object; leave: object }> = {
  id: MEMBER, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, here: { stage: "open" }, left: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: {
    join: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", sets: ["person"], why: "a person joins in their own name", parse: nothing },
    leave: { class: "act", by: { who: "party", field: path("person") }, agent: "refuse", refuse_rule: "wrong-party", why: "only {person} takes {person} out", parse: nothing },
  },
  moves: [{ from: "absent", on: "join", to: "here", when: ["own-name"] }, { from: "here", on: "leave", to: "left" }],
  guards: { "own-name": guard({}, (c) => (c.node === nodeId(MEMBER, c.actor.id) ? null : `${c.actor.id} joins under their own name`)) },
  reduce: (data, e, _, { by }) => (e.kind === "join" ? { person: by.id } : data),
};

// ---------------------------------------------------------------- a contract

const Day = Schema.String.check(Schema.isPattern(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/));
/** One operation one party owes, as the wording says it. */
const Owed = Schema.Struct({ duty: Schema.NonEmptyString, by: Schema.String, does: Schema.NonEmptyString, due: Day });
export type Owed = typeof Owed.Type;
const Wording = Schema.Struct({
  parties: Schema.Array(Schema.String), owes: Schema.Array(Owed),
  /** How many days late a duty may still be done. After them any other party may end the contract. */
  repair_days: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  open_until: Day,
});
export type Wording = typeof Wording.Type;
/** What only an offer or a new wording writes. */
const WORDING = Object.keys(Wording.fields);
const wording = reads(Wording, "a contract names its parties, what each owes by when, its days for repair and how long the offer is open");
interface Contract extends Partial<Wording> { readonly consents?: readonly string[] }
type C<E extends string = never, K extends string = never> = GuardCtx<string, Contract, E, K>;
/** A duty's id is made from its contract's, so no contract is kept by what was done under another. */
export const dutyOf = (contractId: string, name: string) => nodeId(DUTY, `${parseNodeId(contractId)?.key}/${name}`);
/** The duties and the members the wording names, and no other node somebody related to the contract. */
const duties = (c: C<"polity:owes">) => c.depends("polity:owes").flatMap((d) => (c.state.data.owes ?? []).filter((o) => d.id === dutyOf(c.node, o.duty)).map((o) => ({ ...o, s: d.own.s, stage: d.stage })));
const away = (c: C<never, "member">) => (c.state.data.parties ?? []).filter((p) => !c.nodes("member").some((m) => m.id === nodeId(MEMBER, p) && m.own.s === "here"));

/** A contract is its parties' own business. Anyone may see who is a member. */
const PARTIES: Audience = { who: "party", field: path("parties[]") };
export const contract: NodeKind<"absent" | "offered" | "in_force" | "kept" | "ended" | "fell", Contract, { propose: Wording; amend: Wording; consent: object; refuse: object; close: object; end: object; lapse: object }> = {
  id: CONTRACT, source: "events", effects: none("no-outside-world"), keepers: path("parties[]"), visibility: { node: PARTIES, history: PARTIES },
  states: {
    absent: { stage: "absent" },
    offered: { stage: "proposed", timers: [{ timer: "offer", fires: "lapse", due: (_, d) => d.open_until as Instant }] },
    in_force: { stage: "open" },
    kept: { stage: "done", absorbing: true }, ended: { stage: "gone", absorbing: true }, fell: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, sets: WORDING, why: "a person proposes a contract", parse: wording },
    // A kind with an amend of its own takes no other content change, so this is the one way the wording changes.
    amend: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, sets: WORDING, why: "only a party changes an offer, and then nobody has consented", parse: wording },
    consent: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, sets: ["consents"], why: "each party consents in their own name", parse: nothing },
    refuse: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, why: "a party turns the offer down", parse: nothing },
    close: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, why: "a party closes a contract that was kept", parse: nothing },
    end: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, why: "a party ends it by the rule they agreed", parse: nothing },
    lapse: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "an offer not taken up in time falls", parse: nothing },
  },
  moves: [
    { from: "absent", on: "propose", to: "offered", when: ["among-members"] },
    // It enters `offered` again, so the offer is open as long as the new wording says.
    { from: "offered", on: "amend", to: "offered", when: ["among-members"] },
    { from: "offered", on: "consent", to: "in_force", when: ["once", "all-here", "last"] },
    { from: "offered", on: "consent", to: "same", when: ["once", "all-here"] },
    { from: "offered", on: "refuse", to: "fell" }, { from: "offered", on: "lapse", to: "fell" },
    { from: "in_force", on: "close", to: "kept", when: ["all-done"] },
    { from: "in_force", on: "end", to: "ended", when: ["broken-by-another"] }, { from: "in_force", on: "end", to: "ended", when: ["another-left"] },
  ],
  guards: {
    "among-members": guard({ kinds: ["member"] }, (c) => {
      const w = c.payload as Wording, here = c.nodes("member").filter((m) => m.own.s === "here").map((m) => own<Member>(m).person);
      if (new Set(w.owes.map((o) => o.duty)).size < w.owes.length) return "each duty has a name of its own";
      if (new Set(w.parties).size < 2 || !w.parties.includes(c.actor.id)) return "a contract is among two parties or more, and whoever proposes it is one";
      const stranger = [...w.parties, ...w.owes.map((o) => o.by)].find((p) => !here.includes(p) || !w.parties.includes(p));
      return stranger === undefined ? null : `${stranger} is not a member and a party`;
    }),
    once: guard({}, (c) => (c.state.data.consents?.includes(c.actor.id) ? `${c.actor.id} has consented already` : null)),
    last: guard({}, (c) => {
      const missing = c.state.data.parties!.filter((p) => p !== c.actor.id && !c.state.data.consents?.includes(p));
      return missing.length ? `${missing.join(" and ")} have not consented` : null;
    }),
    "all-here": guard({ kinds: ["member"] }, (c) => (away(c).length ? `${away(c).join(" and ")} left` : null)),
    "another-left": guard({ kinds: ["member"] }, (c) => (away(c).some((p) => p !== c.actor.id) ? null : "no other party left")),
    "all-done": guard({ edges: ["polity:owes"] }, (c) => (duties(c).every((d) => d.stage === "done") ? null : "somebody has not done what they owe")),
    "broken-by-another": guard({ edges: ["polity:owes"] }, (c) => (duties(c).some((d) => d.s === "broken" && d.by !== c.actor.id) ? null : "no other party is past the days for repair")),
  },
  // Who consented is who the door proved signed, never a name the consent carries. A new wording has nobody's consent.
  reduce: (data, e, _, { by }) => (e.kind === "propose" || e.kind === "amend" ? { ...e.payload, consents: [] } : e.kind === "consent" ? { ...data, consents: [...data.consents!, by.id] } : data),
  produces: producer(["polity:owes", "polity:binds"], ({ id, s, data }) => (s === "absent" ? [] : [
    ...(data.owes ?? []).map((o) => ({ kind: "polity:owes" as const, on: dutyOf(id, o.duty), at: path("owes[].duty") })),
    ...(data.parties ?? []).map((p) => ({ kind: "polity:binds" as const, on: nodeId(MEMBER, p), at: path("parties[]") })),
  ])),
};

// ---------------------------------------------------------------- a duty

const Duty = Schema.Struct({ contract: Schema.String, by: Schema.String, does: Schema.String, due: Day, repair_days: Schema.Int });
type Duty = typeof Duty.Type;
/** The post, which the model asks and does not hold. */
export class Post extends Context.Service<Post, {
  readonly send: (about: string) => Effect.Effect<void>;
  readonly sent: (about: string) => Effect.Effect<boolean>;
  readonly recall: (about: string) => Effect.Effect<void>;
}>()("polity/Post") {}
/** Tells the other parties that a date was missed. */
export const Tell = program("polity/Tell", Post);
const OF_ITS_CONTRACT: Audience = { who: "readers", of: [path("contract")] };
/** `owed` holds two states, and one row on `owed` lets its party do it in either. Done late, it is `repaired`. */
export const duty: NodeKind<"absent" | "owed" | "running" | "late" | "done" | "repaired" | "broken", Partial<Duty>, { begin: Duty; perform: object; miss: object; fail: object }> = {
  id: DUTY, source: "events", keepers: path("by"), visibility: { node: OF_ITS_CONTRACT, history: OF_ITS_CONTRACT },
  states: {
    absent: { stage: "absent" },
    owed: { stage: "open", type: "compound", initial: "running" },
    running: { stage: "open", parent: "owed", timers: [{ timer: "due", fires: "miss", due: (_, d) => d.due as Instant }] },
    late: { stage: "open", parent: "owed", timers: [{ timer: "repair", fires: "fail", due: (at, d) => after(at, d.repair_days ?? 0) }] },
    done: { stage: "done", absorbing: true }, repaired: { stage: "done", absorbing: true }, broken: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    begin: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, sets: Object.keys(Duty.fields), why: "a party starts the duties once the contract is in force", parse: reads(Duty, "a duty says its contract, who owes what by when, and the days for repair") },
    perform: { class: "act", by: { who: "party", field: path("by") }, agent: "hold", refuse_rule: null, why: "only {by}, who owes it, does it", parse: nothing },
    miss: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "the date came and it was not done", parse: nothing },
    fail: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "the days for repair are over", parse: nothing },
  },
  moves: [
    { from: "absent", on: "begin", to: "owed", when: ["as-agreed"] },
    { from: "late", on: "perform", to: "repaired" }, { from: "owed", on: "perform", to: "done" },
    { from: "running", on: "miss", to: "late" }, { from: "late", on: "fail", to: "broken" },
  ],
  guards: {
    "as-agreed": guard({ kinds: ["contract"] }, (c) => {
      const said = c.payload as Duty, of = c.nodes("contract").find((n) => n.id === said.contract), w = of && own<Contract>(of);
      if (of?.own.s !== "in_force") return "its contract is not in force";
      if (!w!.parties!.includes(c.actor.id)) return `${c.actor.id} is no party to it`;
      return w!.owes!.some((o) => dutyOf(of.id, o.duty) === c.node && o.by === said.by && o.does === said.does && o.due === said.due) && w!.repair_days === said.repair_days ? null : "the contract does not say this";
    }),
  },
  reduce: (data, e) => (e.kind === "begin" ? e.payload : data),
  raises: (e) => (e.kind === "miss" ? [{ kind: "overdue", about: "due", weight: "impaired" }] : e.kind === "fail" ? [{ kind: "overdue", about: "due", weight: "down" }] : []),
  clears: (e) => (e.kind === "perform" ? [causeKey("overdue", "due")] : []),
  effects: [{ on: "miss", program: Tell, bound: { seconds: 30 }, undo: "reversible", approval: "none" }],
};

declare module "../../../src/index.ts" {
  interface WordTypes { readonly polity: { readonly cause: never; readonly edge: "polity:owes" | "polity:binds"; readonly system: never } }
}
/** Harm in a duty reaches the contract, and so does a party who left. */
export const POLITY: Product = {
  product: "polity",
  words: edgeWordsOf({
    "polity:owes": edgeWord("the dependent, a contract, has the other node as a duty under it", [
      { when: { standing: "down" }, cause: "upstream", weight: "down" }, { when: { standing: "impaired" }, cause: "upstream", weight: "impaired" },
    ]),
    "polity:binds": edgeWord("the dependent, a contract, has the other node as a party", [{ when: { stage: ["absent", "gone"] }, cause: "orphaned", weight: "impaired" }]),
  }),
  kinds: [member, contract, duty] as unknown as readonly AnyKind[],
};
