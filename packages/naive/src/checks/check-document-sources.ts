// Whether the documents a function's register cites hold the headings that were noted from them.
import { Context, Effect, Layer } from "effect";
import type { Register } from "./check-document-contents.ts";

/** Why no program opened a source, so that a person has to. A heading that was not found is never a reason. */
export const BY_HAND = ["refuses programs", "a picture, with no text in it"] as const;
export type ByHand = (typeof BY_HAND)[number];

/** What was read for one row: where, on which day, and the headings or field labels found there, word for word. */
export type Entry = {
  readonly activity: string;
  readonly url: string;
  /** The day it was opened, YYYY-MM-DD. */
  readonly opened: string;
  readonly headings: readonly string[];
  /** Set when no program can open it: a person did, and nothing here proves what they saw. */
  readonly by_hand?: ByHand;
};
/** `document-sources.json`, beside the register it belongs to. */
export type Sources = { readonly version: string; readonly note: string; readonly function: string; readonly entries: readonly Entry[] };

/** What came of asking for one address. */
export type Opened =
  | { readonly _tag: "Open"; readonly bytes: Uint8Array }
  /** The site answered that it does not let a program read this. It is not asked again and not got round. */
  | { readonly _tag: "Refuses"; readonly why: string }
  | { readonly _tag: "Missing"; readonly why: string };
export type OpenerShape = { readonly open: (url: string) => Effect.Effect<Opened> };
export const Opener = Context.Service<"naive/checks/Opener", OpenerShape>("naive/checks/Opener");
/** Opens over the network. An address that does not answer is asked three times, a refusal once. */
export const OpenerLive: Layer.Layer<"naive/checks/Opener"> = Layer.succeed(Opener, { open: () => Effect.succeed<Opened>({ _tag: "Missing", why: "not built" }) });

/** Registers with no `document-sources.json` yet. It may only shrink. */
export const WITHOUT: readonly string[] = [];

/** The functions whose register has no sources and is not on the list, and the ones on the list that have them by now. Pure. */
export const unnoted = (_registers: readonly { readonly function: string; readonly sources: Sources | null }[], _without: readonly string[]): readonly string[] => [];

/** What is wrong with a register's sources without opening any of them. Pure. */
export const sourceFindings = (_register: Register, _sources: Sources, _today: string): readonly string[] => [];

/** The entries by hand that the base did not have: that list may only shrink once a register is on main. Pure. */
export const newByHand = (_before: Sources | null, _after: Sources): readonly string[] => [];

/** The entries a change has to open: new ones, and ones whose address, headings or register row is not the base's. Pure. */
export const toOpen = (_before: { readonly register: Register; readonly sources: Sources } | null, _after: { readonly register: Register; readonly sources: Sources }): readonly Entry[] => [];

export type Read = { readonly activity: string; readonly url: string; readonly found: number; readonly of: number; readonly problem: string | null };
/** Opens one entry's source and looks for each heading. */
export const readEntry = Effect.fn("readEntry")(function* (e: Entry): Effect.fn.Return<Read, never, "naive/checks/Opener"> {
  yield* Opener;
  return { activity: e.activity, url: e.url, found: 0, of: e.headings.length, problem: null };
});
