// Where the tests that need Neon run (./on-neon-test.ts): is this Neon, is it empty, a database of the test's own that is
// taken away again, and the control of Neon's compute and branches. Nothing here reads a .env file or prints a secret.
import { randomBytes } from "node:crypto";
import { PgClient } from "@effect/sql-pg";
import { Cause, Config, Data, Effect, Option, Redacted, Schedule, Schema, type Scope } from "effect";
import { HttpClient, HttpClientRequest } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import { SqlError } from "effect/sql/SqlError";
import { NodeFs } from "../../core/effect/fs.ts";
import { makeInterviewTables } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.ts";
import { makePageTables } from "../../interfaces/page/tables.ts";
import { makeJobTables } from "./jobs.ts";
import { type Founding, found, makeTables } from "./tables.ts";

/** Nothing can be run, or nothing may be. */
export class NoPlace extends Data.TaggedError("NoPlace")<{ readonly message: string }> {}
/** One test cannot run, for want of what `message` names. */
export class Needs extends Data.TaggedError("Needs")<{ readonly message: string }> {}
export class NeonSaid extends Data.TaggedError("NeonSaid")<{ readonly message: string; readonly busy: boolean }> {}

export type Role = "owner" | "naive_app" | "naive_jobs" | "naive_page";
const ROLES = ["naive_app", "naive_jobs", "naive_page"] as const;
type Url = (_role: Role, _database: string) => Redacted.Redacted;
/** A copy of a database, as Neon's branches are. `mark` names the moment, and `restore` takes the copy back to it. */
export type Branch = { readonly url: Url; readonly mark: Effect.Effect<string, unknown>; readonly restore: (_mark: string) => Effect.Effect<void, unknown>; readonly remove: Effect.Effect<void, unknown>; readonly there: Effect.Effect<boolean, unknown> };
export type Control = {
  /** Puts the database to sleep. What it gives back fails when the database never slept, and is asked once it was used again. */
  readonly sleep: Effect.Effect<Effect.Effect<void, unknown>, unknown>;
  readonly branch: (_database: string) => Effect.Effect<Branch, unknown, Scope.Scope>;
};
export type Place = {
  readonly neon: boolean; readonly version: number; readonly url: Url; readonly pooled: Url | null; readonly control: Control | null;
  /** The address as a test-server.ts elsewhere takes it, and the password its roles have here. */
  readonly rolesPassword: Redacted.Redacted;
};

/** Words of an error, its cause included, because a driver often keeps the reason there. */
export const wordsOf = (e: unknown): string => {
  const said = e instanceof Error ? e.message || e.name : typeof e === "object" && e !== null && "message" in e ? String(e.message) : String(e);
  const why = e instanceof SqlError ? e.reason.cause : e instanceof Error ? e.cause : undefined, more = why === undefined || why === e ? "" : wordsOf(why);
  return more === "" || said.includes(more) ? said : `${said}: ${more}`;
};

/** Every test connection goes through here, so one that Neon has to wake for has the time to. */
export const on = <A, E, R>(url: Redacted.Redacted, work: Effect.Effect<A, E, R | SqlClient.SqlClient>, maxConnections = 1) =>
  Effect.provide(work, PgClient.layer({ url, maxConnections, connectTimeout: "15 seconds" }));
export const rows = <A extends object = Record<string, unknown>>(url: Redacted.Redacted, q: string): Effect.Effect<readonly A[], SqlError> => on(url, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q)));

const set = (name: string): Effect.Effect<Redacted.Redacted | null> => Config.option(Config.Redacted(name)).pipe(Effect.map(Option.filter((v) => Redacted.value(v).trim() !== "")), Effect.map(Option.getOrNull), Effect.orElseSucceed(() => null));
export const settings = Effect.all({ direct: set("NAIVE_NEON_URL"), pooled: set("NAIVE_NEON_POOLED_URL"), key: set("NEON_API_KEY"), project: set("NEON_PROJECT_ID"), branch: set("NEON_BRANCH_ID") });
export type Settings = Effect.Success<typeof settings>;

const parse = (name: string, url: Redacted.Redacted): Effect.Effect<URL, NoPlace> => Effect.suspend(() => {
  const value = Redacted.value(url);
  return URL.canParse(value) && /^postgres(ql)?:$/.test(new URL(value).protocol) ? Effect.succeed(new URL(value)) : new NoPlace({ message: `${name} is not a Postgres address` });
});
const urlOver = (at: URL, password: Redacted.Redacted): Url => (role, database) => {
  const u = new URL(at);
  if (role !== "owner") { u.username = role; u.password = Redacted.value(password); }
  u.pathname = `/${database}`;
  return Redacted.make(u.href);
};

