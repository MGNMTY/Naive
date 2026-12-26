// Tests packages/naive/src/records/storage-needs.ts, the three store modules and check-storage-needs.ts (EE-486,
// docs/master/B7-ownership-and-master-records/storage-needs.md): one group of cases per condition SN-1, SN-2, SN-3,
// SN-8 and SN-9, then the real record type modules and the real list of types that state no need.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { recordType } from "./record-type.ts";
import { fits, needsOf, store, togetherProblems, UNSTATED, unstatedProblems, type DeclaredNeeds, type NeedsOf, type Unmet } from "./storage-needs.ts";
import { BusinessFolder } from "./stores/business-folder.store.ts";
import { FileStore } from "./stores/file-store.store.ts";
import { HostedBox } from "./stores/hosted-box.store.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };
const show = (u: unknown) => JSON.stringify(u, (_k, v: unknown) => (typeof v === "function" ? "[thunk]" : v));
const ids = (ts: readonly NeedsOf[] | undefined) => (ts ?? []).map((t) => t.id).join(",");
const made = (id: string, data: string | null, needs?: DeclaredNeeds) =>
  recordType<{ id: string }>()({ id, function: null, data, route: null, paths: [], schema: `${id}.schema.json`, ...(needs ? { needs } : {}) });

// SN-1: a record type with a category that declares no need takes its category's defaults.
const customer = made("customer", "master");
const glossary = made("glossary", "reference");
const ticket = made("ticket", "transactional");
const c = needsOf(customer);
expect("SN-1: a master type that declares nothing needs few records, nothing together and no numbering", c !== null && c.volume === "few" && c.together.length === 0 && c.numbering === "none", show(c));
expect("SN-1: a reference type that declares nothing needs few records", needsOf(glossary)?.volume === "few", show(needsOf(glossary)));
expect("SN-1: a transactional type that declares nothing needs many records", needsOf(ticket)?.volume === "many" && needsOf(ticket)?.numbering === "none" && needsOf(ticket)?.together.length === 0, show(needsOf(ticket)));
const bulk = made("bulk", "master", { volume: "stream" });
expect("SN-1: a declared volume replaces the default and the two needs it leaves out stay default", needsOf(bulk)?.volume === "stream" && needsOf(bulk)?.numbering === "none" && needsOf(bulk)?.together.length === 0, show(needsOf(bulk)));
const invoice = made("invoice", "transactional", { numbering: "gapless", together: () => [payment] });
const payment = made("payment", "transactional", { together: () => [invoice] });
expect("SN-1: a declared numbering and together are kept, with the volume default", needsOf(invoice)?.numbering === "gapless" && ids(needsOf(invoice)?.together) === "payment" && needsOf(invoice)?.volume === "many", show(needsOf(invoice)));
expect("SN-1: together names the record types themselves, the handles imported", needsOf(payment)?.together[0] === invoice);

// SN-2: a record type with no category states no need and is listed; the list only shrinks.
const loose = made("loose", null);
const summary = made("summary", "derived");
expect("SN-2: a type with no category has no needs and gets no default", needsOf(loose) === null);
expect("SN-2: a type with no category that declares needs still states none", needsOf(made("loose-declared", null, { volume: "few" })) === null);
expect("SN-2: a derived type, for which the page gives no default, states no need", needsOf(summary) === null);
expect("SN-2: the types that state no need and the list agree", unstatedProblems([customer, loose, summary], ["loose", "summary"]).length === 0, show(unstatedProblems([customer, loose, summary], ["loose", "summary"])));
const unlisted = unstatedProblems([customer, loose], []);
expect("SN-2: a type with no stated need that is not listed fails, by name", unlisted.length === 1 && unlisted[0]!.includes("loose"), show(unlisted));
const stale = unstatedProblems([customer, loose], ["loose", "customer"]);
expect("SN-2: a listed type that now states its needs fails, so it comes off the list", stale.length === 1 && stale[0]!.includes("customer"), show(stale));
const gone = unstatedProblems([loose], ["loose", "removed"]);
expect("SN-2: a listed id with no record type fails", gone.length === 1 && gone[0]!.includes("removed"), show(gone));

