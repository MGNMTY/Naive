// The lab in this process: the deployed classes over stand-ins for a Durable Object's state, R2 and Workers KV. It answers
// fast and in a debugger. That the stand-ins are like Cloudflare's is what run-workerd.ts is for.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Bucket } from "../../../../../kernel/src/ports/outside.ts";
import type { BoxEnv } from "../box-object.ts";
import { frontOver } from "../front.ts";
import { cutOf, cutOff, LabBox, labAccounts } from "./lab-box.ts";
import type { Lab } from "./lab.ts";
import { SITE } from "./passkey.ts";

const bucketOf = (held: Map<string, string>): Bucket => ({
  put: async (key, value) => (held.has(key) ? null : (held.set(key, value), { key })),
  get: async (key) => { const value = held.get(key); return value === undefined ? null : { text: async () => value }; },
  list: async ({ prefix, startAfter = "", limit }) => { const keys = [...held.keys()].filter((k) => k.startsWith(prefix) && k > startAfter).sort(); return { objects: keys.slice(0, limit).map((key) => ({ key })), truncated: false }; },
});
const under = (held: ReadonlyMap<string, string>, box: string) => Object.fromEntries([...held].filter(([k]) => k.startsWith(`boxes/${box}/`)));

export const nodeLab = (): Lab & { readonly close: () => void } => {
  const dir = mkdtempSync(join(tmpdir(), "hosted-lab-")), objects = new Map<string, string>(), keys = new Map<string, string>();
  interface Held { db: DatabaseSync; object: LabBox | null; alarm: number | null; timer: NodeJS.Timeout | null }
  const boxes = new Map<string, Held>();
  const file = (box: string) => join(dir, `${box.replace(/[^a-z0-9-]/g, "_")}.db`);
  const heldOf = (box: string): Held => {
    const held = boxes.get(box) ?? { db: new DatabaseSync(file(box)), object: null, alarm: null, timer: null };
    boxes.set(box, held);
    return held;
  };
  const arm = (box: string) => {
    const held = heldOf(box);
    if (held.timer) clearTimeout(held.timer);
    held.timer = held.alarm === null ? null : setTimeout(() => {
      held.alarm = null;
      // Cloudflare runs an alarm that failed again.
      objectOf(box).alarm().catch(() => { if (boxes.get(box) === held && held.alarm === null) { held.alarm = Date.now() + 20; arm(box); } });
    }, Math.max(0, held.alarm - Date.now()));
  };
  const objectOf = (box: string): LabBox => {
    const held = heldOf(box);
    return held.object ??= new LabBox({
      id: { name: box },
      storage: {
        sql: { exec: (text, ...values) => { const rows = held.db.prepare(text).all(...values); return { toArray: () => rows }; } },
        transactionSync: (body) => {
          held.db.exec("BEGIN");
          try { const out = body(); held.db.exec("COMMIT"); return out; } catch (e) { held.db.exec("ROLLBACK"); throw e; }
        },
        getAlarm: async () => held.alarm, setAlarm: async (at) => { held.alarm = at; arm(box); },
      },
    }, env, () => { held.object = null; });
  };
  const namespace = { idFromName: (name: string) => name, get: (id: unknown) => ({ fetch: (r: Request) => objectOf(String(id)).fetch(r) }) };
  const bucket = bucketOf(objects);
  const env: BoxEnv = {
    BOXES: { jurisdiction: () => namespace }, LINES_EU: bucket, LINES_US: bucket, PLATFORM_ORIGIN: SITE.origin, PASSKEY_DOMAIN: SITE.passkeyDomain, KEYS_MASTER: Buffer.alloc(32, 5).toString("base64"),
    KEYS: { get: async (k) => keys.get(k) ?? null, put: async (k, v) => { keys.set(k, v); } },
  };
  let front = frontOver(labAccounts);
  return {
    send: async (method, path, headers, body) => {
      const length: Record<string, string> = body === undefined ? {} : { "content-length": String(Buffer.byteLength(body)) };
      const answer = await front.fetch(new Request(`http://localhost${path}`, { method, headers: { ...headers, ...length }, ...(body === undefined ? {} : { body }) }), env);
      return { status: answer.status, body: JSON.parse(await answer.text()) };
    },
    behind: async (object, method, path, headers, body) => {
      const answer = await objectOf(object).fetch(new Request(`http://localhost${path}`, { method, headers, ...(body === undefined ? {} : { body }) }));
      return { status: answer.status, body: JSON.parse(await answer.text()) };
    },
    control: async (box, what) => {
      cutOff(box, what);
      const held = heldOf(box);
      if ("end" in what || "empty" in what) held.object?.end();
      if ("empty" in what) { held.db.close(); rmSync(file(box), { force: true }); boxes.delete(box); if (held.timer) clearTimeout(held.timer); }
    },
    stored: async (box) => {
      const { db, object, alarm } = heldOf(box), names = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => String(r["name"]));
      return { life: object?.life ?? "", endAt: cutOf(box).endAt, alarm: alarm !== null, tables: Object.fromEntries(names.map((n) => [n, db.prepare(`SELECT * FROM ${n}`).all().map((r) => ({ ...r }))])), objects: under(objects, box), keys: under(keys, box) };
    },
    restart: async () => {
      front = frontOver(labAccounts);
      for (const [box, held] of boxes) { held.object?.end(); held.db.close(); held.db = new DatabaseSync(file(box)); arm(box); }
    },
    close: () => { for (const held of boxes.values()) { held.object?.end(); if (held.timer) clearTimeout(held.timer); held.db.close(); } boxes.clear(); rmSync(dir, { recursive: true, force: true }); },
  };
};
