// Acceptance tests of the extension SDK (EE-353, A5 section 6): Extension.make decodes a definition and refuses a bad
// one, each of rules E1 to E4 breaks on a broken copy, and the nomigrate bug path of
// docs/master/daedalus/models/extension (5 steps) is replayed against the code: an upgrade that drops a state with no
// migration leaves a node in a state its kind no longer knows, and E4 refuses that version.
//
//   node packages/naive/src/platform/extensions/extension-test.ts

import type { EventSpec, KindId, NodeKind } from "../../../../statechart/src/machine.ts";
import { Effect } from "effect";
import { KERNEL_WORDS } from "../../../../statechart/src/kernel-words.ts";
import { merge } from "../../../../statechart/src/vocabulary.ts";
import type { Extension as Ext } from "./extension.ts";
import { Extension, extensionOf, idsOf, qualify } from "./extension.ts";
import type { Core } from "./rules.ts";
import { e1, e2, e3, e4, migrateState, problems } from "./rules.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };
const throws = (f: () => unknown): boolean => { try { f(); return false; } catch { return true; } };

// The sample extension, in this test only. Version 1 of its kind has states none, a, b, c; version 2 drops c for d,
// as the model's States does.
type V1 = "none" | "a" | "b" | "c";
type V2 = "none" | "a" | "b" | "d";
type Ev = { open: Record<string, never>; work: Record<string, never>; close: Record<string, never>; retire: Record<string, never> };
type None = Record<string, never>;
const anyone: EventSpec<None> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone", parse: (raw) => ({ ok: true, value: raw as None }) };

const ticketV1: NodeKind<V1, null, Omit<Ev, "retire">> = {
  id: "sample:ticket" as KindId, source: "events",
  states: { none: { stage: "absent" }, a: { stage: "proposed" }, b: { stage: "open" }, c: { stage: "done" } },
  initial: { s: "none", data: null },
  events: { open: anyone, work: anyone, close: anyone },
  moves: [{ from: "none", on: "open", to: "a" }, { from: "a", on: "work", to: "b" }, { from: "b", on: "close", to: "c" }],
};
const ticketV2: NodeKind<V2, null, Omit<Ev, "retire">> = {
  id: ticketV1.id, source: "events", events: ticketV1.events,
  states: { none: { stage: "absent" }, a: { stage: "proposed" }, b: { stage: "open" }, d: { stage: "done" } },
  initial: { s: "none", data: null },
  moves: [{ from: "none", on: "open", to: "a" }, { from: "a", on: "work", to: "b" }, { from: "b", on: "close", to: "d" }],
};
const base = {
  id: "sample", platform: ">=0.6.0 <1.0.0", realizes: ["8.1"], recordTypes: ["sample:ticket"], checks: ["sample:tickets-closed"],
  programs: ["sample:triage"], connectors: ["sample:issue-tracker"], variationPoints: ["sample:close-rule"], migrations: [],
};
const v1 = Extension.make({ ...base, version: "1.0.0", kinds: [ticketV1] });
const v2NoMigration = Extension.make({ ...base, version: "2.0.0", kinds: [ticketV2] });
const v2 = Extension.make({ ...base, version: "2.0.0", kinds: [ticketV2], migrations: [{ kind: "sample:ticket", from: "1.0.0", states: { c: "d" } }] });

const core: Core = {
  kinds: new Set(["connection", "decision", "worker"]),
  recordTypes: new Set(["connection", "decision"]),
  elements: new Set(["8.0", "8.1", "8.1.1"]),
  personActs: new Set(["retire", "connect"]),
};

// Extension.make
expect("Extension.make decodes a definition and keeps its kinds as they are", v1.id === "sample" && (v1.kinds[0] as unknown) === ticketV1 && v1.version === "1.0.0");
expect("Extension.make refuses an id that is not a lower-case name", throws(() => Extension.make({ ...base, id: "Sample", version: "1.0.0", kinds: [] })));
expect("Extension.make refuses a version that is not Semantic Versioning", throws(() => Extension.make({ ...base, version: "1.0", kinds: [] })));
expect("Extension.make refuses an id it adds that is not namespaced", throws(() => Extension.make({ ...base, version: "1.0.0", kinds: [], recordTypes: ["ticket"] })));
expect("Extension.make refuses a kind that is not a kind", throws(() => Extension.make({ ...base, version: "1.0.0", kinds: [{ id: "sample:ticket" }] })));
expect("Extension.make refuses a platform range it cannot read", throws(() => Extension.make({ ...base, version: "1.0.0", kinds: [], platform: "^0.6" })));

