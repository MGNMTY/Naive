// The key store's cases of the kernel inside a Durable Object, over its own SQLite, WebCrypto and the local Workers KV.
import { Effect } from "effect";
import { keysCases } from "../../../../../kernel/src/ports/keys-cases.ts";
import type { KeyValue } from "../../../../../kernel/src/ports/keys-kv.ts";
import { type DurableStorage, sqlFailed } from "../../../../../kernel/src/ports/sql.ts";

export class Cases {
  readonly state: { readonly storage: DurableStorage };
  readonly env: { readonly KEYS: KeyValue };
  constructor(state: { readonly storage: DurableStorage }, env: { readonly KEYS: KeyValue }) { this.state = state; this.env = env; }
  async fetch(): Promise<Response> {
    const { storage } = this.state, { KEYS } = this.env, said: Record<string, string> = {};
    let stores = 0;
    /** Each case has a store of its own: a table of its own in the one database, and a folder of its own in the one key store. */
    const empty = Effect.sync(() => {
      const n = ++stores;
      return {
        store: { transact: <A>(body: (run: (text: string, ...values: (string | number | null)[]) => Record<string, unknown>[]) => A) => Effect.try({ try: () => storage.transactionSync(() => body((text, ...values) => storage.sql.exec(text.replaceAll("key_note", `key_note_${n}`), ...values).toArray())), catch: sqlFailed }) },
        kv: { get: (k: string) => KEYS.get(`${n}/${k}`), put: (k: string, v: string) => KEYS.put(`${n}/${k}`, v) },
      };
    });
    for (const [what, run] of keysCases(empty)) said[what] = await Effect.runPromise(run).then(() => "pass", (e: unknown) => String(e instanceof Error ? e.stack : e).slice(0, 900));
    return Response.json(said);
  }
}
export default { fetch: (request: Request, env: { readonly CASES: { readonly getByName: (n: string) => Cases } }) => (env.CASES.getByName("one") as unknown as { fetch: (r: Request) => Promise<Response> }).fetch(request) };
