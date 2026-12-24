// One box's install of one extension as a node kind (EE-353, A5 section 6), on the one machine every node kind runs.
// The table is the lifecycle docs/master/daedalus/models/extension/Extension.tla checks: available, enabled, upgrading,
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

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { Actor, EventSpec, Instant, KindId, NodeId, NodeKind, NodeState, Parsed, RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId } from "../../../../kernel/src/machine/machine.ts";
import type { Admission } from "../../platform/graph/admit.ts";
import { admit } from "../../platform/graph/admit.ts";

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
/** The string a payload's field carries, or "" when it carries none. Payloads are untrusted. */
const field = (payload: unknown, name: string): string => {
  const v = payload !== null && typeof payload === "object" ? (payload as Record<string, unknown>)[name] : undefined;
  return typeof v === "string" ? v.trim() : "";
};
/** A configuration act only a person fires. An agent or a worker is refused: a person answers for the box's extensions. */
const personAct = <P,>(why: string): EventSpec<P> =>
  ({ class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why, parse: asIs<P>() });

export const extensionInstall: NodeKind<InstallState, InstallData, InstallEvents> = {
  id: KIND,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    available: { stage: "proposed" },
    enabled: { stage: "done" },
    upgrading: { stage: "open" },
    disabled: { stage: "open" },
    retired: { stage: "gone", absorbing: true },
  },
  initial: { s: "available", data: { version: null, exported: null } },
  events: {
    enable: personAct("only a person enables an extension for their business"),
    upgrade: personAct("only a person picks a newer version of an extension"),
    migrated: { class: "observation", by: { who: "system", id: "release" }, agent: "refuse", refuse_rule: "wrong-party", why: "the release system marks an upgrade's migration run, in the same write as the upgrade", parse: asIs() },
    disable: personAct("only a person disables an extension; its nodes and records stay readable"),
    retire: personAct("only a person retires an extension, after a final export"),
  },
  moves: [
    { from: ["available", "disabled"], on: "enable", to: "enabled" },
    { from: "enabled", on: "upgrade", to: "upgrading" },
    { from: "upgrading", on: "migrated", to: "enabled" },
    { from: "enabled", on: "disable", to: "disabled" },
    { from: "disabled", on: "retire", to: "retired", when: ["exported"] },
  ],
  guards: {
    exported: guard({}, ({ payload }) => (field(payload, "export") ? null : "retire names the final export it follows")),
  },
  reduce: (data, event): InstallData => {
    switch (event.kind) {
      case "enable": return data.version === null ? { ...data, version: field(event.payload, "version") || null } : data;
      case "migrated": return { ...data, version: field(event.payload, "version") || data.version };
      case "retire": return { ...data, exported: field(event.payload, "export") };
      default: return data;
    }
  },
};

export const REGISTERED: readonly RegisteredKind[] = [describe(extensionInstall)];
const KINDS = new Map(REGISTERED.map((k) => [k.id, k]));

/** The install node of one extension in a box. */
export const installNode = (extension: string): NodeId => nodeId(KIND, extension);

/** The door's decision on one act on one install. */
export function installAdmission(from: NodeState<InstallState, InstallData>, act: InstallEvent, payload: unknown, actor: Actor): Admission {
  const node = installNode(field(payload, "extension") || "extension");
  return admit({ intents: [{ node, kind: act, payload }], states: new Map([[node, from]]), actor, at: "" as Instant, override: null, unverified_counts: true }, KINDS);
}

/** Whether each extension is enabled, from a box's install states keyed by extension id. Only enabled counts. */
export function enabledIn(states: ReadonlyMap<string, InstallState>): (extension: string) => boolean {
  return (extension) => states.get(extension) === "enabled";
}
