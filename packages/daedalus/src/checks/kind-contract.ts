// The build contract of a node kind (EE-348): what a builder needs to build the kind, in one file that a check reads.
// docs/master/D11-build-readiness/README.md, "Build contracts: every kind declared", states the 15 items and when
// each fails. A contract sits in the view that owns its kind, docs/master/<view folder>/kinds/<kind>.json.
//
// This module holds the schema, the rules as pure functions over decoded contracts and the kind registry, and the
// skeleton a new contract starts from. check-design-docs-contracts.ts reads the files and runs the rules; the
// findings join the other D11 docs gates and their shrink-only list, design-docs.json. One gate per item,
// `contract-<n>`, plus `contract-machine` for a declared machine that differs from the built one. The subject is
// the kind id. A kind with no contract counts under every item its skeleton would leave open, and an event the
// code opens to `anyone` counts under contract-2 whether or not a contract exists, so writing or filling a contract
// only ever lowers a count: no pull request raises design-docs.json by hand.
//
// One open event does not count: the kind's contract names the model as its sender and cites in the event's `decision`
// a decision in force whose `affects` names that event as `<contract file>#<event>` (unagreedOpening). The decision
// names the event itself, so a contract cannot stretch a decision to an event nobody agreed.
//
//   node packages/daedalus/src/checks/kind-contract.ts --new <kind> <view folder>   write a skeleton contract
//
// The skeleton holds the kind's machine (its table, or the record schema a generated kind comes from) and an open
// line, owner F-master, for every item a check cannot fill. Filling a contract removes its open lines.
//
// What it does not prove yet (not built, owner F-master): that an error tag is a tagged error of the code, that an
// invariant's predicate exists, that a derived example is a test, that a changed record schema got a new version,
// that a term is in the B17 catalog, and that gap table rows 8 and 9 of the kind are answered.

import { createHash } from "node:crypto";
import { join } from "node:path";
import { Effect, Schema } from "effect";
import type { KindId, MachineTable, RegisteredKind } from "../../../statechart/src/machine.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { Files, writeJson } from "../../../effect-base/src/fs.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { nodeKinds } from "../node-kinds.ts";
import type { Finding } from "./check-design-docs-baseline.ts";
import { MASTER, root, viewId } from "./check-design-docs-baseline.ts";

export const ITEMS = {
  1: "events", 2: "authority", 3: "invariants", 4: "operations", 5: "services", 6: "records", 7: "derived",
  8: "fixtures", 9: "model steps", 10: "time", 11: "versions", 12: "terms", 13: "scope", 14: "owning view",
  15: "observability",
} as const;
export type Item = keyof typeof ITEMS;
export const ITEM_NUMBERS = Object.keys(ITEMS).map(Number) as Item[];
export const CONTRACT_GATES = [...ITEM_NUMBERS.map((n) => `contract-${n}`), "contract-machine"] as const;

/** Items a kind with events can never mark not applicable: every such kind has senders, invariants, terms and a scope. */
export const ALWAYS = new Set<Item>([1, 2, 3, 12, 13, 14]);

const Who = Schema.Literals(["code", "model", "person", "outside"]);
const ItemNo = Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 15 }));

export const KindContract = Schema.Struct({
  kind: Schema.String,
  /** A build record id when the kind is not registered yet. */
  planned: Schema.optional(Schema.String),
  machine: Schema.Union([Schema.Struct({ from_schema: Schema.String }), Schema.Struct({ table: Schema.Unknown })]),
  events: Schema.Array(Schema.Struct({
    kind: Schema.String, payload: Schema.String, sender: Who,
    /** The decision that lets the model send an event the code opens to anyone (unagreedOpening). */
    decision: Schema.optionalKey(Schema.String),
  })),
  invariants: Schema.Array(Schema.Struct({
    name: Schema.String, tla: Schema.String, predicate: Schema.String,
    /** The outside service the rule's tests met only a stand-in of. The live state then never says passing (EE-558). */
    stands_in_for: Schema.optionalKey(Schema.NonEmptyString),
  })),
  operations: Schema.Array(Schema.Struct({
    name: Schema.String,
    effect: Schema.Literals(["read", "write", "outside"]),
    failures: Schema.Array(Schema.Struct({
      failure: Schema.String, error: Schema.String, recovery: Schema.Literals(["retry", "request", "park", "fail"]),
    })),
    idempotency_key: Schema.NullOr(Schema.String),
    span: Schema.String,
    attributes: Schema.Array(Schema.String),
  })),
  services: Schema.Array(Schema.Struct({ service: Schema.String, methods: Schema.Array(Schema.String), test_layer: Schema.String })),
  records: Schema.Array(Schema.Struct({
    type: Schema.String, route: Schema.String, writer: Schema.String, owner: Schema.String,
    version: Schema.Int, migration_from: Schema.NullOr(Schema.String),
  })),
  derived: Schema.Array(Schema.Struct({
    value: Schema.String, formula: Schema.String,
    examples: Schema.NonEmptyArray(Schema.Struct({ inputs: Schema.Unknown, output: Schema.Unknown })),
  })),
  fixtures: Schema.Array(Schema.Struct({ path: Schema.String, scenario: Schema.String, end_state: Schema.String })),
  model_steps: Schema.Array(Schema.Struct({
    step: Schema.String, prompt: Schema.String, output: Schema.String, check: Schema.String, fixture: Schema.String,
  })),
  time: Schema.NullOr(Schema.Struct({
    clock_reads: Schema.Array(Schema.String), ordering_key: Schema.String, concurrent_writes: Schema.String,
  })),
  terms: Schema.Array(Schema.String),
  scope: Schema.NullOr(Schema.Struct({
    paths: Schema.Array(Schema.String), non_goals: Schema.Array(Schema.String), prerequisites: Schema.Array(Schema.String),
  })),
  open: Schema.Array(Schema.Struct({ item: ItemNo, owner: Schema.String })),
  not_applicable: Schema.Array(Schema.Struct({ item: ItemNo, reason: Schema.String })),
});
export type KindContract = typeof KindContract.Type;

