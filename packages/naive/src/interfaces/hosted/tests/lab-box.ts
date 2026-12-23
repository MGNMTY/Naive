// A box as a lab runs it: the class that is deployed, over a database, a bucket and a key store that a test can cut off, and
// ended at the step the test names. It keeps nothing of its own, so what survives is what the class stored.
import { Effect, Layer, Option } from "effect";
import type { Bucket } from "../../../../../kernel/src/ports/outside.ts";
import SupportCaseSchema from "../../../records/support-case.schema.json" with { type: "json" };
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { Accounts } from "../accounts.ts";
import { BoxObject, type BoxEnv, type ObjectState, SETTINGS } from "../box-object.ts";
import { BUSINESS, SPACE } from "../boxes.ts";
import type { Control } from "./lab.ts";

/** What a test has cut off, by box. It is outside the object, so it outlives one that was ended. */
interface Cut { endAt: number | null; r2: "up" | "down"; kv: "up" | "down" | "silent" }
const cuts = new Map<string, Cut>();
export const cutOf = (box: string): Cut => {
  const cut = cuts.get(box) ?? { endAt: null, r2: "up", kv: "up" };
  cuts.set(box, cut);
  return cut;
};
export const cutOff = (box: string, what: Control): void => {
  const cut = cutOf(box);
  if ("endAt" in what) cut.endAt = what.endAt || null;
  if ("r2" in what) cut.r2 = what.r2;
  if ("kv" in what) cut.kv = what.kv;
};

/** One more type than the platform's own, because it declares lookups and none of those does. */
const WITH_CASES = { ...BUSINESS, types: [...BUSINESS.types, { type: SupportCase, schema: JSON.parse(JSON.stringify(SupportCaseSchema)), about: () => null, introduces: false }] };

export class LabBox extends BoxObject {
  readonly life = Math.random().toString(36).slice(2, 8);
  readonly end: () => void;
  constructor(state: ObjectState, env: BoxEnv, end: () => void) {
    const box = state.id.name ?? "", cut = cutOf(box);
    let over = false;
    const stop = () => { over = true; end(); };
    /** An object that was ended does nothing more, whatever was still on its way. */
    const step = () => {
      if (over) throw new Error("this object was ended");
      if (cut.endAt === null || --cut.endAt > 0) return;
      cut.endAt = null;
      stop();
      throw new Error("ended here");
    };
    const r2 = async <A>(call: () => Promise<A>) => { step(); if (cut.r2 === "down") throw new Error("R2 does not answer"); const got = await call(); step(); return got; };
    const bucket = (b: Bucket): Bucket => ({ put: (k, v, o) => r2(() => b.put(k, v, o)), get: (k) => r2(() => b.get(k)), list: (o) => r2(() => b.list(o)) });
    const kv = async <A>(call: () => Promise<A>) => { step(); if (cut.kv === "down") throw new Error("the key store does not answer"); return call(); };
    super({
      id: state.id,
      storage: {
        sql: state.storage.sql, getAlarm: () => state.storage.getAlarm(), setAlarm: (at) => { step(); return state.storage.setAlarm(at); },
        transactionSync: (body) => { step(); return state.storage.transactionSync(body); },
      },
    }, {
      ...env, LINES_EU: bucket(env.LINES_EU), LINES_US: bucket(env.LINES_US),
      KEYS: { get: (k) => kv(() => (cut.kv === "silent" ? Promise.resolve(null) : env.KEYS.get(k))), put: (k, v) => kv(() => env.KEYS.put(k, v)) },
    }, { ...SETTINGS, kinds: [SPACE, WITH_CASES], soonMillis: 40, againMillis: 150, answerMillis: 2_000 });
    this.end = stop;
  }
}

/** Any number of accounts, each named by a header in place of a session. */
export const labAccounts = Layer.succeed(Accounts, {
  who: (headers) => Effect.succeed(Option.filter(Option.fromNullishOr(headers.get("x-lab-account")), (a) => a.startsWith("account-"))),
});
