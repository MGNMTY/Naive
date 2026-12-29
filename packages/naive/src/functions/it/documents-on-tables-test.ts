// The records IT's documents are drawn from, written through the door on a real Postgres and read back.
//   node packages/naive/src/functions/it/documents-on-tables-test.ts            add --show to print the two documents
//
// check-document-contents.ts proves that every field the register (document-contents.json) names is defined. This
// proves the next step for the eight record types that gained fields for it: a record carrying each named field is
// accepted, comes back from its own table unchanged, and a value the field must refuse is refused by name. The
// business is Magnanimity by name alone: every value here is a test value and none of it is a fact about the business.
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { type Register, splitField } from "../../checks/check-document-contents.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { documentFrom } from "../../engine/document-records.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { isDated, shapeOfRecords } from "../../store/postgres/shape/all-tables.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";

type Row = Readonly<Record<string, unknown>>;
const KEY = "test-key-founder", TODAY = "2026-12-26";

const samples: Readonly<Record<string, Value>> = {
  "service": {
    id: "sign-in", name: "Sign-in", description: "Lets a person into the business's systems", status: "active", kind: "internal", owner: "it-lead", supplier: "test-supplier",
    users: "Everybody who works here", user_groups: ["everyone"], excludes: ["Customers signing in to the product"], eligibility: "Anybody with a signed agreement", request_time: "Within one working day",
    connections: ["identity"], configuration_items: ["identity-tenant"], support: "Ask IT in the chat",
    operating_schedule: { days: ["monday", "friday"], from: "08:00", to: "18:00", timezone: "Etc/UTC", note: "Best effort outside these hours" },
    outage_impact: [{ after_hours: 0, loss: "Nobody new gets in" }, { after_hours: 12, loss: "Everybody's session has ended" }],
    health_check: { tries: "https://example.com/health", every_minutes: 5, expects: "200" },
    alert_route: [{ who: "it-lead", how: "message" }, { who: "founder", how: "phone call", after_minutes: 15 }],
  },
  "configuration-item": {
    id: "identity-tenant", name: "Identity tenant", kind: "account", status: "active", version: "4.2", license: "test-licence", supplier: "test-supplier", environment: "production", owner: "it-lead", fixed_asset: "asset-1", depends_on: ["dns"], services: ["sign-in"], criticality: "high",
    data_class: "restricted", encryption: "AES-256 at rest, TLS 1.3 on the way", sign_in_level: "aal2", region: "test-region", capacity_limit: { value: 50, unit: "seats" }, support_ends: "2027-03-31",
    planned_retirement: { on: "2027-02-28", replaced_by: "identity-tenant-2" }, defined_in: "infra/identity", baseline: { version: "4.2", settings: "infra/identity/baseline.json", agreed_on: "2026-11-01" }, verified_on: TODAY,
  },
  "incident": {
    id: "sign-in-down", title: "Nobody can sign in", kind: "service", status: "in-progress", priority: "p1", reported_at: "2026-12-26T09:10:00Z", impact: "Everybody", services: ["sign-in"], configuration_items: ["identity-tenant"], connection: "identity",
    resolved_at: "2026-12-26T11:00:00Z", resolution: "Certificate renewed", cause: "An expired certificate", started_at: "2026-12-26T08:55:00Z", reported_by: "health-check", assigned_to: "it-lead", waiting_on: "test-supplier", workaround: "Sessions already open go on working",
    expected_back_at: "2026-12-26T11:30:00Z", supplier_ticket: "T-1", duplicate_of: "sign-in-slow", plan_activated: "sign-in-plan", data_reached: { records: ["people"], people: 0 }, data_lost_hours: 0.5,
  },
  "service-request": {
    id: "contractor-access", title: "Access for a contractor", kind: "access", description: "Read the code for one month", status: "submitted", requested_by: "founder", requested_at: "2026-12-26T09:00:00Z", service: "sign-in", connection: "identity", role: "reader", needed_by: "2027-01-04", priority: "normal",
    fulfilment: "Account made", fulfilled_at: "2026-12-26T10:00:00Z", beneficiary: "contractor-1", channel: "chat", access_action: "grant", access_ends: "2027-02-04", assigned_to: "it-lead", waiting_on: "founder",
  },
  "change-request": {
    id: "renew-certificate", title: "Renew the certificate", description: "Replace it before it expires", type: "standard", status: "approved", reason: "It expired once", risk_level: "low", services: ["sign-in"], configuration_items: ["identity-tenant"], window: { starts: "2027-01-04T20:00:00Z", ends: "2027-01-04T21:00:00Z" },
    rollout_groups: [{ id: "it", who: "IT first", starts: "2027-01-04T20:00:00Z", hold_if: "Any sign-in fails", result: "Moved on after ten minutes" }], rollback: "Put the old one back", release: "identity-4-3", outcome: "successful",
    carried_out_by: "it-lead", downtime_minutes: 0, verification: "Three people signed in",
  },
  "architecture-principle": {
    id: "one-sign-in", name: "One sign-in", statement: "Every system is reached through one sign-in", rationale: "Access ends in one place", status: "active", implications: ["A system without it needs an exception"], domain: "technology", precedence: 1, conformance: "Count the systems outside it", decision: "one-sign-in", goals: ["keep-access-tight"], review_date: "2027-06-30",
  },
  "venture-data-model": {
    id: "customers", name: "Customer data", status: "approved", conventions: "Singular names", systems: ["crm"],
    entities: [
      { id: "customer", name: "Customer", definition: "Somebody who has paid", identifier: "id", personal_data: true, confidentiality: "confidential", allowed_uses: [{ use: "Send the receipt", ground: "contract" }],
        attributes: [{ name: "email", definition: "Where the receipt goes", datatype: "text", required: true, value_domain: "An email address", origin: "entered", known_as: [{ connection: "crm", name: "Contact_Email__c" }] }],
        relates_to: [{ entity: "order", kind: "one-to-many" }] },
      { id: "order", name: "Order", definition: "One purchase" },
    ],
    constraints: [{ id: "one-email", entity: "customer", kind: "unique", rule: "No two customers share an email" }],
  },
  "connection": {
    id: "crm", title: "Customer list", cluster: "runtime-and-data", system: "test-system", status: "connected", authoritative_for: [{ record: "customer", attribute: "name" }], sync: { direction: "tool-to-repo", references_only: true },
    access: { reads: [{ what: "contacts", scope: "contacts.read" }], writes: [{ what: "notes", scope: "notes.write" }] }, events: [{ name: "contact changed", signature: { method: "hmac-sha256", secret: "TEST_WEBHOOK_SECRET" } }],
    external_id: { field: "contact id", provenance: true, last_synced: "2026-12-26T09:00:00Z" }, actions: [{ id: "add-note", kind: "create", approval: null }],
    idempotency: { key: "the contact id", retries: { max: 3 }, reconciliation: { compares: "the count of contacts", cadence: "daily" } }, exit: { deletion: "Ask the supplier", export: "A file of contacts", disconnect: "Revoke the grant" }, failure: { stale: ["names"], blocks: ["receipts"], degrades: ["reports"] },
    endpoints: [{ host: "api.example.com", port: 443, protocol: "https" }],
    personal_data: [{ what: "name and email", why: "To send the receipt" }], protection: "OAuth 2.0, TLS 1.3", interface_standards: ["REST, version 3"],
  },
};