/** Takes every secret out of words that are printed: what is known here, and whatever stands where an address has its password. */
export const cleaner = (s: Settings, more: readonly Redacted.Redacted[] = []) => (words: string): string => {
  const inUrls = [s.direct, s.pooled].flatMap((u) => u && URL.canParse(Redacted.value(u)) ? [new URL(Redacted.value(u)).password] : []);
  const secrets = [...inUrls.flatMap((p) => [p, decodeURIComponent(p)]), ...[s.key, ...more].flatMap((k) => k ? [Redacted.value(k)] : [])].filter((x) => x.length > 0);
  return secrets.toSorted((a, b) => b.length - a.length).reduce((w, x) => w.replaceAll(x, "***"), words.replace(/(\w+:\/\/[^\s:/@]*):[^\s@]*@/g, "$1:***@"));
};

/**
 * What is on the server already, in words, and nothing when it is empty. It looks in every database, because putting the
 * compute to sleep stops them all. On Neon, what a superuser owns is Neon's own: no user is one there
 * (https://neon.com/docs/reference/compatibility).
 */
export const whatIsHere = Effect.fnUntraced(function* (url: Url, first: string, neon: boolean) {
  const own = neon ? "false" : "true";
  const [server] = yield* rows<{ databases: string[]; roles: string[] }>(url("owner", first), `select (select coalesce(json_agg(datname order by datname), '[]') from pg_database where not datistemplate) as databases, (select coalesce(json_agg(rolname order by rolname), '[]') from pg_roles where rolname like 'naive\\_%') as roles`);
  if (server!.roles.length) return `it already has the role${server!.roles.length > 1 ? "s" : ""} ${server!.roles.join(", ")}, which Naive uses`;
  for (const database of server!.databases) {
    if (database.startsWith(SCRATCH)) return `the database ${database} was left by an earlier run of these tests. Drop it and its naive_ roles by hand.`;
    const held = yield* rows<{ what: string }>(url("owner", database), `
      select what from (
        select 'the table or view ' || n.nspname || '.' || c.relname as what, c.relowner as owner from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r', 'p', 'v', 'm', 'S', 'f') and n.nspname !~ '^(pg_|information_schema$)'
        union all select 'the function ' || n.nspname || '.' || p.proname, p.proowner from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname !~ '^(pg_|information_schema$)'
        union all select 'the type ' || n.nspname || '.' || t.typname, t.typowner from pg_type t join pg_namespace n on n.oid = t.typnamespace where t.typtype in ('d', 'e', 'r') and n.nspname !~ '^(pg_|information_schema$)'
        union all select 'the schema ' || nspname, nspowner from pg_namespace where nspname !~ '^(pg_|information_schema$|public$)'
        union all select 'a large object', lomowner from pg_largeobject_metadata
      ) x where ${own} or not (select rolsuper from pg_roles r where r.oid = x.owner) limit 1`).pipe(
      Effect.map((r) => r[0] ? `the database ${database} already holds ${r[0].what}` : null),
      Effect.catch((e) => Effect.succeed(`the database ${database} may hold something, because it cannot be looked into: ${wordsOf(e)}`)));
    if (held !== null) return held;
  }
  return null;
});

const SCRATCH = "naive_neon_test_";
let made = 0;
const drop = (url: Url, first: string, name: string) => rows(url("owner", first), `drop database if exists ${name} with (force)`);

/** Two businesses of test people. `founder` is a key, `their-ai` that founder's AI, `outsider` a founder somewhere else. */
export const PEOPLE: readonly Founding[] = [
  { business: { id: "test-business", name: "TEST business" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] } }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "founder", aiKey: "their-ai" }] },
  { business: { id: "test-other", name: "TEST other" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] } }, people: [{ id: "test-outsider", name: "Test outsider", role: "founder", key: "outsider" }] },
];

