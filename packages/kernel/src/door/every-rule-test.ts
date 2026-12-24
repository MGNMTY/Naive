// Each rule of the door that could be left out with every other test still passing (found by breaking the kernel's code
// one place at a time). One case for each, named for what a business would lose.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import type { Actor, DerivedKind, FieldPath, FieldRules, Instant, KindId, MachineTable, NodeId, NodeKind, Parsed } from "../machine/machine.ts";
import type { Envelope } from "../ports/timeline.ts";
import { worldFrom, type Change, type World } from "../reads/index.ts";
import { registryOf, type AnyKind, type Holds } from "../registry/kind-registry.ts";
import { program } from "../runs/program.ts";
import { changeOf } from "./content-change.ts";
import { fieldsOf } from "./field-rules.ts";
import { judge, notTheirs } from "./judge.ts";
import { limitRefusal, type Limits } from "./limits.ts";

const f = (path: string) => path as FieldPath;
const said = (rules: FieldRules, data: unknown, set: Change["set"], kind: Actor["kind"] = "person") => {
  const a = fieldsOf([rules], data, { set, removed: [] }, { kind });
  return a.then === "refuse" ? `${a.rule}: ${a.why}` : a.then;
};

test("a rule on every item of a list holds each item, as the same path does for who may act", () => {
  const data = { approvers: ["ada"], steps: [{ by: "ada" }, { by: "bo" }] };
  assert.equal(said({ frozen: [f("approvers[]")] }, data, { approvers: ["cy"] }), "frozen: approvers[] stays as it was");
  assert.equal(said({ frozen: [f("steps[].by")] }, data, { steps: [{ by: "ada" }, { by: "cy" }] }), "frozen: steps[].by stays as it was");
  assert.equal(said({ frozen: [f("steps[].by")] }, data, { steps: [{ by: "ada", note: "x" }, { by: "bo" }] }), "pass");
  assert.match(said({ never_widens: [f("steps[].by")] }, data, { steps: [{ by: "cy" }] }), /^never-widens/);
});

test("a field that never widens may hold one value, or nothing", () => {
  const rules = { never_widens: [f("reach")] };
  assert.equal(said(rules, { reach: "team" }, { reach: "everyone" }), "never-widens: reach never widens: everyone is not in what it was given");
  assert.equal(said(rules, { reach: "team" }, { reach: "team" }), "pass");
  assert.equal(said(rules, { reach: "team" }, { reach: null }), "pass");
  assert.equal(said(rules, { reach: [] }, { reach: [{ of: "bank" }] }), 'never-widens: reach never widens: {"of":"bank"} is not in what it was given');
});

test("a rule is asked of a node that says nothing yet, and of a path that ends early", () => {
  assert.equal(said({ frozen: [f("plan.id")] }, null, { plan: { id: "p1" } }), "frozen: plan.id stays as it was");
  assert.equal(said({ frozen: [f("plan.id")] }, { plan: null }, { note: "x" }), "pass");
});

test("an agent changes a field of a kind that keeps none for a person", () => assert.equal(said({ frozen: [f("role")] }, { role: "sales" }, { note: "x" }, "agent"), "pass"));

test("the door's limits at their edges: the last byte, the window's first instant, a clock that went back, and lines out of order", () => {
  const limits: Limits = { perSigner: { lines: 2, windowSeconds: 10 }, envelopeBytes: 100 };
  const at = (s: number) => new Date(Date.UTC(2026, 11, 22, 8, 0, s)).toISOString() as Instant;
  const ask = (lines: readonly number[], bytes = 10) => { const r = limitRefusal(limits, lines.map((s) => ({ signer: "ci", at: at(s) })), { signer: "ci", at: at(20), bytes }); return r?._tag === "RateLimited" ? r.retryAfter : r?._tag ?? null; };
  assert.deepEqual([ask([], 100), ask([], 101)], [null, "TooLarge"]);
  // A line exactly one window old has left it, which is the instant `retryAfter` promises.
  assert.deepEqual([ask([10, 15]), ask([11, 15])], [null, at(21)]);
  assert.equal(ask([15, 25]), null);
  assert.equal(ask([15, 11]), at(21));
});