/** A contract as found on disk: the file, the view folder it sits in, and the decoded contract or why it would not decode. */
export interface Located {
  readonly file: string;
  readonly folder: string;
  readonly contract: KindContract | null;
  readonly problem: string | null;
}

/** A decision as the open-event rule reads it (docs/decisions/<id>.json, decision.schema.json). */
export const DecisionRead = Schema.Struct({
  id: Schema.String,
  status: Schema.String,
  supersedes: Schema.optionalKey(Schema.Array(Schema.String)),
  affects: Schema.optionalKey(Schema.Array(Schema.Struct({
    kind: Schema.String, target: Schema.String, root: Schema.optionalKey(Schema.String), expect: Schema.String,
  }))),
});
export type DecisionRead = typeof DecisionRead.Type;

/** What the rules read besides the contracts. */
export interface World {
  readonly kinds: ReadonlyMap<string, Pick<RegisteredKind, "id" | "machine" | "table">>;
  readonly schemaKinds: ReadonlySet<string>;
  readonly invariants: ReadonlySet<string>;
  readonly builds: ReadonlySet<string>;
  readonly decisions: ReadonlyMap<string, DecisionRead>;
}

/** The registry's machine sha, recomputed for a declared table: sha256 of canonical JSON with sorted keys. */
export function shaOfTable(table: unknown): string {
  const sorted = (x: unknown): unknown =>
    Array.isArray(x) ? x.map(sorted)
      : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted((x as Record<string, unknown>)[k])]))
      : x;
  return createHash("sha256").update(JSON.stringify(sorted(table))).digest("hex");
}

/** How deep an element id is: `1.0` is a function at level 1, `1.1` level 2, `1.1.1` level 3. */
export const levelOf = (element: string): number => {
  const parts = element.split(".");
  return parts.length === 2 && parts[1] === "0" ? 1 : parts.length;
};

const filled = (c: KindContract, item: Item): boolean => {
  switch (item) {
    case 1: case 2: return c.events.length > 0;
    case 3: return c.invariants.length > 0;
    case 4: case 15: return c.operations.length > 0;
    case 5: return c.services.length > 0;
    case 6: case 11: return c.records.length > 0;
    case 7: return c.derived.length > 0;
    case 8: return c.fixtures.length > 0;
    case 9: return c.model_steps.length > 0;
    case 10: return c.time !== null;
    case 12: return c.terms.length > 0;
    case 13: return c.scope !== null;
    case 14: return true;
  }
};

/** Whether a decision in force takes the place of decision `id`. */
const replaces = (d: DecisionRead, id: string): boolean => d.status === "in-force"
  && ((d.supersedes ?? []).includes(id) || (d.affects ?? []).some((a) => a.kind === "decision" && a.target === id && a.expect === "superseded"));

/**
 * Why nobody agreed that `event`, which the code opens to anyone, may be sent by the model, or null when a decision in
 * force agreed it. `located` is every contract of the event's kind. Pure.
 */
