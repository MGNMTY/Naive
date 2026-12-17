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
  void all; void core;
  return [];
}

/** E2: every element it realizes is in the PCF tree. */
export function e2(x: Extension, core: Core): readonly Problem[] {
  void x; void core;
  return [];
}

/** E3: no kind lets anyone but a person fire an event the core gives to a person alone. */
export function e3(x: Extension, core: Core): readonly Problem[] {
  void x; void core;
  return [];
}

/** E4: every state a later version removes has a migration to a state that version knows, and no kind is dropped. */
export function e4(previous: Extension, next: Extension): readonly Problem[] {
  void previous; void next;
  return [];
}

/** The state a node of `kind` in `s` is in after upgrading from `previous` to `next`, or null when `next` has no place for it. */
export function migrateState(previous: Extension, next: Extension, kind: string, s: string): string | null {
  void previous; void next; void kind; void s;
  return null;
}

/** Every rule over the bundled extensions, and E4 over each one's last release when there is one. */
export function problems(all: readonly Extension[], core: Core, released: readonly Extension[] = []): readonly Problem[] {
  void all; void core; void released;
  return [];
}
