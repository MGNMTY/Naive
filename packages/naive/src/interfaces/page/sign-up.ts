// Somebody with no account signs up on Naive's page, and their business begins.
//
//   address -> a mailed code -> proved -> their name and their business's -> a passkey -> the business begins -> signed in -> its first question
//
// Nothing of a business is written before the passkey is made. It begins in one write (../../store/postgres/begin.ts), through a
// role that can do nothing else. Somebody whose sign-up stopped between that and their passkey signs up again and goes on.
import { randomBytes } from "node:crypto";
import { Context, Effect, Layer, Redacted, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { type NaiveError, Refused } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { startRun } from "../../engine/program/start.ts";
import { beginBusiness } from "../../store/postgres/begin.ts";
import { asRefused } from "../../store/postgres/records.ts";
import { programOf } from "../cli/process.ts";
import { signedInWith } from "../signed-in.ts";
import { codeLetter, knownLetter, Post } from "./post.ts";
import type { Site } from "./statement.ts";
import { keysOf, type Who } from "./who.ts";

/** The functions a business starts with, those of Discovery, and the process that asks its founder something first. */
const DEPARTMENTS = ["strategy", "products", "marketing-and-sales"], FIRST = "1.1.1";

const words = (most: number) => Schema.String.check(Schema.isMaxLength(most));
export const AskCode = Schema.Struct({ address: words(254), instead: Schema.NullOr(Schema.String.check(Schema.isUUID())) });
export const TypedCode = Schema.Struct({ id: Schema.String.check(Schema.isUUID()), code: words(20) });
export const About = Schema.Struct({ secret: words(64), name: words(400), business: words(200), zone: Schema.NullOr(words(60)), region: Schema.Literals(["eu", "us"]) });

type Failure = NaiveError | SqlError;
export type SignUpShape = {
  /** Mails a code, and names the sign-up it belongs to. What it answers is the same for an address that has an account. */
  readonly code: (_asked: typeof AskCode.Type) => Effect.Effect<{ readonly id: string }, Failure>;
  /** Gives the secret that proves the address from then on. `known` is somebody whose business began already. */
  readonly prove: (_typed: typeof TypedCode.Type) => Effect.Effect<{ readonly secret: string; readonly known: boolean }, Failure>;
  readonly about: (_about: typeof About.Type) => Effect.Effect<null, Failure>;
  /** Lets a signed-in founder's business ask its first question, when nothing of it ever ran. */
  readonly start: (_who: Who) => Effect.Effect<{ readonly starting: boolean }, Failure>;
};
export const SignUp = Context.Service<"naive/PageSignUp", SignUpShape>("naive/PageSignUp");

const refuse = (rule: string, message: string) => new Refused({ rule, message });
/** One spelling for a mailbox, so that a capital letter makes no second account. */
const spelled = (typed: string): string | null => { const a = typed.normalize("NFKC").trim().toLowerCase(); return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(a) ? a : null; };
const isZone = (zone: string): boolean => { try { return Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone !== ""; } catch { return false; } };
/** An id that says which business it is to a reader, and that no other has. */
const idOf = (name: string): string => [name.normalize("NFKD").toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "business", randomBytes(4).toString("hex")].join("-");

/** Begins the business of whoever this secret is for, and gives the person. Runs as naive_begin. */
export const beginFor = Effect.fn("page.beginFor")(function* (secret: string) {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.gen(function* () {
    const [c] = yield* sql<{ person: string; name: string; address: string; business: string; zone: string | null; region: string; known: boolean }>`select * from sign_in.take(${secret})`;
    if (!c!.known) {
      // The key writes the first record and is thrown away. The page makes its own each time (`sign_in.keys`).
      const id = idOf(c!.business);
      yield* beginBusiness({ business: { id, name: c!.business, ...(c!.zone === null ? {} : { timeZone: c!.zone }) }, founder: { id: c!.person, name: c!.name, key: randomBytes(32).toString("hex") }, departments: DEPARTMENTS, stays: "1 minute" });
      yield* sql`select sign_in.join_page(${c!.person}, ${c!.name}, ${c!.address}, ${id}, ${c!.region})`;
    }
    return c!.person;
  })).pipe(Effect.mapError(asRefused));
});

export const SignUpLive = (site: Site) => Layer.effect(SignUp, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, post = yield* Post, services = yield* Effect.context<VentureServices>(), scope = yield* Effect.scope;
  const asked = <A extends object>(q: Effect.Effect<readonly A[], SqlError>) => q.pipe(Effect.mapError(asRefused), Effect.map((rows) => rows[0]!));

  const code: SignUpShape["code"] = Effect.fn("page.code")(function* ({ address: typed, instead }) {
    const address = spelled(typed);
    if (address === null) return yield* refuse("bad-request", "This is not an email address. Look at it again.");
    if (!post.open) yield* post.send(codeLetter(address, ""));
    // The code counts only once its letter is handed over, so a mail that fails costs the person nothing.
    return yield* sql.withTransaction(Effect.gen(function* () {
      const made = yield* asked(sql<{ id: string; code: string | null }>`select id::text as id, code from sign_in.code_for(${address}, ${instead}::uuid)`);
      yield* post.send(made.code === null ? knownLetter(address, site.origin) : codeLetter(address, made.code));
      return { id: made.id };
    }));
  });
  const prove: SignUpShape["prove"] = Effect.fn("page.prove")(function* ({ id, code: typed }) {
    const p = yield* asked(sql<{ is_: "proved" | "wrong" | "ended"; secret: string; known: boolean }>`select * from sign_in.prove(${id}::uuid, ${typed.replaceAll(/\D/g, "")})`);
    if (p.is_ === "wrong") return yield* refuse("wrong-code", "That is not the code. Look at the newest mail from Naive and type its six digits.");
    if (p.is_ === "ended") return yield* refuse("code-ended", "This code does not work any more. Ask for a new code.");
    return { secret: p.secret, known: p.known };
  });
  const about: SignUpShape["about"] = Effect.fn("page.about")(function* ({ secret, name, business, zone, region }) {
    if (!name.trim()) return yield* refuse("incomplete", "Fill in your first name.");
    if (!business.trim()) return yield* refuse("incomplete", "Fill in what your business is called. A working name will do.");
    yield* sql`select sign_in.about(${secret}, ${name.trim()}, ${business.trim()}, ${zone !== null && isZone(zone) ? zone : null}, ${region})`.pipe(Effect.mapError(asRefused));
    return null;
  });
  const start: SignUpShape["start"] = Effect.fn("page.start")(function* (who) {
    const program = programOf(FIRST), unasked = yield* sql<{ business: string; due: boolean }>`select * from sign_in.unasked(${who.token})`, due = unasked.filter((b) => b.due).map((b) => b.business);
    if (!program || !unasked.length) return { starting: false };
    const fresh = due.length ? (yield* keysOf(who, "12 hours").pipe(Effect.provideService(SqlClient.SqlClient, sql))).filter((k) => due.includes(k.business)) : [];
    for (const k of fresh) yield* signedInWith(Redacted.make(k.key), (dir) => startRun(program, dir)).pipe(Effect.provideContext(services), Effect.catch((e) => Effect.logError("the first process of a business did not start", e)), Effect.forkIn(scope));
    return { starting: true };
  });
  return { code, prove, about, start };
}));