export function unagreedOpening(event: string, located: readonly Located[], decisions: World["decisions"]): string | null {
  const only = located[0];
  if (!only?.contract) return "the kind has no contract";
  if (located.length > 1) return `the kind has ${located.length} contracts`;
  const declared = only.contract.events.filter((e) => e.kind === event);
  const line = declared[0];
  if (!line) return `${only.file} does not declare it`;
  if (declared.length > 1) return `${only.file} declares it ${declared.length} times`;
  if (line.sender !== "model") return `${only.file} names ${line.sender} as its sender`;
  if (line.decision === undefined) return `${only.file} cites no decision for it`;
  const cited = `${only.file} cites ${line.decision}`;
  const decision = decisions.get(line.decision);
  if (!decision) return `${cited}, which is not in docs/decisions/`;
  if (decision.status !== "in-force") return `${cited}, which is ${decision.status}`;
  const later = [...decisions.values()].find((d) => replaces(d, decision.id));
  if (later) return `${cited}, which ${later.id} replaces`;
  const target = `${only.file}#${event}`;
  const covers = (decision.affects ?? []).some((a) => a.kind === "path" && a.root === "repo" && a.expect === "exists" && a.target === target);
  return covers ? null : `${cited}, whose affects does not name ${target}`;
}

/** Every finding for the contracts against the registry. Pure. */
export function contractFindings(located: readonly Located[], world: World): Finding[] {
  const out: Finding[] = [];
  const add = (gate: string, subject: string, message: string) => out.push({ gate, subject, message });
  const byKind = new Map<string, Located[]>();
  for (const l of located) {
    if (!l.contract) { add("contract-14", l.file, `${l.file}: does not decode as a KindContract: ${l.problem}`); continue; }
    byKind.set(l.contract.kind, [...(byKind.get(l.contract.kind) ?? []), l]);
  }
  for (const [id, k] of world.kinds) {
    const ls = byKind.get(id) ?? [];
    // What the code says, whether or not a contract exists. Only a decision that names the event takes one away.
    for (const e of k.table.events) {
      const why = e.by.who === "anyone" ? unagreedOpening(e.kind, ls, world.decisions) : null;
      if (why !== null) add("contract-2", id, `event ${e.kind} of kind ${id} is open to anyone in the code: ${why}`);
    }
    if (ls.length === 0) {
      add("contract-14", id, `kind ${id} is registered and has no contract in docs/master/<view>/kinds/${id}.json`);
      // A missing contract counts as every item its skeleton would leave open, so the skeleton moves no count up.
      for (const o of skeletonOf(k, null).open) add(`contract-${o.item}`, id, `kind ${id}: item ${o.item} (${ITEMS[o.item as Item]}) is not declared: no contract`);
    }
    if (ls.length > 1) add("contract-14", id, `kind ${id} has ${ls.length} contracts: ${ls.map((l) => l.file).join(", ")}`);
  }
  const writers = new Map<string, Set<string>>();
  for (const [id, ls] of byKind) {
    const { contract: c, file, folder } = ls[0]!;
    if (!c) continue;
    if (!file.endsWith(`/kinds/${id}.json`)) add("contract-14", id, `${file}: names kind ${id}; the file is named for its kind`);
    if (!viewId(folder)) add("contract-14", id, `${file}: ${folder} is not a view folder`);
    const registered = world.kinds.get(id);
    if (!registered) {
      if (!c.planned) add("contract-14", id, `${file}: kind ${id} is not registered and names no planned build`);
      else if (!world.builds.has(c.planned)) add("contract-14", id, `${file}: planned build ${c.planned} has no record in either build folder`);
    }
    if ("from_schema" in c.machine) {
      if (!world.schemaKinds.has(c.machine.from_schema)) add("contract-machine", id, `${file}: no record schema's transitions block makes kind ${c.machine.from_schema}`);
    } else if (registered && shaOfTable(c.machine.table) !== registered.machine) {
      add("contract-machine", id, `${file}: the declared machine differs from the registered kind's (sha ${registered.machine.slice(0, 12)})`);
    }
    const table: MachineTable | null = registered?.table ?? ("table" in c.machine ? c.machine.table as MachineTable : null);
    const derivedKind = table !== null && table.events.length === 0;

    for (const o of c.open) add(`contract-${o.item}`, id, `${file}: item ${o.item} (${ITEMS[o.item as Item]}) is open, owner ${o.owner}`);
    for (const n of c.not_applicable) {
      const item = n.item as Item;
      if (!n.reason.trim()) add(`contract-${item}`, id, `${file}: item ${item} is not applicable with no reason`);
      if (ALWAYS.has(item) && !((item === 1 || item === 2) && derivedKind)) add(`contract-${item}`, id, `${file}: item ${item} (${ITEMS[item]}) always applies to this kind`);
    }
    const marked = new Set<number>([...c.open.map((o) => o.item), ...c.not_applicable.map((n) => n.item)]);
    for (const item of ITEM_NUMBERS) {
      if (!filled(c, item) && !marked.has(item)) add(`contract-${item}`, id, `${file}: item ${item} (${ITEMS[item]}) is empty, with no open line and no reason it does not apply`);
    }

    if (table) {
      const declared = new Set(c.events.map((e) => e.kind));
      const inTable = new Set(table.events.map((e) => e.kind));
      if (c.events.length > 0) for (const e of inTable) if (!declared.has(e)) add("contract-1", id, `${file}: event ${e} has no payload and sender`);
      for (const e of declared) if (!inTable.has(e)) add("contract-1", id, `${file}: event ${e} is not in the machine`);
      if (registered) for (const e of registered.table.events) {
        const d = c.events.find((x) => x.kind === e.kind);
        if (e.by.who === "anyone") continue;
        if (d && e.by.who === "person" && d.sender !== "person") add("contract-2", id, `${file}: event ${e.kind} is a person's in the code and ${d.sender}'s in the contract`);
        else if (d && e.by.who === "system" && d.sender !== "code") add("contract-2", id, `${file}: event ${e.kind} is code's in the code and ${d.sender}'s in the contract`);
      }
    }
    for (const e of c.events) if (!e.payload.trim()) add("contract-1", id, `${file}: event ${e.kind} has no payload record type`);
    for (const inv of c.invariants) if (!world.invariants.has(inv.tla)) add("contract-3", id, `${file}: invariant ${inv.name} names ${inv.tla}, which no model config of any view of docs/master lists`);
    for (const op of c.operations) {
      if (op.effect !== "read" && !op.idempotency_key) add("contract-4", id, `${file}: operation ${op.name} ${op.effect === "write" ? "writes" : "calls outside"} with no idempotency key`);
      if (!op.span.trim()) add("contract-15", id, `${file}: operation ${op.name} has no span name`);
    }
    for (const s of c.services) if (!s.test_layer.trim()) add("contract-5", id, `${file}: service ${s.service} has no test layer`);
    for (const r of c.records) {
      writers.set(r.type, new Set([...(writers.get(r.type) ?? []), r.writer]));
      if (levelOf(r.owner) > 2) add("contract-6", id, `${file}: record ${r.type} is owned by ${r.owner}, below level 2`);
      if (r.version < 1) add("contract-11", id, `${file}: record ${r.type} has version ${r.version}`);
    }
    for (const m of c.model_steps) {
      if (!m.output.trim()) add("contract-9", id, `${file}: model step ${m.step} has no output record type`);
      if (!m.check.trim()) add("contract-9", id, `${file}: model step ${m.step} has no code check on its output`);
    }
    if (c.time && !c.time.concurrent_writes.trim()) add("contract-10", id, `${file}: no rule for two writes at once`);
    if (c.scope) {
      if (c.scope.paths.length === 0) add("contract-13", id, `${file}: the scope names no paths`);
      for (const p of c.scope.prerequisites) if (!world.builds.has(p)) add("contract-13", id, `${file}: prerequisite build ${p} has no record in either build folder`);
    }
  }
  for (const [type, ws] of writers) if (ws.size > 1) add("contract-6", type, `record ${type} has ${ws.size} writers: ${[...ws].sort().join(", ")}`);
  return out;
}

