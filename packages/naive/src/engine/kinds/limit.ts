// A limit as a node kind: one thing Naive may decide by itself (EE-542), in force or off. Only a person turns one off
// or on, and an agent's try is held as a draft for them, which is what the door does with an agent's write of
// naive.config.json. Turning one off takes back nothing Naive already approved under it.
//
//   limitNode("passages-that-only-repeat")        the node id: limit/passages-that-only-repeat
//   limitAt(id, config)                           the node as it stands in one business's settings
//
// A limit has no record of its own. It stands in `limits` of the business's naive.config.json, beside the gate's other
// rules, and one the business says nothing about is in force, which is how Naive ships it. A word the kind does not
// know is off. Built from docs/master/B9-documents-and-snapshots/models/component/PassageLimit.tla.
//
// Not built: the door admitting a settings write through this kind, so the gate's own rule for that file holds it.

import type { EventSpec, KindId, NodeId, NodeKind, NodeState, Parsed, RegisteredKind } from "../../../../statechart/src/machine.ts";
import { describe, nodeId } from "../../../../statechart/src/machine.ts";
import type { NaiveConfig } from "../../records/types/records.d.ts";

const KIND = "limit" as KindId;
export type LimitId = keyof NonNullable<NaiveConfig["limits"]>;
export const STATES = ["in-force", "off"] as const;
export type LimitState = typeof STATES[number];
type Nothing = Record<string, never>;
export type LimitEvents = { "turn-off": Nothing; "turn-on": Nothing };

const act = (why: string): EventSpec<Nothing> =>
  ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: (raw: unknown): Parsed<Nothing> => ({ ok: true, value: raw as Nothing }) });

export const limit: NodeKind<LimitState, Nothing, LimitEvents> = {
  id: KIND,
  source: "events",
  states: { "in-force": { stage: "done" }, off: { stage: "gone" } },
  initial: { s: "in-force", data: {} },
  events: {
    "turn-off": act("only a person turns a limit off, and Naive then asks them each time"),
    "turn-on": act("only a person turns a limit on, because it lets Naive decide by itself"),
  },
  moves: [
    { from: "in-force", on: "turn-off", to: "off" },
    { from: "off", on: "turn-on", to: "in-force" },
  ],
  guards: {},
};

export const limitNode = (id: LimitId): NodeId => nodeId(KIND, id);
/** One limit as it stands in a business's settings, or off when the settings could not be read. */
export const limitAt = (id: LimitId, config: Pick<NaiveConfig, "limits"> | null): NodeState<LimitState, Nothing> => {
  const said: unknown = config === null ? "off" : config.limits?.[id] ?? limit.initial.s;
  return { s: said === "in-force" ? said : "off", data: {}, causes: [] };
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(limit)];
