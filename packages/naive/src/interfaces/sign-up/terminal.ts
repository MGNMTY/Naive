// The two things signing up needs from the person's machine: a line they type, and their browser.
import { createInterface } from "node:readline/promises";
import { Context, Effect, Layer } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { runProcess } from "../../core/effect/process.ts";

export type TerminalShape = {
  /** Asks one question and gives the line typed. An empty line gives `otherwise`, or asks again when there is none. */
  readonly ask: (question: string, otherwise?: string) => Effect.Effect<string, CannotRun>;
  readonly say: (line: string) => Effect.Effect<void>;
  /** Opens an address in the person's browser. False when no browser could be started, so the person opens it. */
  readonly open: (address: string) => Effect.Effect<boolean>;
};
export class PersonsTerminal extends Context.Service<PersonsTerminal, TerminalShape>()("naive/PersonsTerminal") {}

/** The program that opens an address: the one BROWSER names, else the system's own. */
const opener = (address: string): readonly [string, readonly string[]] =>
  process.env.BROWSER ? [process.env.BROWSER, [address]]
    : process.platform === "darwin" ? ["open", [address]]
      : process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", address]]
        : ["xdg-open", [address]];

export const NodeTerminal: Layer.Layer<PersonsTerminal, never, "kernel/Process"> = Layer.effect(PersonsTerminal, Effect.gen(function* () {
  const context = yield* Effect.context<"kernel/Process">();
  const input = yield* Effect.acquireRelease(
    Effect.sync(() => { const io = createInterface({ input: process.stdin }); return { io, lines: io[Symbol.asyncIterator]() }; }),
    ({ io }) => Effect.sync(() => { io.close(); process.stdin.destroy(); }),
  );
  // A record may hold what somebody else wrote, so nothing it holds can give this terminal a command or turn its lines around.
  const say = (line: string) => Effect.sync(() => void process.stdout.write(`${line.replace(/[^\n\P{C}]/gu, "")}\n`));
  const line = Effect.tryPromise({ try: () => input.lines.next().then((n) => (n.done ? Promise.reject("ended") : n.value)), catch: () => new CannotRun({ message: "the terminal closed. Run the command again: it goes on where you stopped." }) });
  const ask = (question: string, otherwise?: string): Effect.Effect<string, CannotRun> =>
    Effect.sync(() => void process.stdout.write(`${question}${otherwise ? ` [${otherwise}]` : ""} `)).pipe(
      Effect.andThen(line),
      Effect.map((typed) => typed.trim() || otherwise || ""),
      Effect.flatMap((typed) => (typed === "" && otherwise === undefined ? ask(question) : Effect.succeed(typed))),
    );
  const open = (address: string) => {
    const [command, args] = opener(address);
    return runProcess({ feature: "opening your browser", command, args, stdout: "ignore", stderr: "ignore" }).pipe(Effect.map((r) => r.status === 0), Effect.orElseSucceed(() => false), Effect.provideContext(context));
  };
  return { ask, say, open };
}));
