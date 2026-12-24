// One host of an executable model, as its own process: the kernel's door and durable work over a timeline in files and
// a workflow engine in SQLite. `../kernel-restart-test.ts` kills it in the middle of a payment and starts another.
//   node kernel-restart.ts <dir> pay|start [crash]
import { appendFileSync, readFileSync } from "node:fs";
import { generateKeyPairSync } from "node:crypto";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { Authority, Host } from "../../../../../kernel/src/door/door.ts";
import { act, layer, perform, Runner, settle, processLayer } from "../../../../../kernel/src/durable/durable.ts";
import { program } from "../../../../../kernel/src/runs/program.ts";
import { none } from "../../../../../kernel/src/machine/kind-aspects.ts";
import type { KindId, NodeKind, Parsed } from "../../../../../kernel/src/machine/machine.ts";
import { NodeFs } from "../../../../../kernel/src/ports/fs.ts";
import { filesTimeline } from "../../../../../kernel/src/ports/timeline-files.ts";
import { memoryKeyring } from "../../../../../kernel/src/ports/keyring.ts";
import { Timeline, type Envelope } from "../../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, type Change, type Part } from "../../../../../kernel/src/reads/payload-parts.ts";
import { KindRegistry, type AnyKind } from "../../../../../kernel/src/registry/kind-registry.ts";
import { engineLayer } from "../durable.ts";

const [dir, what, crash] = process.argv.slice(2) as [string, "pay" | "start", string | undefined];
/** The bank, a file outside the model: one line for each time it was called or asked. */
const bank = join(dir, "bank.log"), said = () => readFileSync(bank, "utf8").split("\n").filter(Boolean);
const calls = (name: string) => Effect.sync(() => {
  appendFileSync(bank, `${name}\n`);
  if (crash === name) process.kill(process.pid, "SIGKILL");
});
const Pay = program("bank/Pay");
const parse = (raw: unknown): Parsed<object> => ({ ok: true, value: raw as object });
const invoice: NodeKind<"absent" | "paid", object, { pay: object }> = {
  id: "invoice" as KindId, source: "events", visibility: none("public-to-box"), states: { absent: { stage: "absent" }, paid: { stage: "done", absorbing: true } }, initial: { s: "absent", data: {} },
  events: { pay: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person pays an invoice", parse } },
  moves: [{ from: "absent", on: "pay", to: "paid" }],
  effects: [{ on: "pay", program: Pay, bound: { seconds: 30 }, undo: "irreversible", approval: "person" }],
};
const signed = (e: Pick<Envelope, "id" | "actor" | "entryclass" | "events" | "time">, changes: readonly Change[]): Envelope => {
  const parts: Part[] = changes.map((c, i) => ({ salt: `${e.id}${i}`, text: JSON.stringify(c) })), digests = parts.map(partDigest);
  return { ...e, source: "acme", accepts: null, declines: null, payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }), traceparent: null, signature: "test" };
};
const step = (name: string) => ({ name, run: calls(name), happened: Effect.sync(() => { appendFileSync(bank, `ask ${name}\n`); return said().includes(name); }), undo: "stays" as const });
const host = Layer.mergeAll(
  Layer.provide(filesTimeline(join(dir, "timeline")), NodeFs), KindRegistry.layer([
    { product: "bank", words: [], kinds: [invoice as unknown as AnyKind] }]),
  Layer.succeed(Authority, { proves: () => Effect.void }), processLayer,
  Layer.succeed(Host, { source: "acme", key: generateKeyPairSync("ed25519").privateKey, limits: { perSigner: { lines: 100, windowSeconds: 60 }, envelopeBytes: 9000 }, keys: memoryKeyring(), ship: () => Effect.void }),
  Layer.succeed(Runner, { sign: (r) => Effect.sync(() => signed({ id: r.id, time: r.time, events: r.events, actor: "runner", entryclass: "observation" }, r.changes)), alarm: () => Effect.void }),
  await engineLayer(dir, "kernel", "sqlite"),
);
const programs = Layer.mergeAll(layer, perform(Pay, (_, s) => Effect.andThen(s(step("charge")), s(step("receipt")))));

const events = Effect.gen(function* () { return (yield* (yield* Timeline).read(0)).flatMap((l) => l.envelope.events.map((e) => `${l.envelope.actor}: ${e.kind} ${e.event}`)); });
await Effect.runPromise(Effect.gen(function* () {
  if (what === "pay") yield* act(signed({ id: "e1", actor: "ada", entryclass: "act", time: new Date().toISOString(), events: [{ node: "invoice/1", kind: "invoice", event: "pay", seen: 0, override: null }] }, [{ set: {}, removed: [] }]));
  else yield* settle();
  while (!(yield* events).some((e) => /run (finish|fail|stop)$/.test(e))) yield* Effect.sleep("100 millis");
  console.log(JSON.stringify({ timeline: yield* events, bank: said() }));
}).pipe(Effect.provide(Layer.provideMerge(programs, host))) as Effect.Effect<void>);
process.exit(0);