/** A database with all of Naive's tables and two test businesses, dropped when the scope closes. `spoil` breaks a rule in it. */
export const scratch = Effect.fnUntraced(function* (at: Place, first: string, spoil: readonly string[]) {
  const name = `${SCRATCH}${randomBytes(4).toString("hex")}_${++made}`;
  yield* Effect.acquireRelease(rows(at.url("owner", first), `create database ${name}`), () => Effect.ignore(drop(at.url, first, name)));
  yield* on(at.url("owner", name), Effect.gen(function* () {
    yield* makeTables; yield* makeInterviewTables; yield* makePageTables;
    for (const p of PEOPLE) yield* found(p);
  }).pipe(Effect.provide(NodeFs)));
  yield* makeJobTables(at.url("owner", name));
  for (const q of spoil) yield* rows(at.url("owner", name), q);
  return name;
});

/** Neon stands behind an address when it ends in neon.tech (https://neon.com/docs/connect/connect-from-any-app) and the server has the role that Neon alone makes (https://neon.com/docs/manage/roles). */
const isNeon = Effect.fnUntraced(function* (at: URL, url: Url, first: string) {
  const [got] = yield* rows<{ role: boolean; version: number }>(url("owner", first), "select exists (select 1 from pg_roles where rolname = 'neon_superuser') as role, current_setting('server_version_num')::int as version");
  return { neon: got!.role && /\.neon\.tech$/.test(at.hostname), version: got!.version };
});

/** Looks at the address, refuses one that holds anything, and makes the app's roles there. They are gone when the scope closes. */
export const openPlace = Effect.fnUntraced(function* (s: Settings, rehearse: boolean, spare: (_words: string) => Effect.Effect<void>) {
  if (!s.direct) return yield* new NoPlace({ message: "NAIVE_NEON_URL is not set" });
  const at = yield* parse("NAIVE_NEON_URL", s.direct), pooledAt = s.pooled ? yield* parse("NAIVE_NEON_POOLED_URL", s.pooled) : null, first = decodeURIComponent(at.pathname.slice(1)) || "postgres";
  const password = Redacted.make(randomBytes(24).toString("hex")), url = urlOver(at, password), pooled = pooledAt ? urlOver(pooledAt, password) : null;
  // The pooled address of a compute is its own with -pooler after the compute's name (https://neon.com/docs/connect/connection-pooling).
  if (/-pooler\./.test(at.hostname)) return yield* new NoPlace({ message: "NAIVE_NEON_URL is the pooled address, and it has to be the direct one" });
  if (!rehearse && pooledAt && pooledAt.hostname !== at.hostname.replace(".", "-pooler.")) return yield* new NoPlace({ message: "NAIVE_NEON_POOLED_URL is not the pooled address of NAIVE_NEON_URL" });
  const is = yield* isNeon(at, url, first).pipe(Effect.mapError((e) => new NoPlace({ message: `nothing answers at NAIVE_NEON_URL: ${wordsOf(e)}` })));
  if (is.neon && rehearse) return yield* new NoPlace({ message: "this is Neon, and --rehearse is for a Postgres on your own machine" });
  if (!is.neon && !rehearse) return yield* new NoPlace({ message: "this is not Neon" });
  const here = yield* whatIsHere(url, first, is.neon);
  if (here !== null) return yield* new NoPlace({ message: `refused, because the server is not empty: ${here}` });
  const control = rehearse ? standInControl(url, first) : s.key && s.project && s.branch ? yield* neonControl({ key: s.key, project: Redacted.value(s.project), branch: Redacted.value(s.branch), at, url, first, password }) : null;
  yield* Effect.acquireRelease(
    rows(url("owner", first), `do $$ begin ${ROLES.map((r) => `create role ${r} login password '${Redacted.value(password)}';`).join(" ")} end $$`),
    () => rows(url("owner", first), `drop role if exists ${ROLES.join(", ")}`).pipe(
      Effect.andThen(whatIsHere(url, first, is.neon)), Effect.catch((e) => Effect.succeed(wordsOf(e))),
      Effect.flatMap((left) => left === null ? Effect.void : spare(`not everything these tests made could be taken away: ${left}`))));
  return { place: { neon: is.neon, version: is.version, url, pooled: rehearse ? null : pooled, control, rolesPassword: password } satisfies Place, first };
});