// Namespaced ids
expect("qualify and extensionOf are each other's inverse, and a core id has no extension",
  qualify("sample", "ticket") === "sample:ticket" && extensionOf("sample:ticket") === "sample" && extensionOf("connection") === null && extensionOf("extension-install") === null);
expect("idsOf lists every id an extension adds with what it is, kinds first",
  JSON.stringify(idsOf(v1)) === JSON.stringify([
    { of: "kind", id: "sample:ticket" }, { of: "recordType", id: "sample:ticket" }, { of: "check", id: "sample:tickets-closed" },
    { of: "program", id: "sample:triage" }, { of: "connector", id: "sample:issue-tracker" }, { of: "variationPoint", id: "sample:close-rule" },
  ]), idsOf(v1));

// E1
expect("E1 holds for one clean extension", e1([v1], core).length === 0, e1([v1], core));
expect("E1 holds when a kind and the record type it stores share a name, as the core's do", e1([v1], core).length === 0);
expect("E1 fails a kind or a record type the core already has", e1([v1], { ...core, kinds: new Set([...core.kinds, "sample:ticket"]) }).some((p) => p.rule === "E1" && /sample:ticket/.test(p.detail))
  && e1([v1], { ...core, recordTypes: new Set([...core.recordTypes, "sample:ticket"]) }).some((p) => p.rule === "E1" && /sample:ticket/.test(p.detail)));
expect("E1 fails two extensions with one id", e1([v1, Extension.make({ ...base, version: "1.0.0", kinds: [] })], core).some((p) => p.rule === "E1"));
expect("E1 fails a kind outside the extension's own namespace", e1([Extension.make({ ...base, version: "1.0.0", kinds: [{ ...ticketV1, id: "ticket" }] })], core).some((p) => p.rule === "E1" && /ticket/.test(p.detail))
  && e1([Extension.make({ ...base, version: "1.0.0", kinds: [], checks: ["other:check"] })], core).some((p) => p.rule === "E1" && /other:check/.test(p.detail)));
expect("E1 fails two of one extension's own ids that collide", e1([Extension.make({ ...base, version: "1.0.0", kinds: [], checks: ["sample:x", "sample:x"] })], core).some((p) => p.rule === "E1" && /sample:x/.test(p.detail)));

// E2
expect("E2 holds when every realized element is in the PCF tree", e2(v1, core).length === 0);
expect("E2 fails an element the PCF tree lacks", e2(Extension.make({ ...base, version: "1.0.0", kinds: [], realizes: ["8.1", "99.9"] }), core).some((p) => p.rule === "E2" && /99\.9/.test(p.detail)));

// E3
expect("E3 holds when no event takes a person's act", e3(v1, core).length === 0);
const loose: NodeKind<V1, null, Ev> = { id: ticketV1.id, source: "events", states: ticketV1.states, initial: ticketV1.initial, events: { ...ticketV1.events, retire: anyone }, moves: [...ticketV1.moves, { from: "c", on: "retire", to: "none" }] };
const strict: NodeKind<V1, null, Ev> = { ...loose, events: { ...loose.events, retire: { ...anyone, by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "a person retires it" } } };
expect("E3 fails an event anyone may fire that the core gives to a person", e3(Extension.make({ ...base, version: "1.0.0", kinds: [loose] }), core).some((p) => p.rule === "E3" && /retire/.test(p.detail)));
expect("E3 holds when that event is a person's", e3(Extension.make({ ...base, version: "1.0.0", kinds: [strict] }), core).length === 0);

// E4, and the nomigrate bug path replayed: Enable, Step to a, Step to b, Step to c, Upgrade.
let node: string = "none";
const path = ["open", "work", "close"].map((on) => {
  const row = ticketV1.moves.find((m) => m.from === node && m.on === on);
  node = row ? row.to : node;
  return node;
});
expect("the bug path reaches c under version 1", JSON.stringify(path) === JSON.stringify(["a", "b", "c"]), path);
const landed = migrateState(v1, v2NoMigration, "sample:ticket", node);
expect("nomigrate: upgrading with no migration leaves the node in a state version 2 does not know", landed === null);
expect("nomigrate: E4 refuses version 2 for dropping c with no migration", e4(v1, v2NoMigration).some((p) => p.rule === "E4" && /\bc\b/.test(p.detail)), e4(v1, v2NoMigration));
expect("design: with the migration, the upgrade moves the node from c to d", migrateState(v1, v2, "sample:ticket", "c") === "d" && "d" in ticketV2.states);
expect("design: E4 holds when every dropped state has a migration", e4(v1, v2).length === 0, e4(v1, v2));
expect("a state both versions know stays where it is", migrateState(v1, v2NoMigration, "sample:ticket", "b") === "b");
expect("E4 fails a migration to a state the later version lacks", e4(v1, Extension.make({ ...base, version: "2.0.0", kinds: [ticketV2], migrations: [{ kind: "sample:ticket", from: "1.0.0", states: { c: "z" } }] })).some((p) => p.rule === "E4"));
expect("E4 fails a later version that drops a whole kind", e4(v1, Extension.make({ ...base, version: "2.0.0", kinds: [] })).some((p) => p.rule === "E4" && /sample:ticket/.test(p.detail)));

