// Worker tokens: how the HTTP API knows which digital worker is calling.
// Before them the API took the acting role from the x-mentura-actor header, which the caller
// sets, so any process could claim any role. A token is issued by a person to one active worker, held by whatever
// runs the worker (a harness's credential store, a sandbox gateway), and sent as `Authorization: Bearer <token>`.
// The API looks it up and acts as the worker it names, so the provenance line names the worker the token was issued
// to and not a name the caller chose.
//
// What is kept: only the sha256 of each token, in <venture>/.naive/worker-tokens.json with mode 0600, never the token.
// `.naive/` is never synced and no route serves it. The token is shown once, when it is issued.
//
//   issueToken(dir, worker, { by, expires })   the token, once, and its entry; refused when the worker is not live
//   revokeTokens(dir, { worker } | { id }, by) the entries it revoked
//   listTokens(dir)                           every entry, without its hash
//   tokenWorker(dir, token, now)              { ok, worker, id } or { ok: false, error } for a token the API was sent
//   parseBearer(header)                       the token in an Authorization header, or null
//
// A token answers for a worker only while the token is not revoked, has not passed its expiry and the worker's record
// says active and unexpired (workerLive), so a token outlives neither its worker nor its deployment. Who may issue one,
// a person, is the CLI's rule (naive workers token in packages/naive/src/engine/agents/workers.ts), since this file is
// the record store's and knows no roles. Issuing and revoking read, change and write the file under one lock, and an
// issue asks whether the worker is live under it, so no entry is lost and no token issued while its worker ends is
// missed by the revocation that follows the end. The token is a bearer secret: whoever holds it acts as the worker.

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { IoError, Refused } from "../core/effect/errors.ts";
import { replaceFile } from "../core/effect/fs.ts";
import { withLockFileEffect } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { nowIso } from "./clock.ts";

/** Where a venture keeps the hashes of its worker tokens. */
export const TOKENS = ".naive/worker-tokens.json";
/** The lock an issue or a revocation holds from its read of the tokens to its write. */
export const TOKENS_LOCK = ".naive/worker-tokens.lock";
/** Every token starts with this, so a secret scanner and the redactor can name it. */
export const PREFIX = "nwt_";
/** The whole of a worker token: the prefix and 43 base64url characters (redact.ts finds one inside text). */
export const TOKEN_PATTERN = /^nwt_[A-Za-z0-9_-]{43}$/;

export type TokenEntry = {
  /** The first 12 hex characters of the hash: what a person names to revoke one, never enough to use it. */
  id: string;
  /** The sha256 of the token, hex. */
  hash: string;
  worker: string;
  issued_at: string;
  issued_by: string;
  /** When it stops answering, the worker's own expiry when it has one; null for none. */
  expires: string | null;
  revoked_at?: string;
  revoked_by?: string;
};
export type TokenStore = { tokens: TokenEntry[] };
export type Lookup = { ok: true; worker: string; id: string } | { ok: false; error: string };

/** The sha256 of a token, hex. */
export const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");

/** A new token: the prefix and 32 random bytes in base64url. */
export const newToken = (): string => PREFIX + randomBytes(32).toString("base64url");

/** The token an Authorization header carries, or null when it carries none. */
export function parseBearer(header: string | string[] | undefined): string | null {
  const v = Array.isArray(header) ? header[0] : header;
  const m = typeof v === "string" ? /^\s*Bearer\s+(\S+)\s*$/i.exec(v) : null;
  return m ? m[1] : null;
}

const sameHash = (a: string, b: string): boolean => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Which entry a token is, and whether it still answers at `now`. Pure. */
export function lookup(store: TokenStore, token: string, now: string): Lookup {
  if (!TOKEN_PATTERN.test(token)) return { ok: false, error: "the bearer token is not a worker token" };
  const hash = hashToken(token);
  const e = store.tokens.find((t) => sameHash(t.hash, hash));
  if (!e) return { ok: false, error: "the bearer token was not issued in this venture" };
  if (e.revoked_at) return { ok: false, error: `token ${e.id} for ${e.worker} was revoked at ${e.revoked_at}` };
  if (e.expires && Date.parse(e.expires) <= Date.parse(now)) return { ok: false, error: `token ${e.id} for ${e.worker} expired at ${e.expires}` };
  return { ok: true, worker: e.worker, id: e.id };
}

