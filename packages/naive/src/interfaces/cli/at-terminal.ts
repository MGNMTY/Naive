// What the commands a person types share: the terminal they sit at, how a refusal is said, and where the business is.
// It is on Postgres when the environment says so (../signed-in.ts), and else in the folder that was named.

import { createInterface } from "node:readline/promises";
import { Effect } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import { err } from "../../core/effect/print.ts";
import { runMain } from "../../core/effect/run.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { actingAgent } from "../../core/provenance.ts";

/** Puts one line to the person at the terminal, and answers what they typed, or null once they close it. */
export type Prompt = (_line: string) => Effect.Effect<string | null>;

/** Words as a sentence: a capital first, unless it opens with a name in code, and a full stop last. Pure. */
export const sentence = (text: string): string => `${text.replace(/^[a-z](?=[a-z]* )/, (c) => c.toUpperCase())}${/[.\n\]]$/.test(text) ? "" : "."}`;

/** The terminal this process runs at, or null when nobody sits at one or an agent is acting. */
const terminal = (): { readonly prompt: Prompt; readonly close: () => void } | null => {
  if (!process.stdin.isTTY || !process.stdout.isTTY || actingAgent() !== null) return null;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const closed = new Promise<null>((settle) => rl.once("close", () => settle(null)));
  return { prompt: (line) => Effect.promise(() => Promise.race([rl.question(line).catch(() => null), closed])), close: () => rl.close() };
};

/** Runs one command on the business, sets the exit code it answers, and prints a refusal as it is said, with no word before it for the kind of error it is. */
export const atTerminal = (dir: string, work: (_dir: string, _prompt: Prompt | null) => Effect.Effect<number, NaiveError, VentureServices>): Promise<unknown> => runMain(Effect.gen(function* () {
  const { isOnPostgres, signedIn, signOut } = yield* Effect.promise(() => import("../signed-in.ts"));
  const at = terminal(), put = (where: string) => work(where, at?.prompt ?? null);
  process.exitCode = yield* (isOnPostgres() ? signedIn(put) : put(dir)).pipe(
    Effect.catchTags({
      CannotRun: (e) => Effect.as(err(sentence(e.message)), 2),
      Refused: (e) => Effect.as(err(sentence(e.message)), 1),
    }),
    Effect.ensuring(Effect.promise(() => { at?.close(); return signOut(); })));
}));