// The whole check
expect("problems is empty over a clean extension and its migrated release", problems([v2], core, [v1]).length === 0, problems([v2], core, [v1]));
expect("problems carries E4 from the released version", problems([v2NoMigration], core, [v1]).some((p) => p.rule === "E4"));

// The rule Safe, its KnownState half: after an upgrade every node is in a state its installed version knows, or the
// release is refused before a business can take it. A third release drops b for e, and a business may skip the second.
const KNOWN: Readonly<Record<string, readonly string[]>> = { "1.0.0": ["none", "a", "b", "c"], "2.0.0": ["none", "a", "b", "d"], "3.0.0": ["none", "a", "d", "e"] };
const lands = (from: Ext, to: Ext) => KNOWN[from.version]!.map((s) => migrateState(from, to, "sample:ticket", s));
const ticketV3 = {
  id: ticketV1.id, source: "events" as const, events: ticketV1.events,
  states: { none: { stage: "absent" as const }, a: { stage: "proposed" as const }, d: { stage: "done" as const }, e: { stage: "open" as const } },
  initial: { s: "none" as const, data: null },
  moves: [{ from: "none", on: "open", to: "a" }, { from: "a", on: "work", to: "e" }, { from: "e", on: "close", to: "d" }],
};
const fromV2 = { kind: "sample:ticket", from: "2.0.0", states: { b: "e" } };
const v3 = Extension.make({ ...base, version: "3.0.0", kinds: [ticketV3], migrations: [fromV2, { kind: "sample:ticket", from: "1.0.0", states: { b: "e", c: "d" } }] });
const v3FromV2Only = Extension.make({ ...base, version: "3.0.0", kinds: [ticketV3], migrations: [fromV2] });
expect("Safe: a node in any state of the old version lands in a state the new version knows, whether or not a release is skipped",
  ([[v1, v2], [v2, v3], [v1, v3]] as const).every(([from, to]) => lands(from, to).every((s) => s !== null && KNOWN[to.version]!.includes(s))), [lands(v1, v2), lands(v2, v3), lands(v1, v3)]);
expect("Safe: a release whose nodes all have a place breaks no rule", problems([v3], core, [v1, v2]).length === 0, problems([v3], core, [v1, v2]));
expect("Safe: a release that strands a node of an older version still in use is refused, naming the state and that version",
  JSON.stringify(problems([v3FromV2Only], core, [v1, v2]).map((p) => [p.rule, /state (\w+) .* from (\S+)/.exec(p.detail)?.slice(1)])) === JSON.stringify([["E4", ["b", "1.0.0"]], ["E4", ["c", "1.0.0"]]]),
  problems([v3FromV2Only], core, [v1, v2]));

// Its words
const word = { group: "system", word: "sample:clerk", means: "who files the tickets", life: { s: "active" } } as const;
const withWord = Extension.make({ ...base, version: "1.0.0", kinds: [ticketV1], words: [word] });
const wordsOf = (x: Ext) => ({ product: x.id, words: x.words ?? [] });
expect("an extension keeps its kinds, and its words join the vocabulary under its name",
  withWord.kinds.some((k) => k.id === ticketV1.id) && Effect.runSync(merge(KERNEL_WORDS, [wordsOf(withWord)])).words.some((w) => w.word === word.word));
expect("an extension that declares no words brings none", wordsOf(v1).words.length === 0);
expect("enabling one extension twice is refused, since its words and its kinds are there already",
  Effect.runSync(merge(KERNEL_WORDS, [wordsOf(withWord), wordsOf(withWord)]).pipe(Effect.flip))._tag === "VocabularyClash" && e1([v1, v1], core).some((p) => /declared twice/.test(p.detail)));

const _types: Ext = v1;
void _types;
if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\nall pass");