/** One wrong value for each field that must not take just anything, and the words the refusal has to name. */
const refusals: readonly (readonly [string, Value, string])[] = [
  ["service", { outage_impact: [{ loss: "No start hour" }] }, "after_hours"],
  ["service", { health_check: { tries: "https://example.com", every_minutes: 0 } }, "every_minutes"],
  ["service", { alert_route: [{ how: "phone call" }] }, "who"],
  ["configuration-item", { data_class: "secret" }, "data_class"],
  ["configuration-item", { sign_in_level: "strong" }, "sign_in_level"],
  ["configuration-item", { capacity_limit: { value: 50 } }, "unit"],
  ["configuration-item", { support_ends: "next spring" }, "support_ends"],
  ["configuration-item", { planned_retirement: { replaced_by: "x" } }, "on"],
  ["configuration-item", { baseline: { version: "4.2" } }, "agreed_on"],
  ["incident", { data_reached: { people: -1 } }, "people"],
  ["incident", { data_lost_hours: -1 }, "data_lost_hours"],
  ["service-request", { access_action: "lend" }, "access_action"],
  ["service-request", { channel: "fax" }, "channel"],
  ["change-request", { downtime_minutes: -5 }, "downtime_minutes"],
  ["architecture-principle", { review_date: "soon" }, "review_date"],
  ["venture-data-model", { entities: [{ id: "customer", name: "Customer", definition: "One", allowed_uses: [{ use: "Newsletter", ground: "why-not" }] }] }, "ground"],
  ["venture-data-model", { entities: [{ id: "customer", name: "Customer", definition: "One", confidentiality: "secret" }] }, "confidentiality"],
  ["connection", { personal_data: [{ what: "email" }] }, "why"],
];

