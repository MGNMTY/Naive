// Rules E1 to E4 of the extension SDK (A5 section 6), pure, so a test can break each one on a copy. The build-time
// check that runs them over every bundled extension is packages/naive/src/engine/kinds/extension-install-check.ts,
// which reads what the core holds (its kinds, record types, PCF elements and person-only acts) and hands it in here.
//
//   problems(extensions, core)        every broken rule over the bundled extensions, empty when all hold
//   e4(previous, next)                the states a later version drops with no migration
//   migrateState(previous, next, kind, s)  where a node of a kind lands after the upgrade, or null when nowhere
//
// E2 holds a realized element to the PCF tree. B5's membership test is not built, so E2 does not run it yet.

import type { Extension } from "./extension.ts";
import { SEP, extensionOf, idsOf } from "./extension.ts";

/** What the core holds, read once by the check's entry. */
export interface Core {
  /** The core's kind ids. */
  readonly kinds: ReadonlySet<string>;
  /** The core's record types. */
  readonly recordTypes: ReadonlySet<string>;
  /** Every PCF element id. */
  readonly elements: ReadonlySet<string>;
  /** Every event name the core's tables give to a person alone. */
  readonly personActs: ReadonlySet<string>;
}

export type Rule = "E1" | "E2" | "E3" | "E4";
export interface Problem {
  readonly rule: Rule;
  readonly extension: string;
  readonly detail: string;
}

/**
 * E1: no id collides with the core or another extension, and each is the extension's own `<extension>:<id>`. Ids
 * collide within what they name: a kind and the record type it stores may share a name, as the core's do.
 */
export function e1(all: readonly Extension[], core: Core): readonly Problem[] {
  const out: Problem[] = [];
  const seen = new Map<string, string>();
  for (const x of all) {
    if (seen.has(`extension ${x.id}`)) out.push({ rule: "E1", extension: x.id, detail: `two bundled extensions are named ${x.id}` });
    seen.set(`extension ${x.id}`, x.id);
    for (const { of, id } of idsOf(x)) {
      if (extensionOf(id) !== x.id) out.push({ rule: "E1", extension: x.id, detail: `the ${of} ${id} is not named ${x.id}${SEP}<id>` });
      if ((of === "kind" && core.kinds.has(id)) || (of === "recordType" && core.recordTypes.has(id))) {
        out.push({ rule: "E1", extension: x.id, detail: `the ${of} ${id} is the core's already` });
      }
      const key = `${of} ${id}`;
      const owner = seen.get(key);
      if (owner !== undefined) out.push({ rule: "E1", extension: x.id, detail: `the ${of} ${id} is declared twice${owner === x.id ? "" : `, also by ${owner}`}` });
      seen.set(key, x.id);
    }
  }
  return out;
}

/** E2: every element it realizes is in the PCF tree. The membership test of B5 is not built, so E2 does not run it. */
export function e2(x: Extension, core: Core): readonly Problem[] {
  return x.realizes.filter((e) => !core.elements.has(e)).map((e) => ({ rule: "E2", extension: x.id, detail: `it realizes ${e}, which is not an element of the PCF tree` }));
}

/** E3: no kind lets anyone but a person fire an event the core gives to a person alone. */
export function e3(x: Extension, core: Core): readonly Problem[] {
  const out: Problem[] = [];
  for (const k of x.kinds) {
    if (k.source !== "events") continue;
    for (const [event, spec] of Object.entries(k.events)) {
      if (core.personActs.has(event) && spec.by.who !== "person") {
        out.push({ rule: "E3", extension: x.id, detail: `${k.id} lets ${spec.by.who} fire ${event}, which the core gives to a person alone` });
      }
    }
  }
  return out;
}

const statesOf = (x: Extension, kind: string): readonly string[] | null => {
  const k = x.kinds.find((y) => y.id === kind);
  return k ? Object.keys(k.states) : null;
};

/** E4: every state a later version removes has a migration to a state that version knows, and no kind is dropped. */
export function e4(previous: Extension, next: Extension): readonly Problem[] {
  const out: Problem[] = [];
  for (const k of previous.kinds) {
    const now = statesOf(next, k.id);
    if (now === null) {
      out.push({ rule: "E4", extension: next.id, detail: `${next.version} drops the kind ${k.id}, so its nodes would have no kind` });
      continue;
    }
    for (const s of Object.keys(k.states)) {
      if (now.includes(s)) continue;
      if (migrateState(previous, next, k.id, s) === null) {
        out.push({ rule: "E4", extension: next.id, detail: `${next.version} drops the state ${s} of ${k.id} with no migration from ${previous.version} to a state it knows` });
      }
    }
  }
  return out;
}

/** The state a node of `kind` in `s` is in after upgrading from `previous` to `next`, or null when `next` has no place for it. */
export function migrateState(previous: Extension, next: Extension, kind: string, s: string): string | null {
  const now = statesOf(next, kind);
  if (now === null) return null;
  if (now.includes(s)) return s;
  const to = next.migrations.find((m) => m.kind === kind && m.from === previous.version)?.states[s];
  return to !== undefined && now.includes(to) ? to : null;
}

/** Every rule over the bundled extensions, and E4 over each one's last release when there is one. */
export function problems(all: readonly Extension[], core: Core, released: readonly Extension[] = []): readonly Problem[] {
  return [
    ...e1(all, core),
    ...all.flatMap((x) => [...e2(x, core), ...e3(x, core)]),
    ...all.flatMap((x) => released.filter((r) => r.id === x.id && r.version !== x.version).flatMap((r) => e4(r, x))),
  ];
}