// ---------------------------------------------------------------- what the judge says of one envelope

type Data = Readonly<Record<string, unknown>>;
const row = { refuse_rule: null, why: "", parse: (raw: unknown): Parsed<Data> => ({ ok: true, value: raw as Data }) } as const;
/** A page somebody keeps. Anyone writes and stars it, a person files it, whoever it names signs it, and signing starts work, as a week without it does. */
const page: NodeKind<"absent" | "open" | "filed" | "signed", Data, { write: Data; star: Data; file: Data; sign: Data; late: Data; echo: Data; propose: Data }> = {
  id: "page" as KindId, source: "events", keepers: f("owner"),
  states: { absent: { stage: "absent" }, filed: { stage: "done" }, signed: { stage: "done", absorbing: true },
    open: { stage: "open", timers: [{ timer: "week", fires: "late", due: (at) => new Date(Date.parse(at) + 7 * 86_400_000).toISOString() as Instant }] } },
  initial: { s: "absent", data: {} },
  events: {
    write: { ...row, class: "act", by: { who: "anyone" }, agent: "hold" }, star: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", sets: ["stars"] },
    propose: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", sets: ["dependent"] },
    file: { ...row, class: "act", by: { who: "person" }, agent: "hold", right: "filing", why: "only a person files it" },
    sign: { ...row, class: "act", by: { who: "party", field: f("signer") }, agent: "hold", why: "{id}, {title} by {owner}, waits for its signer, not {nobody} or {count}" },
    late: { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" }, echo: { ...row, class: "reaction", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" },
  },
  moves: [{ from: "absent", on: "write", to: "open" }, { from: "open", on: "star", to: "same" }, { from: "open", on: "propose", to: "same" }, { from: "open", on: "late", to: "same" }, { from: "open", on: "echo", to: "same" },
    { from: "open", on: "file", to: "filed", when: ["needs-met"] }, { from: ["open", "filed"], on: "sign", to: "signed" }],
  guards: { "needs-met": (c) => (c.depends("requires").every((d) => d.stage === "done") ? null : "something it requires is not done") },
  reduce: (data, e) => ({ ...data, ...e.payload }),
  effects: [{ on: "sign", program: program("page/Tell"), bound: { seconds: 1 }, undo: "compensated", approval: "none" }, { on: "late", program: program("page/Nag"), bound: { seconds: 1 }, undo: "compensated", approval: "none" }],
};
const shelf: DerivedKind<"empty", Data, "requires"> = { id: "shelf" as KindId, source: "edges", states: { empty: { stage: "open" } }, reads: ["requires"], after: [], derive: () => ({ s: "empty", data: {} }) };
const word = (w: string) => ({ group: "cause" as const, word: w, means: "a cause", life: { s: "active" as const } });
const modelOf = (holds?: Holds) => Effect.runSync(registryOf([{ product: "desk", words: [word("desk:torn")], kinds: [page, shelf] as unknown as AnyKind[], ...(holds ? { holds } : {}) }]));
const model = modelOf(), now = "2026-12-23T00:00:00.000Z" as Instant;
const node = (s: string, data: Data) => ({ s, data, causes: [] });
const worldOf = (own: Record<string, ReturnType<typeof node>>, m = model): World => worldFrom(new Map(Object.entries(own)) as never, m, now);
/** ada keeps page/a, and mal page/b. */
const two = { "page/a": node("open", { owner: "ada", title: "A", stars: 1 }), "page/b": node("open", { owner: "mal", title: "B" }) };
interface Ev { readonly on: string; readonly event: string; readonly kind?: string; readonly set?: Data; readonly removed?: readonly string[]; readonly override?: { guard: string; reason: string } }
const sent = (by: string, as: Envelope["entryclass"], events: readonly Ev[]) => ({
  envelope: { actor: by, entryclass: as, events: events.map((e) => ({ node: e.on, kind: e.kind ?? e.on.split("/")[0]!, event: e.event, seen: 1, override: e.override ?? null })) } as unknown as Envelope,
  changes: events.map((e): Change => ({ set: e.set ?? {}, removed: e.removed ?? [] })),
});
const verdict = (by: string, as: Envelope["entryclass"], events: readonly Ev[], world: World = worldOf(two), m = model) => { const { envelope, changes } = sent(by, as, events); return judge(envelope, changes, world, m); };
const says = (...of: Parameters<typeof verdict>): string => { const v = verdict(...of); return v._tag === "Refuse" ? `${v.refusal.rule}: ${v.refusal.why}` : v.outcome._tag; };
const relation = (on: string, dependent: unknown, target = "page/b"): Ev => ({ on, event: "propose", set: { edge: "requires", dependent, on: target, valid: null } });
const related = (dependent: string, s = "proposed") => node(s, { related: { edge: "requires", dependent, on: "page/z", valid: null }, observed: false });

