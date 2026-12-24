// Naive's approval on one machine: a new database, test people in it, and what they need to approve something.
// The organization is Magnanimity. Every person and every record in it is a test, and says so: nothing here is a decision of
// Magnanimity's, and nobody real approved it.
import { randomBytes } from "node:crypto";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs, VentureFs } from "../../../core/effect/fs.ts";
import { found, makeTables } from "../../../store/postgres/tables.ts";
import { ServerLive, siteOf } from "../server.ts";
import { EnrolRoutes } from "./enrol.ts";

export const BUSINESS = "magnanimity";
/** Each person's key, and their AI's, are their id with a word after it. They open this machine's test database and nothing else. */
export const PEOPLE = [
  { id: "test-owner", name: "Test Owner", role: "owner" }, { id: "test-partner", name: "Test Partner", role: "partner" },
  { id: "test-strategist", name: "Test Strategist", role: "strategist" }, { id: "test-investor", name: "Test Investor", role: "investor" },
] as const;
export const keyOf = (person: string): string => `${person}-key`;
export const aiKeyOf = (person: string): string => `${person}-ai-key`;

export type World = { readonly origin: string; readonly owner: Redacted.Redacted<string>; readonly app: Redacted.Redacted<string>; readonly approver: Redacted.Redacted<string> };
const at = (base: string, user: string | null, database: string) => { const u = new URL(base); if (user) { u.username = user; u.password = "local"; } u.pathname = `/${database}`; return Redacted.make(u.href); };

/** Makes the database `name` anew. `admin` is a Postgres on this machine that may make databases and roles. */
export const makeWorld = Effect.fn("approve.makeWorld")(function* (admin: string, name: string, port: number) {
  const world: World = { origin: `http://localhost:${port}`, owner: at(admin, null, name), app: at(admin, "naive_app", name), approver: at(admin, "naive_approver", name) };
  yield* Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    for (const role of ["naive_app", "naive_approver"]) if (!(yield* sql`select 1 from pg_roles where rolname = ${role}`).length) yield* sql.unsafe(`create role ${role} login password 'local'`);
    yield* sql.unsafe(`drop database if exists ${name} with (force)`);
    yield* sql.unsafe(`create database ${name}`);
  }).pipe(Effect.provide(PgClient.layer({ url: Redacted.make(admin) })));
  yield* Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
    yield* makeTables;
    yield* sql.unsafe(`do $approve$ begin\n${yield* fs.readText(new URL("../approve.sql", import.meta.url).pathname)}\nend $approve$`);
    yield* found({
      business: { id: BUSINESS, name: "Magnanimity" },
      people: PEOPLE.map((p) => ({ ...p, key: keyOf(p.id), aiKey: aiKeyOf(p.id) })),
      rights: { owner: { "*": ["read", "write", "approve"] }, partner: { "*": ["read", "write"], competitor: ["approve"] }, strategist: { "*": ["read", "write"] }, investor: { competitor: ["read"] } },
      gated: ["validation-problem", "icp", "competitor"],
    });
    for (const p of PEOPLE) yield* sql`insert into sign_in."user" (id, name, email, "emailVerified") values (${p.id}, ${p.name}, ${`${p.id}@test.invalid`}, true)`;
  }).pipe(Effect.provide(Layer.merge(PgClient.layer({ url: world.owner }), NodeFs)));
  return world;
});
/** The approval page over that database, with a way to add a test passkey beside it. */
export const WorldServer = (w: World) => {
  const secret = Redacted.make(randomBytes(32).toString("hex"));
  return ServerLive({ origin: w.origin, port: Number(new URL(w.origin).port), approver: w.approver, secret }, EnrolRoutes(siteOf(w.origin), w.owner, secret));
};