/** What stands in for Neon on a plain Postgres: a sleep cuts every connection to the test's databases, and a branch is a copy. */
const standInControl = (url: Url, first: string): Control => {
  const cut = rows(url("owner", first), `select pg_terminate_backend(pid) from pg_stat_activity where datname like '${SCRATCH.replaceAll("_", "\\_")}%' and pid <> pg_backend_pid()`);
  const copy = (from: string) => { const to = `${SCRATCH}${randomBytes(4).toString("hex")}_${++made}`; return cut.pipe(Effect.andThen(rows(url("owner", first), `create database ${to} template ${from}`)), Effect.retry({ times: 5, schedule: Schedule.spaced("200 millis") }), Effect.as(to)); };
  return {
    // Half a second, because nobody comes back in the same moment: a suspend at Neon takes longer.
    sleep: cut.pipe(Effect.andThen(Effect.sleep("500 millis")), Effect.as(Effect.void)),
    branch: (database) => Effect.gen(function* () {
      const copies: string[] = [], keep = (from: string) => Effect.tap(copy(from), (to) => Effect.sync(() => copies.push(to)));
      yield* Effect.addFinalizer(() => Effect.forEach(copies, (c) => Effect.ignore(drop(url, first, c)), { discard: true }));
      let now = yield* keep(database);
      return {
        url: (role) => url(role, now), mark: Effect.suspend(() => keep(now)), restore: (mark) => Effect.map(keep(mark), (to) => { now = to; }),
        remove: Effect.suspend(() => Effect.asVoid(drop(url, first, now))), there: Effect.suspend(() => Effect.map(rows(url("owner", first), `select 1 from pg_database where datname = '${now}'`), (r) => r.length > 0)),
      } satisfies Branch;
    }),
  };
};

// Neon's API, as its own description of it says (https://neon.com/api_spec/release/v2.json, read 2026-12-25).
const API = "https://console.neon.tech/api/v2";
const Operations = Schema.Struct({ operations: Schema.Array(Schema.Struct({ id: Schema.String })) });
const Endpoint = Schema.Struct({ id: Schema.String, host: Schema.String, branch_id: Schema.String, current_state: Schema.String });
const Endpoints = Schema.Struct({ endpoints: Schema.Array(Endpoint) });
const Branches = Schema.Struct({ branches: Schema.Array(Schema.Struct({ id: Schema.String, name: Schema.String })) });
const Restored = Schema.Struct({ branch: Schema.Struct({ id: Schema.String }), ...Operations.fields });
const Made = Schema.Struct({ ...Restored.fields, ...Endpoints.fields });

