// What a scenario needs of the store it runs over, and what somebody with the disk in their hands could do to it: change
// an old line, put another block of lines in its place, cut the end off, or touch the saved state.

import { createHash } from "node:crypto";
import type { Effect, Layer, Scope } from "effect";
import type { SavedStore } from "../door/index.ts";
import type { Signs } from "../ports/timeline-proofs.ts";
import type { Line, StoreFailed, Timeline } from "../ports/timeline.ts";

/** Every store signs this many lines at a time unless a business says otherwise. */
export const BLOCK = 1_000;
export interface Opened { readonly timeline: Layer.Layer<typeof Timeline.Identifier, StoreFailed>; readonly saved: SavedStore }
export type PutBack = Effect.Effect<void, StoreFailed>;
export interface Store {
  readonly named: string;
  /** What one process opens. Two processes over one folder share nothing but what is stored. */
  readonly open: (dir: string, signs: Signs, block: number, mark: SavedStore["mark"]) => Effect.Effect<Opened, StoreFailed, Scope.Scope>;
  /** Puts these lines there, whole blocks signed, as a host that wrote them leaves them. */
  readonly fill: (dir: string, lines: readonly Line[], signs: Signs) => Effect.Effect<void, StoreFailed>;
  /** Changes a line's text where it is stored. `forged` writes the block's hash again to match, which its signature then does not cover. Gives what puts it back. */
  readonly edit: (dir: string, seq: number, change: (text: string) => string, forged?: boolean) => Effect.Effect<PutBack, StoreFailed>;
  /** Puts one whole signed block in the place of another. Gives what puts it back. */
  readonly swap: (dir: string, end: number, from: { readonly dir: string; readonly end: number }) => Effect.Effect<PutBack, StoreFailed>;
  /** Takes every line after this one away, as a copy from before they landed. */
  readonly cut: (dir: string, to: number, last: number) => Effect.Effect<void, StoreFailed>;
  readonly saved: (dir: string) => Effect.Effect<string | null, StoreFailed>;
  /** Null takes it away. */
  readonly save: (dir: string, text: string | null) => Effect.Effect<void, StoreFailed>;
  /** One business's saved state put in the place of another's. */
  readonly copySaved: (from: string, to: string) => Effect.Effect<void, StoreFailed>;
}
export const endOf = (seq: number): number => Math.ceil(seq / BLOCK) * BLOCK;
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
/** The text under another first line: its own hash, and the signature that was there. */
export const forge = (was: string, body: string): string => `${sha(body)} ${was.split("\n")[0]!.split(" ")[1]!}\n${body}`;