test("a node of a product that is off is told apart from a kind nobody has", () => {
  for (const [on, rule] of [["shop:thing/1", "extension-off"], ["s:thing/1", "extension-off"], ["desk:thing/1", "unknown-kind"], ["thing/1", "unknown-kind"], [":thing/1", "unknown-kind"]] as const) assert.match(says("ada", "act", [{ on, event: "write" }]), new RegExp(`^${rule}`), on);
  const words = Effect.runSync(registryOf([{ product: "desk", words: [word("desk:torn")], kinds: [] }]));
  const kinds = Effect.runSync(registryOf([{ product: "desk", words: [], kinds: [{ ...shelf, id: "desk:shelf" as KindId }] as unknown as AnyKind[] }]));
  for (const m of [words, kinds]) assert.match(says("ada", "act", [{ on: "desk:thing/1", event: "write" }], worldOf({}, m), m), /^unknown-kind/);
});

test("a name that is no node, a node that is worked out, and an event only replay raises are each refused", () => {
  assert.match(says("ada", "act", [{ on: "nonsense", event: "write", kind: "page" }]), /^unknown-kind/);
  assert.match(says("ada", "act", [{ on: "shelf/1", event: "fill" }]), /^no-event: a shelf is worked out from its edges/);
  for (const event of ["late", "echo"]) assert.match(says("ada", "act", [{ on: "page/a", event }]), new RegExp(`^authority: ${event} is raised by replay`));
});

test("a field an event sets is changed and taken away by that event alone, and may be said again as it is", () => {
  assert.match(says("ada", "act", [{ on: "page/a", event: "amend", removed: ["stars"] }]), /^frozen: page\/a: only star writes stars/);
  assert.match(says("ada", "act", [{ on: "page/a", event: "amend", set: { stars: 9 } }]), /^frozen/);
  assert.equal(says("ada", "act", [{ on: "page/a", event: "amend", set: { stars: 1, title: "A2" } }]), "moved");
});

test("a refusal says whether what a node says was agreed or is over", () => {
  assert.equal(says("ada", "act", [{ on: "page/a", event: "revise", set: { title: "x" } }], worldOf({ "page/a": node("signed", { owner: "ada" }) })), "no-row: a signed page is over, so what it says stands");
  const pact = Effect.runSync(registryOf([{ product: "desk", words: [], kinds: [{ ...page, states: { ...page.states, signed: { stage: "done" } } }] as unknown as AnyKind[] }]));
  assert.equal(says("ada", "act", [{ on: "page/a", event: "revise", set: { title: "x" } }], worldOf({ "page/a": node("signed", { owner: "ada" }) }, pact), pact), "frozen: what a signed page says was agreed by those it names, so only an event of its own changes it");
});