export const neonControl = Effect.fnUntraced(function* (o: { readonly key: Redacted.Redacted; readonly project: string; readonly branch: string; readonly at: URL; readonly url: Url; readonly first: string; readonly password: Redacted.Redacted }) {
  const http = yield* HttpClient.HttpClient, project = `${API}/projects/${encodeURIComponent(o.project)}`;
  // A 423 or a 503 did nothing and may always be sent again (https://neon.com/docs/manage/operations).
  const ask = <A, I>(shape: Schema.Codec<A, I>, what: string, request: HttpClientRequest.HttpClientRequest) => http.execute(request.pipe(HttpClientRequest.acceptJson, HttpClientRequest.bearerToken(o.key))).pipe(
    Effect.provideService(HttpClient.TracerDisabledWhen, () => true),
    // The cause holds the request, and the request holds the key.
    Effect.timeout("30 seconds"), Effect.mapError(() => new NeonSaid({ message: `Neon's API did not answer to ${what}`, busy: false })),
    Effect.flatMap((r): Effect.Effect<unknown, unknown> => r.status < 300 ? r.json : Effect.fail(new NeonSaid({ message: `Neon's API said ${r.status} to ${what}`, busy: r.status === 423 || r.status === 503 }))),
    Effect.flatMap((body) => Schema.decodeUnknownEffect(shape)(body)), Effect.mapError((e) => e instanceof NeonSaid ? e : new NeonSaid({ message: `Neon's API answered ${what} in a form its description does not have`, busy: false })),
    Effect.retry({ while: (e) => e.busy, times: 8, schedule: Schedule.exponential("100 millis") }));
  const operation = (id: string) => ask(Schema.Struct({ operation: Schema.Struct({ status: Schema.String }) }), "how far an operation is", HttpClientRequest.get(`${project}/operations/${id}`));
  const finished = (ops: typeof Operations.Type) => Effect.forEach(ops.operations, ({ id }) => operation(id).pipe(
    Effect.repeat({ until: (r) => !["scheduling", "running", "cancelling"].includes(r.operation.status), schedule: Schedule.spaced("1 second") }),
    Effect.timeout("2 minutes"), Effect.flatMap((r) => ["finished", "skipped"].includes(r.operation.status) ? Effect.void : Effect.fail(new NeonSaid({ message: `an operation at Neon ended ${r.operation.status}`, busy: false })))), { discard: true });
  const endpoints = ask(Endpoints, "the list of computes", HttpClientRequest.get(`${project}/endpoints`));
  const mine = (yield* endpoints.pipe(Effect.mapError((e) => new NoPlace({ message: e.message })))).endpoints.find((e) => e.host === o.at.hostname && e.branch_id === o.branch);
  // Without this a slip in one setting would stop somebody's compute.
  if (!mine) return yield* new NoPlace({ message: "the compute at NAIVE_NEON_URL is not on the branch NEON_BRANCH_ID of the project NEON_PROJECT_ID" });
  const started = (url: Redacted.Redacted) => Effect.map(rows<{ at: string }>(url, "select pg_postmaster_start_time()::text as at"), (r) => r[0]!.at);
  const branches = ask(Branches, "the list of branches", HttpClientRequest.get(`${project}/branches`).pipe(HttpClientRequest.setUrlParams({ limit: "10000" })));
  const remove = (id: string) => ask(Operations, "deleting the test's branch", HttpClientRequest.delete(`${project}/branches/${id}`)).pipe(Effect.flatMap(finished));

  const control: Control = {
    sleep: Effect.gen(function* () {
      const before = yield* started(o.url("owner", o.first));
      yield* Effect.flatMap(ask(Operations, "suspending the compute", HttpClientRequest.post(`${project}/endpoints/${mine.id}/suspend`)), finished);
      return Effect.flatMap(started(o.url("owner", o.first)), (after) => after === before ? Effect.fail(new NeonSaid({ message: "the compute was never suspended", busy: false })) : Effect.void);
    }),
    branch: (database) => Effect.gen(function* () {
      const name = `${SCRATCH.replaceAll("_", "-")}${randomBytes(4).toString("hex")}`;
      // What a restore replaced becomes a branch too, with this name before it. A branch that has a child cannot be deleted, so the last is tried first and all of them again.
      yield* Effect.addFinalizer(() => branches.pipe(
        Effect.flatMap((b) => Effect.forEach(b.branches.filter((x) => x.name.startsWith(name)).toReversed(), (x) => Effect.ignore(remove(x.id)), { discard: true })),
        Effect.repeat({ times: 2 }), Effect.andThen(branches), Effect.flatMap((b) => b.branches.some((x) => x.name.startsWith(name)) ? Effect.logError(`the branch ${name} is still at Neon. Delete it by hand.`) : Effect.void),
        Effect.catch(() => Effect.logError(`the branch ${name} may still be at Neon. Delete it by hand.`))));
      const b = yield* ask(Made, "making a branch", HttpClientRequest.post(`${project}/branches`).pipe(HttpClientRequest.bodyJsonUnsafe({ branch: { parent_id: o.branch, name }, endpoints: [{ type: "read_write" }] })));
      yield* finished(b);
      let id = b.branch.id;
      // A branch has its parent's roles and their passwords (https://neon.com/docs/manage/branches).
      const at = new URL(o.at); at.hostname = b.endpoints[0]!.host;
      const over = urlOver(at, o.password), url: Url = (role) => over(role, database);
      return {
        url,
        // Neon keeps history by time, so the moment is one that nothing is written near.
        mark: Effect.sleep("2 seconds").pipe(Effect.andThen(rows<{ at: string }>(url("owner", database), `select to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as at`)), Effect.tap(() => Effect.sleep("2 seconds")), Effect.map((r) => r[0]!.at)),
        restore: (mark) => Effect.gen(function* () {
          const back = yield* ask(Restored, "restoring the test's branch", HttpClientRequest.post(`${project}/branches/${id}/restore`).pipe(HttpClientRequest.bodyJsonUnsafe({ source_branch_id: id, source_timestamp: mark, preserve_under_name: `${name}-before` })));
          yield* finished(back); id = back.branch.id;
        }),
        remove: Effect.suspend(() => remove(id)),
        there: Effect.map(branches, (x) => x.branches.some((y) => y.id === id)),
      } satisfies Branch;
    }),
  };
  return control;
});

/** How a piece of work ended badly, in words. */
export const whyOf = (cause: Cause.Cause<unknown>): string => wordsOf(Cause.squash(cause));
