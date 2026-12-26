// Acceptance tests of the extension-install kind and the door's enabled gate (EE-353, A5 sections 6 and 7): the
// lifecycle available, enabled, upgrading, disabled, retired; that only a person enables, upgrades, disables or retires
// an extension; and the nogate bug path of docs/master/daedalus/models/extension (1 step) replayed against the door: an event
// of an extension's kind while the box has the extension off is refused, so its node stays where it was.
//
//   node packages/naive/src/engine/kinds/extension-install-test.ts

import { Effect } from "effect";
import type { Actor, EventSpec, Instant, KindId, NodeId, NodeKind, NodeState } from "../../../../statechart/src/machine.ts";
import { describe, nodeId } from "../../../../statechart/src/machine.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { admit, actorOf } from "../../platform/graph/admit.ts";
import { Extension } from "../../platform/extensions/extension.ts";
import { bundle } from "../../platform/extensions/bundled.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { checkExtensions } from "./extension-install-check.ts";
import type { InstallData, InstallEvent, InstallState } from "./extension-install.ts";
import { EVENTS, REGISTERED, STATES, enabledIn, extensionInstall, installAdmission, installNode } from "./extension-install.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const at = "2026-12-17T00:00:00Z" as Instant;
const described = REGISTERED[0]!;
const person = actorOf("person", "torian");
const agent = actorOf("agent", "builder");
const worker: Actor = { kind: "worker", id: "w1", role: "it-agent", token: null };
const release: Actor = { kind: "system", id: "release" };
const ACTORS = { person, agent, worker, release } as const;
type Who = keyof typeof ACTORS;
const PAYLOAD = { version: "1.0.0", to: "2.0.0", export: "exports/sample-2026-12-17.zip" };

const state = (s: InstallState): NodeState<InstallState, InstallData> => ({ s, data: { version: "1.0.0", exported: null }, causes: [] });
const step = (from: InstallState, event: InstallEvent, who: Who, payload: unknown = PAYLOAD) => {
  const out = described.stepRaw(state(from), event, payload, { actor: ACTORS[who], at, depends: () => [], override: null, party: () => false, admitted: false });
  return { to: out.to.s as InstallState, moved: out.moved, held: out.held, why: out.refused?.why ?? null };
};
const all = STATES.flatMap((s) => EVENTS.flatMap((e) => (Object.keys(ACTORS) as Who[]).map((a) => ({ s, e, a, r: step(s, e, a) }))));

// The lifecycle, as A5 section 6 draws it.
expect("the kind's table breaks none of the machine's rules", kindProblems(new Map([[described.id, described]])).length === 0, kindProblems(new Map([[described.id, described]])));
expect("an install starts available", extensionInstall.initial.s === "available");
expect("a person enables an available extension", step("available", "enable", "person").to === "enabled");
expect("a person picks a newer version, and the install is upgrading", step("enabled", "upgrade", "person").to === "upgrading");
expect("the release system marks the migration run, and the install is enabled again", step("upgrading", "migrated", "release").to === "enabled");
expect("a person disables an enabled extension and re-enables it", step("enabled", "disable", "person").to === "disabled" && step("disabled", "enable", "person").to === "enabled");
expect("a person retires a disabled extension after a final export", step("disabled", "retire", "person").to === "retired");
expect("retiring with no final export is refused", !step("disabled", "retire", "person", { export: "" }).moved && !step("disabled", "retire", "person", {}).moved);
expect("an enabled extension is not retired before it is disabled", !step("enabled", "retire", "person").moved);
expect("retired is absorbing", all.filter((x) => x.s === "retired").every((x) => !x.r.moved));
expect("the moves are exactly the lifecycle's",
  JSON.stringify(all.filter((x) => x.r.moved).map((x) => `${x.s} ${x.e} ${x.r.to}`).sort())
  === JSON.stringify([...new Set(["available enable enabled", "disabled enable enabled", "enabled upgrade upgrading", "upgrading migrated enabled", "enabled disable disabled", "disabled retire retired"])].sort()),
  all.filter((x) => x.r.moved).map((x) => `${x.s} ${x.e} ${x.r.to}`));

// Who may act.
expect("only a person enables, upgrades, disables or retires", all.filter((x) => x.e !== "migrated" && x.r.moved).every((x) => x.a === "person"));
expect("an agent and a worker are refused, not held, naming a person's act",
  (["agent", "worker"] as const).every((w) => { const r = step("available", "enable", w); return !r.moved && !r.held && /person/.test(r.why ?? ""); }));
expect("only the release system marks a migration run", all.filter((x) => x.e === "migrated" && x.r.moved).every((x) => x.a === "release") && !step("upgrading", "migrated", "person").moved);
expect("installAdmission passes a person's enable and refuses an agent's", installAdmission(state("available"), "enable", PAYLOAD, person).then === "pass" && installAdmission(state("available"), "enable", PAYLOAD, agent).then === "refuse");
expect("installNode names one install per extension", installNode("sample") === "extension-install/sample");

// The door's enabled gate, and the nogate bug path replayed: one event of the extension's kind while the box has it off.
type T = "none" | "a" | "b";
type None = Record<string, never>;
const anyone: EventSpec<None> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone", parse: (raw) => ({ ok: true, value: raw as None }) };
const ticket: NodeKind<T, null, { open: None; work: None }> = {
  id: "sample:ticket" as KindId, source: "events",
  states: { none: { stage: "absent" }, a: { stage: "proposed" }, b: { stage: "open" } },
  initial: { s: "none", data: null }, events: { open: anyone, work: anyone },
  moves: [{ from: "none", on: "open", to: "a" }, { from: "a", on: "work", to: "b" }],
};
const registry = new Map([[described.id, described], ["sample:ticket" as KindId, describe(ticket)]]);
const t1: NodeId = nodeId("sample:ticket" as KindId, "t1");
const ask = (s: T, event: string, enabled?: (x: string) => boolean) =>
  admit({ intents: [{ node: t1, kind: event, payload: {} }], states: new Map([[t1, { s, data: null, causes: [] }]]), actor: person, at, override: null, unverified_counts: true, ...(enabled ? { enabled } : {}) }, registry);

