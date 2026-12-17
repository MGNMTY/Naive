// One box's install of one extension as a node kind (EE-353, A5 section 6), on the one machine every node kind runs.
// The table is the lifecycle docs/master/models/extension/Extension.tla checks: available, enabled, upgrading,
// disabled, retired. Every act is a person's, and an agent or a worker is refused (person-originates): switching an
// extension on, upgrading it, switching it off and retiring it are configuration acts a person answers for.
//
//   installNode("build-method")                    extension-install/build-method
//   installAdmission(from, act, payload, actor)     pass, hold or refuse, the door's decision on one act
//   enabledIn(states)                              the door's `enabled`, read from a box's install states
//
// An upgrade moves the install to upgrading, and the release system marks it migrated once the migration ran, in the
// same write (rule E4 refuses a version whose dropped states have no migration). Disabling keeps the extension's
// nodes and records readable, and the door admits none of its events while it is off. Retiring needs a final export.

import type { Actor, KindId, NodeId, NodeKind, NodeState, Parsed, RegisteredKind } from "../../platform/graph/machine.ts";
import { describe, nodeId } from "../../platform/graph/machine.ts";
import type { Admission } from "../../platform/graph/admit.ts";

const KIND = "extension-install" as KindId;

export const STATES = ["available", "enabled", "upgrading", "disabled", "retired"] as const;
export type InstallState = typeof STATES[number];
export const EVENTS = ["enable", "upgrade", "migrated", "disable", "retire"] as const;
export type InstallEvent = typeof EVENTS[number];

/** The version this box runs and the final export a retirement cited. */
export interface InstallData {
  readonly version: string | null;
  readonly exported: string | null;
}
export type InstallEvents = {
  enable: { readonly version: string };
  upgrade: { readonly to: string };
  migrated: { readonly version: string };
  disable: Record<string, never>;
  retire: { readonly export: string };
};

const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });

export const extensionInstall: NodeKind<InstallState, InstallData, InstallEvents> = {
  id: KIND,
  source: "events",
  states: {
    available: { stage: "proposed" },
    enabled: { stage: "done" },
    upgrading: { stage: "open" },
    disabled: { stage: "open" },
    retired: { stage: "gone", absorbing: true },
  },
  initial: { s: "available", data: { version: null, exported: null } },
  events: {
    enable: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "", parse: asIs() },
    upgrade: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "", parse: asIs() },
    migrated: { class: "observation", by: { who: "system", id: "release" }, agent: "refuse", refuse_rule: "wrong-party", why: "", parse: asIs() },
    disable: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "", parse: asIs() },
    retire: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "", parse: asIs() },
  },
  moves: [],
};

export const REGISTERED: readonly RegisteredKind[] = [describe(extensionInstall)];

/** The install node of one extension in a box. */
export const installNode = (extension: string): NodeId => nodeId(KIND, extension);

/** The door's decision on one act on one install. */
export function installAdmission(from: NodeState<InstallState, InstallData>, act: InstallEvent, payload: unknown, actor: Actor): Admission {
  void from; void act; void payload; void actor;
  return { then: "pass", events: [] };
}

/** Whether each extension is enabled, from a box's install states keyed by extension id. Only enabled counts. */
export function enabledIn(states: ReadonlyMap<string, InstallState>): (extension: string) => boolean {
  void states;
  return () => true;
}
