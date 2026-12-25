// Works out whether an item is done by running its proofs (items.ts). The shape only: the bodies come next.
import type { Effect } from "effect";
import type { CannotRun } from "../../../kernel/src/ports/errors.ts";
import type { Observed } from "../testing/case.ts";
import type { Item } from "./items.ts";

/**
 * How one run came out. `ok` is what it must be. The rest are the ways a finished-looking item is not finished:
 * `not-built` a file it needs is not there; `does-not-hold` the command fails on the repository as it is; `says-nothing`
 * it passes without printing what it proved; `passes-anyway` it still passes after the change that should break it;
 * `only-a-stand-in` it passes and says that something ran against a stand-in and never on the real service;
 * `wrong-reason` it fails without naming what broke; `cannot-run` it crashed, hung, or the change could not be made.
 */
export type Verdict = "ok" | "not-built" | "does-not-hold" | "says-nothing" | "only-a-stand-in" | "passes-anyway" | "wrong-reason" | "cannot-run";
/** What only a person can give, as a run prints it: `gmail needs two test accounts, from Torian`. */
export interface Waits { readonly on: string; readonly needs: string }
export interface Evidence { readonly run: string; readonly change: string | null; readonly verdict: Verdict; readonly detail: string; readonly waits: readonly Waits[] }
export interface Standing { readonly item: Item; readonly done: boolean; readonly evidence: readonly Evidence[] }

/** Reads one run against what it must say. `change` is null for the repository as it is. Pure. */
export function verdictOf(_seen: Observed, _says: readonly string[], _change: string | null, _good = ""): { readonly verdict: Verdict; readonly detail: string } {
  throw new Error("not written yet");
}

/** What a run says it needs from a person. Pure. */
export const waitsOf = (_text: string): Waits[] => {
  throw new Error("not written yet");
};

/** Every item, a few at once, in the plan's order. */
export const proveAll = (_root: string, _items: readonly Item[]): Effect.Effect<readonly Standing[], CannotRun, "kernel/Files" | "kernel/Process"> => {
  throw new Error("not written yet");
};