test("a refusal names the node, what the write sets and what the node says, and leaves a name it cannot fill", () => {
  const at = (on: string, set: Data) => says("mal", "act", [{ on, event: "sign", set }], worldOf({ [on]: node("open", { owner: "mal", title: "A", count: 3 }) }));
  assert.equal(at("page/a", {}), "authority: a, A by mal, waits for its signer, not {nobody} or {count}");
  assert.equal(at("page/a#2", { title: "B" }), "authority: 2, B by mal, waits for its signer, not {nobody} or {count}");
});

test("an agent's change to a page another keeps waits for its keeper, though anyone may change an open one", () => {
  assert.equal(says("scout", "draft", [{ on: "page/a", event: "amend", set: { title: "x" } }]), "held");
  assert.equal(says("ada", "act", [{ on: "page/a", event: "amend", set: { title: "x" } }]), "moved");
});

test("a relation waits on the node it is about, whatever else a write calls itself", () => {
  const world = worldOf({ ...two, "relation/r": related("page/a"), "relation/ghost": related("ghost/1") });
  assert.match(says("mal", "act", [{ on: "relation/r", event: "assert" }], world), /^authority: only whoever page\/a names/);
  assert.equal(says("ada", "act", [{ on: "relation/r", event: "assert" }], world), "moved");
  assert.equal(says("mal", "act", [{ on: "relation/ghost", event: "assert" }], world), "moved");
  // What an outside system saw is a report, and no keeper stands between it and the timeline.
  assert.equal(says("sync", "observation", [{ on: "relation/new", event: "observe", set: { edge: "requires", dependent: "page/a", on: "page/b", valid: null } }]), "moved");
  const read = { ...related("page/a", "active"), data: { ...related("page/a").data, observed: true } };
  assert.equal(says("sync", "observation", [{ on: "relation/r", event: "lose", set: { why: "gone there" } }], worldOf({ ...two, "relation/r": read })), "moved");
  // A page may have a field of its own called `related`.
  assert.equal(says("mal", "act", [{ on: "page/b", event: "star", set: { stars: 1 } }], worldOf({ ...two, "page/b": node("open", { owner: "mal", related: { dependent: "page/a" } }) })), "moved");
});

const waits = (by: string, drafted: readonly Ev[], world = worldOf(two)) => { const d = sent("scout", "draft", drafted); return notTheirs(d.envelope, d.changes, sent(by, "act", []).envelope, world, model)?.why ?? null; };
test("whose a draft is to answer: everyone it is about, and nobody else", () => {
  const toAda = "the draft waits for whoever page/a names at owner, and mal is not", world = worldOf({ ...two, "relation/r": related("page/a"), "relation/s": related("page/b") });
  assert.deepEqual([waits("mal", [relation("relation/n", "page/a")]), waits("ada", [relation("relation/n", "page/a")])], [toAda, null]);
  // An assert is about the node the relation names, not one the draft slips in beside it.
  assert.equal(waits("mal", [{ on: "relation/r", event: "assert", set: { dependent: "page/b" } }], world), toAda);
  assert.equal(waits("mal", [{ on: "relation/s", event: "assert" }], world), null);
  assert.equal(waits("mal", [relation("relation/n", 5)]), null);
  // A page may have a `propose` of its own, which puts no edge anywhere.
  assert.equal(waits("mal", [{ on: "page/b", event: "propose", set: { dependent: "page/a" } }]), null);
  // A star is anyone's. The change beside it is mal's, so the draft is too.
  assert.equal(waits("mal", [{ on: "page/a", event: "star", set: { stars: 2 } }, { on: "page/b", event: "amend", set: { title: "x" } }]), null);
  assert.equal(waits("mal", [{ on: "page/a", event: "star", set: { stars: 2, title: "x" } }]), toAda);
  assert.equal(waits("mal", [{ on: "page/a", event: "amend" }]), toAda);
  // Nobody keeps or signs a page the draft itself would start.
  for (const event of ["write", "sign"]) assert.equal(waits("mal", [{ on: "page/new", event, set: { title: "x" } }]), null);
  assert.match(waits("ada", [{ on: "page/a", event: "sign" }]) ?? "", /names at signer/);
});