/** Marks the entries a selector names revoked at `at` by `by`, leaving revoked ones as they were. Pure. */
export function revokePlan(store: TokenStore, sel: { worker?: string; id?: string }, by: string, at: string): { store: TokenStore; revoked: TokenEntry[] } {
  const revoked: TokenEntry[] = [];
  const tokens = store.tokens.map((t) => {
    if (t.revoked_at || !((sel.worker && t.worker === sel.worker) || (sel.id && t.id === sel.id))) return t;
    const r = { ...t, revoked_at: at, revoked_by: by };
    revoked.push(r);
    return r;
  });
  return { store: { tokens }, revoked };
}

/** The venture's token store; an empty one when there is none. */
export function readTokens(dir: string): TokenStore {
  const file = join(dir, TOKENS);
  if (!existsSync(file)) return { tokens: [] };
  const v: unknown = JSON.parse(readFileSync(file, "utf8"));
  return v && typeof v === "object" && Array.isArray((v as TokenStore).tokens) ? (v as TokenStore) : { tokens: [] };
}

/** Replaces the whole store in one step, under the lock its caller holds: a lookup takes no lock, so it must never read half a file. */
const writeTokens = (dir: string, store: TokenStore): Effect.Effect<void, IoError, "kernel/Files"> => replaceFile(join(dir, TOKENS), (tmp) => Effect.try({
  try: () => {
    mkdirSync(dirname(tmp), { recursive: true });
    writeFileSync(tmp, JSON.stringify(store, null, 2) + "\n", { mode: 0o600 });
    chmodSync(tmp, 0o600);
  },
  catch: (cause) => new IoError({ path: join(dir, TOKENS), op: "write", cause }),
}));

/** The store, read under the lock its caller holds. */
const heldTokens = (dir: string): Effect.Effect<TokenStore, IoError> =>
  Effect.try({ try: () => readTokens(dir), catch: (cause) => new IoError({ path: join(dir, TOKENS), op: "read", cause }) });

/** Issues a token to a live worker and keeps its hash. The token is returned once and stored nowhere. */
export const issueToken = Effect.fn("issueToken")(function* (dir: string, worker: string, opts: { by: string; expires?: string | null; at?: string }): Effect.fn.Return<{ token: string; entry: TokenEntry }, IoError | Refused, "kernel/Files"> {
  return yield* withLockFileEffect(join(dir, TOKENS_LOCK), Effect.gen(function* () {
    const at = opts.at ?? nowIso();
    const dead = yield* Effect.sync(() => workerLive(dir, worker, at));
    if (dead) return yield* new Refused({ rule: "token-live-worker", message: `no token for ${worker}: ${dead}`, hint: `a person activates it first: naive workers activate ${worker} --by <person>` });
    const token = newToken(), hash = hashToken(token);
    const entry: TokenEntry = { id: hash.slice(0, 12), hash, worker, issued_at: at, issued_by: opts.by, expires: opts.expires ?? null };
    yield* writeTokens(dir, { tokens: [...(yield* heldTokens(dir)).tokens, entry] });
    return { token, entry };
  }));
});

/** Revokes every live token of a worker, or the one token an id names. */
export const revokeTokens = Effect.fn("revokeTokens")(function* (dir: string, sel: { worker?: string; id?: string }, by: string, at?: string): Effect.fn.Return<TokenEntry[], IoError, "kernel/Files"> {
  return yield* withLockFileEffect(join(dir, TOKENS_LOCK), Effect.gen(function* () {
    const { store, revoked } = revokePlan(yield* heldTokens(dir), sel, by, at ?? nowIso());
    if (revoked.length) yield* writeTokens(dir, store);
    return revoked;
  }));
});

/** Every entry, without its hash. */
export const listTokens = (dir: string): Omit<TokenEntry, "hash">[] => readTokens(dir).tokens.map(({ hash: _hash, ...rest }) => rest);

/** Whether a worker's record says it is active and not past its expiry at `now`, and why not. */
export function workerLive(dir: string, worker: string, now: string): string | null {
  const file = ventureFile(dir, `operations/workers/${worker}.json`);
  if (!existsSync(file)) return `${worker} has no worker record`;
  const rec = JSON.parse(readFileSync(file, "utf8")) as { id?: string; status?: string; expires?: string | null };
  if (rec.id !== worker) return `${worker}'s record names ${rec.id}`;
  if (rec.status !== "active") return `${worker} is ${rec.status}`;
  if (rec.expires && Date.parse(rec.expires) <= Date.parse(now)) return `${worker} expired at ${rec.expires}`;
  return null;
}

/** The worker a token the API was sent acts as, or why it acts as none. */
export function tokenWorker(dir: string, token: string, now: string = nowIso()): Lookup {
  const found = lookup(readTokens(dir), token, now);
  if (!found.ok) return found;
  const dead = workerLive(dir, found.worker, now);
  return dead ? { ok: false, error: `token ${found.id} no longer answers: ${dead}` } : found;
}