/** The contract a kind starts from: its machine, and every item open, owner F-master. Pure. */
export function skeletonOf(kind: Pick<RegisteredKind, "id" | "table">, fromSchema: string | null): KindContract {
  const derived = kind.table.events.length === 0;
  const notApplicable = derived ? [1, 2].map((item) => ({ item, reason: "a derived kind has no events" })) : [];
  return {
    kind: kind.id,
    machine: fromSchema ? { from_schema: fromSchema } : { table: kind.table },
    events: [], invariants: [], operations: [], services: [], records: [], derived: [], fixtures: [], model_steps: [],
    time: null, terms: [], scope: null,
    open: ITEM_NUMBERS.filter((n) => n !== 14 && !(derived && (n === 1 || n === 2))).map((item) => ({ item, owner: "F-master" })),
    not_applicable: notApplicable,
  };
}

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const [flag, id, folder] = process.argv.slice(2);
    if (flag !== "--new" || !id || !folder || !viewId(folder)) {
      console.log("usage: node packages/daedalus/src/checks/kind-contract.ts --new <kind> <view folder under docs/master>");
      process.exitCode = 2;
      return;
    }
    const { REGISTERED, BLOCK_KINDS } = yield* nodeKinds(root);
    const kind = REGISTERED.get(id as KindId);
    if (!kind) { console.log(`no registered kind ${id}`); process.exitCode = 2; return; }
    const generated = BLOCK_KINDS.some((k) => k.id === id);
    const path = `${MASTER}/${folder}/kinds/${id}.json`;
    const fs = yield* Files;
    if (yield* fs.exists(join(root, path))) { console.log(`${path} exists; edit it`); process.exitCode = 2; return; }
    yield* writeJson(join(root, path), skeletonOf(kind, generated ? id : null));
    console.log(`wrote ${path}`);
  }));
}
