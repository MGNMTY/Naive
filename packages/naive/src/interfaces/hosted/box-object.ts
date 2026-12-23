// The Durable Object of one box: its own SQLite, its lines in R2, its keys in Workers KV, and one alarm. This class is where
// the Effect program begins, so it runs effects and holds nothing else.
import { Effect, Layer, ManagedRuntime } from "effect";
import { keyedCipher } from "../../../../kernel/src/ports/cipher.ts";
import { type KeyValue, kvKeys } from "../../../../kernel/src/ports/keys-kv.ts";
import { type Bucket, r2Outside } from "../../../../kernel/src/ports/outside.ts";
import { durableSql, type DurableStorage } from "../../../../kernel/src/ports/sql.ts";
import { SETTINGS as HOST } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { StoreFailed } from "../../../../kernel/src/ports/timeline.ts";
import { nowMs } from "../../platform/clock.ts";
import { notNow } from "./answers.ts";
import { type BoxSettings, HostedBox, HostedBoxLive } from "./box.ts";
import { KINDS, regionOf } from "./boxes.ts";

/** What is used of a Durable Object's state. */
export interface ObjectState {
  /** The name the object was asked for by, which its alarm has too. */
  readonly id: { readonly name?: string };
  readonly storage: DurableStorage & {
    readonly getAlarm: () => Promise<number | null>;
    readonly setAlarm: (at: number) => Promise<void>;
  };
}
/** What is used of the binding that reaches the objects. */
export interface Objects {
  readonly jurisdiction: (region: string) => { readonly idFromName: (name: string) => unknown; readonly get: (id: unknown) => { readonly fetch: (request: Request) => Promise<Response> } };
}
/** The bindings of the Worker, by the names wrangler.jsonc gives them. */
export interface BoxEnv {
  readonly BOXES: Objects;
  /** The lines of every box of a region, in a bucket that never leaves it. */
  readonly LINES_EU: Bucket;
  readonly LINES_US: Bucket;
  readonly KEYS: KeyValue;
  /** A secret: 32 bytes in base64. */
  readonly KEYS_MASTER: string;
}

export const SETTINGS = { ...HOST, kinds: KINDS, soonMillis: 1_000, againMillis: 10_000 } satisfies Partial<BoxSettings>;

export class BoxObject {
  readonly #runtime: ManagedRuntime.ManagedRuntime<"naive/HostedBox", unknown>;
  constructor(state: ObjectState, env: BoxEnv, settings: Omit<BoxSettings, "box" | "wakeIn"> = SETTINGS) {
    const { storage } = state, box = state.id.name ?? "", lines = regionOf(box) === "us" ? env.LINES_US : env.LINES_EU;
    const wakeIn = (millis: number) => Effect.tryPromise({
      try: () => storage.getAlarm().then((at) => { const next = nowMs() + millis; return at !== null && at <= next ? undefined : storage.setAlarm(next); }),
      catch: (cause) => new StoreFailed({ op: "alarm", cause }),
    });
    const on = Layer.mergeAll(durableSql(storage), r2Outside(lines, `boxes/${box}/`));
    const keyed = Layer.provideMerge(keyedCipher, kvKeys({ kv: env.KEYS, master: Buffer.from(env.KEYS_MASTER, "base64"), box, answerMillis: settings.answerMillis }));
    this.#runtime = ManagedRuntime.make(HostedBoxLive({ ...settings, box, wakeIn }).pipe(Layer.provide(keyed), Layer.provide(on)));
  }

  fetch(request: Request): Promise<Response> {
    // The runtime itself fails only when the Worker lacks a binding or its secret, which nobody outside can mend.
    return this.#runtime.runPromise(Effect.flatMap(HostedBox, (box) => box.serve(request))).catch(notNow);
  }

  /** Cloudflare tries an alarm that throws again 6 times and then drops it, so `tick` catches what fails and sets it again. */
  alarm(): Promise<void> {
    return this.#runtime.runPromise(Effect.flatMap(HostedBox, (box) => box.tick));
  }
}