const off = ask("none", "open", enabledIn(new Map([["sample", "available"]])));
expect("nogate: the door refuses an event of the extension's kind while the box has it available but not enabled", off.then === "refuse" && off.rule === "extension-off", off);
expect("the door refuses it while disabled, so the node stays read-only where it stopped", ask("a", "work", enabledIn(new Map([["sample", "disabled"]]))).then === "refuse");
expect("the door refuses it while upgrading and once retired", ask("a", "work", enabledIn(new Map([["sample", "upgrading"]]))).then === "refuse" && ask("a", "work", enabledIn(new Map([["sample", "retired"]]))).then === "refuse");
expect("the door refuses it when the caller names no installs, so a forgotten read never admits", ask("none", "open").then === "refuse");
expect("design: re-enabled, the node resumes where it stopped", ask("a", "work", enabledIn(new Map([["sample", "enabled"]]))).then === "pass");
expect("an extension the box never installed counts as off", !enabledIn(new Map())("sample") && enabledIn(new Map([["sample", "enabled"]]))("sample"));
const core = admit({ intents: [{ node: installNode("sample"), kind: "enable", payload: PAYLOAD }], states: new Map([[installNode("sample"), state("available")]]), actor: person, at, override: null, unverified_counts: true }, registry);
expect("the gate reads only extension kinds: a core kind's event needs no install", core.then === "pass", core);

// The rule Safe, its NoMoveWhileOff half: a node of an extension's kind moves only while the install is enabled.
const installIs = (s: InstallState) => enabledIn(new Map([["sample", s]]));
expect("Safe: in each of the five install states a node moves exactly when the extension is enabled",
  JSON.stringify(STATES.map((s) => [s, ask("none", "open", installIs(s)).then, ask("a", "work", installIs(s)).then]))
  === JSON.stringify([["available", "refuse", "refuse"], ["enabled", "pass", "pass"], ["upgrading", "refuse", "refuse"], ["disabled", "refuse", "refuse"], ["retired", "refuse", "refuse"]]));
let install = state("available");
const life = ([["enable", "person"], ["upgrade", "person"], ["migrated", "release"], ["disable", "person"], ["enable", "person"], ["disable", "person"], ["retire", "person"]] as const).map(([act, who]) => {
  const admitted = installAdmission(install, act, { ...PAYLOAD, extension: "sample" }, ACTORS[who]).then;
  install = state(step(install.s, act, who).to);
  return `${act} ${admitted}, node ${ask("a", "work", installIs(install.s)).then}`;
});
expect("Safe: through one business's install, from enable to retire, the node moves after an enable or a migration and at no other point",
  JSON.stringify(life) === JSON.stringify(["enable pass, node pass", "upgrade pass, node refuse", "migrated pass, node pass", "disable pass, node refuse", "enable pass, node pass", "disable pass, node refuse", "retire pass, node refuse"]), life);
const twoMoves = (enabled: ReturnType<typeof enabledIn>) => admit({
  intents: [{ node: installNode("sample"), kind: "enable", payload: { ...PAYLOAD, extension: "sample" } }, { node: t1, kind: "open", payload: {} }],
  states: new Map<NodeId, NodeState<string, unknown>>([[installNode("sample"), state("available")], [t1, { s: "none", data: null, causes: [] }]]),
  actor: person, at, override: null, unverified_counts: true, enabled,
}, registry);
const oneWrite = twoMoves(installIs("available"));
expect("Safe: one write that enables the extension and moves its node is refused whole, because the extension was off when it was asked", oneWrite.then === "refuse" && oneWrite.rule === "extension-off", oneWrite);
expect("Safe: another extension being enabled does not move this one's nodes", ask("a", "work", enabledIn(new Map([["sample", "disabled"], ["other", "enabled"]]))).then === "refuse"
  && ask("a", "work", enabledIn(new Map([["sample", "enabled"], ["other", "disabled"]]))).then === "pass");

// The rule Safe over a bundle, as the build-time check reads it against what the core really holds.
const RENAMED = { none: { stage: "absent" }, a: { stage: "proposed" }, done: { stage: "done" } } as const;
const versionOf = (version: string, states: typeof ticket.states | typeof RENAMED, last: "b" | "done", migrations: readonly unknown[] = []) => Extension.make({
  id: "sample", version, platform: ">=0.6.0 <1.0.0", realizes: [], recordTypes: [], checks: [], programs: [], connectors: [], variationPoints: [], migrations,
  kinds: [{ ...ticket, states, moves: [{ from: "none", on: "open", to: "a" }, { from: "a", on: "work", to: last }] }],
});
const checked = (...migrations: readonly unknown[]) => Effect.runSync(checkExtensions().pipe(
  Effect.provide(bundle([versionOf("2.0.0", RENAMED, "done", migrations)], [versionOf("1.0.0", ticket.states, "b")])), Effect.provide(NodeFs)));
expect("Safe: the check over the bundle refuses a release that drops a node's state with no migration", checked().map((p) => p.rule).join() === "E4", checked());
expect("Safe: the check over the bundle passes the same release once it migrates the state", checked({ kind: "sample:ticket", from: "1.0.0", states: { b: "done" } }).length === 0);

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\nall pass");