/** Whether a value carries something at a register path such as `entities[].attributes[].origin`. */
const carries = (v: unknown, path: readonly string[]): boolean => {
  if (Array.isArray(v)) return v.some((x) => carries(x, path));
  const [k, ...more] = path;
  return k === undefined ? v !== undefined : typeof v === "object" && v !== null && carries((v as Row)[k], more);
};
/** Two equal values, where a moment written `Z` and one written `+00:00` are the same moment. */
const plain = (v: unknown): unknown => typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v) ? Date.parse(v)
  : Array.isArray(v) ? v.map(plain) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)])) : v;

let bad = 0;
const say = (ok: boolean, words: string, why = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${words}${ok || !why ? "" : `: ${why}`}`); if (!ok) bad++; };

const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const named = [...new Set(register.rows.flatMap((r) => r.contents.flatMap((c) => c.fields)))].flatMap((f) => { const s = splitField(f); return s && samples[s.type] ? [{ f, ...s }] : []; });
const without = named.filter((x) => !carries(samples[x.type], x.path.replaceAll("[]", "").split("."))).map((x) => x.f);
say(without.length === 0, `the records written here carry each of the ${named.length} fields the register names on these ${Object.keys(samples).length} record types`, without.join(", "));

const pg = await startPostgres();
const db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: KEY }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));

/** Where a record begins, for a type whose lifecycle does not let one start in the state its sample is in. */
const BEGINS: Readonly<Record<string, Value>> = { connection: { status: "declared" } };
const write = Effect.fnUntraced(function* (type: string, id: string, value: Value) {
  const r = yield* Records, who = yield* r.connect(KEY), first = BEGINS[type];
  const change = (base: number, v: Value) => r.change(who, { type, id, base, value: v, reads: [], task: "documents-on-tables-test" });
  if (first === undefined) return yield* change(0, value);
  yield* change(0, { ...value, ...first });
  return yield* change(1, value);
});
const query = Effect.fnUntraced(function* (text: string) {
  const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect(KEY);
  return yield* r.as(who, sql.unsafe<Row>(text));
});
const tables = new Map(shapeOfRecords().tables.map((t) => [t.type, t] as const));
const now = (type: string): string => isDated(type) ? "during @> current_date" : "true";

for (const [type, value] of Object.entries(samples)) {
  const table = tables.get(type);
  if (!table) { say(false, `${type} has a table of its own`); continue; }
  const id = String(value["id"]);
  const out = await app.runPromise(Effect.result(write(type, id, value).pipe(Effect.andThen(query(`select to_jsonb(t) as row from ${table.name} t where id = '${id}' and ${now(type)}`)))));
  if (out._tag === "Failure") { say(false, `${type} is accepted and kept`, JSON.stringify(out.failure).slice(0, 400)); continue; }
  const row = (out.success[0]?.["row"] ?? {}) as Row, rest = (row["rest"] ?? {}) as Row;
  const back = (field: string): unknown => { const c = table.columns.find((x) => x.field === field); return c ? row[c.name] : field === "id" ? row["id"] : rest[field]; };
  const lost = Object.keys(value).filter((k) => !isDeepStrictEqual(plain(back(k)), plain(value[k])));
  say(lost.length === 0, `${type}: all ${Object.keys(value).length} fields come back from its own table as they were written`, lost.map((k) => `${k} came back ${JSON.stringify(back(k))}`).join("; "));
}

for (const [n, [type, wrong, names]] of refusals.entries()) {
  const id = `bad-${n}`;
  const out = await app.runPromise(Effect.result(write(type, id, { ...samples[type], id, ...wrong })));
  const words = out._tag === "Failure" ? JSON.stringify(out.failure) : "it was accepted";
  say(out._tag === "Failure" && out.failure._tag === "SchemaInvalid" && words.includes(names), `${type} refuses ${JSON.stringify(wrong).slice(0, 110)}, naming ${names}`, words.slice(0, 300));
}

// The validator does not judge a moment's form, so the table's own column is what refuses this one.
const late = await app.runPromise(Effect.result(write("incident", "bad-moment", { ...samples["incident"], id: "bad-moment", started_at: "this morning" })));
say(late._tag === "Failure" && JSON.stringify(late.failure).includes("22007"), "incident refuses started_at \"this morning\", by the table's column");

// What a document asks of the records, answered in SQL from the fields added for it.
const answers: readonly (readonly [string, string, readonly Row[]])[] = [
  ["which systems lose their supplier's fixes in the next half year", `select id, support_ends::text as ends from ${tables.get("configuration-item")?.name} where support_ends < date '2027-06-30' and ${now("configuration-item")}`, [{ id: "identity-tenant", ends: "2027-03-31" }]],
  ["whose access ends, and when", `select beneficiary, access_ends::text as ends from ${tables.get("service-request")?.name} where access_action = 'grant' and access_ends is not null`, [{ beneficiary: "contractor-1", ends: "2027-02-04" }]],
  ["how long an outage went unnoticed, in minutes", `select id, (extract(epoch from reported_at - started_at) / 60)::int as minutes from ${tables.get("incident")?.name}`, [{ id: "sign-in-down", minutes: 15 }]],
];
for (const [asks, text, want] of answers) {
  const out = await app.runPromise(Effect.result(query(text)));
  say(out._tag === "Success" && isDeepStrictEqual(out.success.map((r) => ({ ...r })), want), `the tables answer: ${asks}`, JSON.stringify(out._tag === "Success" ? out.success : out.failure).slice(0, 300));
}

// The two documents drawn from these records, each naming words that only a field added for it can put on the page.
const pages: readonly (readonly [string, readonly string[]])[] = [
  ["systems-inventory", ["Identity tenant", "test-region", "2027-03-31", "2027-02-28", "Within one working day", "Anybody with a signed agreement", "Customers signing in to the product"]],
  ["data-and-access-policy", ["OAuth 2.0, TLS 1.3", "name and email", "To send the receipt", "Somebody who has paid", "confidential", "aal2", "AES-256 at rest", "contractor-1", "2027-02-04"]],
];
for (const [kind, words] of pages) {
  const out = await app.runPromise(Effect.result(Effect.gen(function* () {
    const r = yield* Records;
    return yield* documentFrom(yield* r.connect(KEY), kind, { at: "2026-12-26T12:00:00Z", business: "Magnanimity" });
  })));
  const lost = out._tag === "Success" ? words.filter((w) => !out.success.markdown.includes(w)) : words;
  say(out._tag === "Success" && lost.length === 0, `${kind} is made from the tables and shows all ${words.length} of the values looked for`, out._tag === "Success" ? `not on the page: ${lost.join(", ")}` : JSON.stringify(out.failure).slice(0, 300));
  if (process.argv.includes("--show") && out._tag === "Success") console.log(out.success.markdown);
}

await app.dispose();
await pg.stop();
if (bad > 0) process.exitCode = 1;