test("a right covers a move an agent may not make alone, and nothing else", () => {
  const asked: string[] = [], holding = modelOf((right, _, nodes) => { asked.push(right); return nodes("no-such-kind").length === 0; });
  const outcome = (by: string, as: Envelope["entryclass"], event: string, own: Record<string, ReturnType<typeof node>> = two, set: Data = {}) => {
    const v = verdict(by, as, [{ on: "page/a", event, set }], worldOf(own, holding), holding);
    return v._tag === "Refuse" ? v.refusal.rule : v.outcome._tag === "held" ? "held" : v.outcome.events[0]!.right ?? "moved";
  };
  assert.equal(outcome("scout", "draft", "file"), "filing");
  assert.equal(outcome("scout", "draft", "star", two, { stars: 2 }), "moved");
  // A person decides for themself, and a signer's yes is nobody's to give away.
  assert.equal(outcome("ada", "act", "file"), "moved");
  assert.equal(outcome("scout", "draft", "sign"), "held");
  assert.deepEqual(asked, ["filing"]);
  // The move's own rules still hold under it.
  assert.equal(outcome("scout", "draft", "file", { ...two, "relation/r": related("page/a", "active") }), "guard");
});

test("a line names the work its event starts, and the work a deadline may start, and no other", () => {
  const starts = (event: string, own: Record<string, ReturnType<typeof node>>, set: Data = {}) => { const v = verdict("ada", "act", [{ on: "page/a", event, set }], worldOf(own)); assert.ok(v._tag === "Line" && v.outcome._tag === "moved"); return v.outcome.events[0]!.starts; };
  assert.deepEqual(starts("star", two, { stars: 2 }), { late: ["page/Nag"] });
  assert.deepEqual(starts("sign", { "page/a": node("open", { owner: "ada", signer: "ada" }) }), { sign: ["page/Tell"], late: ["page/Nag"] });
});

test("an agent's join of two nodes that may not be joined waits, and a person's is refused", () => {
  const world = worldOf({ ...two, "same/s": node("proposed", { same: { kept: "page/a", other: "page/b" }, why: "x", joined: null, parted: null, settled: [], starts: [] }) });
  const join: readonly Ev[] = [{ on: "same/s", event: "join", set: { saw: { kept: "x", other: "x" }, differs: [] } }];
  assert.deepEqual([says("scout", "draft", join, world), says("ada", "act", join, world) === "moved"], ["held", false]);
  assert.match(says("ada", "act", [{ ...join[0]!, on: "same/none" }], world), /^no-row/);
});

test("what one of two regions agreed to is kept while the other goes on", () => {
  const at = (s: string, nested: object) => ({ s, stage: "active", nested }) as unknown as MachineTable["states"][number];
  const table = { states: [at("review", { type: "parallel" }), at("cost", { type: "compound", parent: "review", initial: "counting" }), at("counting", { parent: "cost" }), at("law", { type: "compound", parent: "review", initial: "reading" }), at("reading", { parent: "law" }), at("cleared", { parent: "law" })],
    events: [{ kind: "clear", by: { who: "party", field: "x" } }], moves: [{ from: "reading", on: "clear", to: "cleared", when: [] }] } as unknown as Pick<MachineTable, "states" | "events" | "moves">;
  assert.deepEqual(changeOf(table, "review", ["review", "cost", "counting", "law", "cleared"], { kind: "person" }), { then: "refuse", rule: "frozen" });
});