// SN-3: a store that does not meet one of a type's needs gets every unmet need named, never "fits".
expect("SN-3: the store values are the page's table: the business folder at rest", show(BusinessFolder) === show({ id: "business-folder", provides: { volume: "many", together: false, numbering: "unique", lookup: "scan", largeContent: true, erasable: false }, takesWrites: false }), show(BusinessFolder));
expect("SN-3: the store values are the page's table: the file store the code has today", show(FileStore) === show({ id: "file-store", provides: { volume: "many", together: false, numbering: "unique", lookup: "scan", largeContent: true, erasable: false }, takesWrites: true }), show(FileStore));
expect("SN-3: the store values are the page's table: the hosted box", show(HostedBox) === show({ id: "hosted-box", provides: { volume: "stream", together: true, numbering: "gapless", lookup: "indexed", largeContent: true, erasable: true }, takesWrites: true }), show(HostedBox));
const described = readFileSync(new URL("./stores/hosted-box.store.ts", import.meta.url), "utf8");
expect("SN-3: the hosted box is described as the page's table describes it, in Neon Postgres (EE-546)", /Neon Postgres/.test(described) && !/Durable Object|SQLite/.test(described), described.slice(0, 300));
expect("SN-3: a master type with the defaults fits the folder and the file store", fits(customer, BusinessFolder) === "fits" && fits(customer, FileStore) === "fits");
expect("SN-3: a transactional type with the defaults fits the file store", fits(ticket, FileStore) === "fits");
expect("SN-3: every type with stated needs fits the hosted box", [customer, glossary, ticket, bulk, invoice, payment].every((t) => fits(t, HostedBox) === "fits"));
const streamed = fits(bulk, FileStore);
expect("SN-3: a stream does not fit a store of many, and the answer says so", Array.isArray(streamed) && show(streamed) === show([{ need: "volume", needs: "stream", provides: "many" }]), show(streamed));
const paid = fits(payment, FileStore);
expect("SN-3: a payment that changes with its invoice does not fit a store that writes one file at a time", Array.isArray(paid) && paid.length === 1 && paid[0]!.need === "together" && ids((paid[0] as Extract<Unmet, { need: "together" }>).needs) === "invoice", show(paid));
const invoiced = fits(invoice, FileStore);
expect("SN-3: every unmet need is named, in the order volume, together, numbering", Array.isArray(invoiced) && invoiced.map((u) => u.need).join() === "together,numbering" && show(invoiced[1]) === show({ need: "numbering", needs: "gapless", provides: "unique" }), show(invoiced));
const all = fits(made("all", "master", { volume: "stream", numbering: "gapless", together: () => [customer] }), BusinessFolder);
expect("SN-3: a type that needs more on all three gets three unmet needs", Array.isArray(all) && all.map((u) => u.need).join() === "volume,together,numbering", show(all));
const unique = store({ id: "unique-only", provides: { volume: "stream", together: true, numbering: "unique", lookup: "scan", largeContent: false, erasable: false }, takesWrites: true });
expect("SN-3: unique numbering is not gapless", Array.isArray(fits(invoice, unique)) && fits(made("numbered", "master", { numbering: "unique" }), unique) === "fits");
expect("SN-3: a type that states no need gets no comparison", fits(loose, HostedBox) === UNSTATED && fits(summary, FileStore) === UNSTATED);

// SN-8: together is symmetric.
expect("SN-8: two types that name each other pass", togetherProblems([invoice, payment, customer]).length === 0, show(togetherProblems([invoice, payment, customer])));
const line = made("journal-line", "transactional");
const entry = made("journal-entry", "transactional", { together: () => [line] });
const oneWay = togetherProblems([entry, line]);
expect("SN-8: a type named under together that does not name it back fails, naming both", oneWay.length === 1 && oneWay[0]!.includes("journal-entry") && oneWay[0]!.includes("journal-line"), show(oneWay));
const third = made("third", "master", { together: () => [made("other", "master")] });
const elsewhere = made("elsewhere", "master", { together: () => [third] });
expect("SN-8: a type that names a third type instead fails", togetherProblems([elsewhere, third]).some((p) => p.includes("elsewhere") && p.includes("third")), show(togetherProblems([elsewhere, third])));

// SN-9: the answer is the same when asked twice, and nothing is written.
const before = show([invoice, payment, FileStore, HostedBox]);
const first = fits(invoice, FileStore);
const second = fits(invoice, FileStore);
expect("SN-9: asking twice for the same type and store gives the same answer", show(first) === show(second));
expect("SN-9: asking writes nothing to the type or the store", show([invoice, payment, FileStore, HostedBox]) === before);
const frozen = Object.freeze({ ...made("frozen", "master", { volume: "stream" }) });
let threw = false;
try { fits(frozen, Object.freeze({ ...FileStore, provides: Object.freeze({ ...FileStore.provides }) })); needsOf(frozen); } catch { threw = true; }
expect("SN-9: the answer comes from frozen inputs", !threw);

// The real modules.
const here = new URL(".", import.meta.url).pathname;
const modules = readdirSync(join(here, "types")).filter((f) => f.endsWith(".record.ts"));
const real: NeedsOf[] = [];
for (const f of modules) {
  const mod = (await import(join(here, "types", f))) as Record<string, unknown>;
  for (const v of Object.values(mod)) if (typeof v === "object" && v !== null && "schema" in v && "data" in v) real.push(v as unknown as NeedsOf);
}
const listed = (JSON.parse(readFileSync(join(here, "storage-needs-unstated.json"), "utf8")) as { says: string; types: string[] }).types;
expect("real: every record type module gives one handle", real.length === modules.length && real.length > 200, `${real.length} of ${modules.length}`);
expect("real: the types that state no need are exactly the listed ones (SN-2)", unstatedProblems(real, listed).length === 0, show(unstatedProblems(real, listed)));
expect("real: every together is named back (SN-8)", togetherProblems(real).length === 0, show(togetherProblems(real)));
expect("real: every type with a category the page gives a default states its needs (SN-1)", real.filter((t) => t.data === "master" || t.data === "reference" || t.data === "transactional").every((t) => needsOf(t) !== null));
const atRest = real.filter((t) => (t.data === "master" || t.data === "reference") && t.needs === undefined);
expect("real: every master and reference type with no declared need fits a business folder", atRest.length > 0 && atRest.every((t) => fits(t, BusinessFolder) === "fits"), atRest.filter((t) => fits(t, BusinessFolder) !== "fits").map((t) => t.id).join(" "));
expect("real: every type that states a need fits the hosted box or names what it lacks", real.every((t) => { const a = fits(t, HostedBox); return a === "fits" || a === UNSTATED || (Array.isArray(a) && a.length > 0); }));

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("storage-needs: all passed");
