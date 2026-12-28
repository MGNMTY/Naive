// Never overpaid (docs/master/C2-9-finance-apqc-9-0, condition FN-1; the TLC-checked InvoicePayment.tla and its bug path
// InvoicePaymentNaive.cfg), on a business made with init-venture and through the one door: what is approved plus what is
// paid against one bill never passes what the bill owes, whoever writes and whichever field they change.
//
//   node packages/naive/src/engine/kinds/payment-test.ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";

type Answer = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean; written?: string } };
type Fields = Record<string, unknown>;
const NAIVE = "packages/naive/src/interfaces/cli/naive.ts";
const usd = (value: number, currency = "USD") => ({ value, currency });

let workspace = "", dir = "";
before(() => {
  workspace = mkdtempSync(join(tmpdir(), "payment-"));
  dir = join(workspace, "v");
  const made = spawnSync(process.execPath, ["packages/naive/src/engine/init-venture.ts", dir, "v"], { encoding: "utf8" });
  assert.equal(made.status, 0, made.stderr);
});
after(() => rmSync(workspace, { recursive: true, force: true }));

const bill = (id: string, owes = usd(100), more: Fields = {}): Fields => ({
  id, status: "issued", direction: "received", issue_date: "2026-12-01", currency: owes.currency,
  lines: [{ description: "Hosting", line_amount: owes }], payable_amount: owes, ...more,
});
const payment = (id: string, invoice: string | undefined, amount: Fields, status: string, more: Fields = {}): Fields =>
  ({ id, status, direction: "outgoing", amount, ...(invoice === undefined ? {} : { invoice }), ...more });
const paymentFile = (id: string) => join(dir, "finance/payments", `${id}.json`);
const stored = (id: string): Fields => JSON.parse(readFileSync(paymentFile(id), "utf8")) as Fields;
/** Puts a record on disk past the door: what a business already held before this rule, or what a sync left there. */
const put = (route: string, id: string, value: unknown) => {
  mkdirSync(join(dir, route), { recursive: true });
  writeFileSync(join(dir, route, `${id}.json`), typeof value === "string" ? value : JSON.stringify(value));
};
const write = (route: string, record: Fields, actor = "person") =>
  call({ venture: "v", workspace, route: `${route}/${String(record["id"])}`, action: "write", actor, input: record }) as Promise<Answer>;
const pay = (record: Fields, actor?: string) => write("finance/payments", record, actor);
const passes = async (answer: Promise<Answer>) => { const a = await answer; assert.equal(a.ok, true, a.error); return a; };
const refused = async (answer: Promise<Answer>, ...says: RegExp[]) => {
  const a = await answer;
  assert.equal(a.ok, false, "the write went through");
  for (const s of says) assert.match(a.error ?? "", s);
};
const naive = (...args: string[]) => [NAIVE, ...args, "--venture", "v", "--workspace", workspace, "--as", "person"];
const input = (record: Fields) => { const at = join(workspace, `${String(record["id"])}-input.json`); writeFileSync(at, JSON.stringify(record)); return at; };

test("a founder who records one bill as paid twice, by two commands, is told which bill, what it owes, what paid it and what is left", () => {
  const run = (route: string, record: Fields) => spawnSync(process.execPath, naive(`${route}/${String(record["id"])}`, "write", "--input", input(record)), { encoding: "utf8" });
  const made = run("finance/invoices", bill("hosting-nov"));
  assert.equal(made.status, 0, made.stderr);
  const first = run("finance/payments", payment("nov-card", "hosting-nov", usd(100), "fulfilled"));
  assert.equal(first.status, 0, first.stderr);
  const second = run("finance/payments", payment("nov-transfer", "hosting-nov", usd(100), "fulfilled"));
  assert.equal(second.status, 1, second.stdout);
  for (const says of [/nov-transfer/, /bill hosting-nov/, /for 100 USD/, /nov-card \(100 USD, paid\)/, /left to pay: 0 USD/i]) assert.match(second.stderr, says);
  assert.equal(existsSync(paymentFile("nov-transfer")), false);
});

test("an approval counts what is approved and not yet paid, not only what is paid (InvoicePaymentNaive.cfg)", async () => {
  await passes(write("finance/invoices", bill("naive-cfg", usd(2))));
  for (const id of ["cfg-1", "cfg-2", "cfg-3"]) await passes(pay(payment(id, "naive-cfg", usd(1), "draft")));
  for (const id of ["cfg-1", "cfg-2", "cfg-3"]) await passes(pay(payment(id, "naive-cfg", usd(1), "submitted")));
  await passes(pay(payment("cfg-1", "naive-cfg", usd(1), "approved")));
  await passes(pay(payment("cfg-1", "naive-cfg", usd(1), "fulfilled")));
  await passes(pay(payment("cfg-2", "naive-cfg", usd(1), "approved")));
  await refused(pay(payment("cfg-3", "naive-cfg", usd(1), "approved")), /cfg-1 \(1 USD, paid\)/, /cfg-2 \(1 USD, approved\)/);
  assert.equal(stored("cfg-3")["status"], "submitted");
  await passes(pay(payment("cfg-2", "naive-cfg", usd(1), "fulfilled")));
});

test("a bill is paid in parts up to what it owes, and one cent more is refused", async () => {
  await passes(write("finance/invoices", bill("parts", usd(0.3))));
  await passes(pay(payment("part-1", "parts", usd(0.1), "fulfilled")));
  await refused(pay(payment("part-2", "parts", usd(0.21), "approved")), /left to pay: 0\.2 USD/i);
  await passes(pay(payment("part-2", "parts", usd(0.2), "approved")));
  await refused(pay(payment("part-3", "parts", usd(0.01), "approved")), /left to pay: 0 USD/i);
});

test("money coming in against an invoice the business issued is counted the same way", async () => {
  await passes(write("finance/invoices", bill("to-acme", usd(100), { direction: "issued" })));
  await passes(pay(payment("acme-1", "to-acme", usd(100), "fulfilled", { direction: "incoming" })));
  await refused(pay(payment("acme-2", "to-acme", usd(100), "fulfilled", { direction: "incoming" })), /invoice to-acme/);
});

test("marking a payment as paid counts the others too, and cancelling one of them is the way on", async () => {
  put("finance/invoices", "older", bill("older"));
  put("finance/payments", "older-1", payment("older-1", "older", usd(100), "approved"));
  put("finance/payments", "older-2", payment("older-2", "older", usd(100), "approved"));
  await refused(pay(payment("older-1", "older", usd(100), "fulfilled")), /older-2 \(100 USD, approved\)/, /cancel/);
  await passes(pay(payment("older-2", "older", usd(100), "cancelled")));
  await passes(pay(payment("older-1", "older", usd(100), "fulfilled")));
});

test("rejected and cancelled payments are not counted, and the ones that stand are", async () => {
  await passes(write("finance/invoices", bill("returned")));
  await passes(pay(payment("returned-1", "returned", usd(100), "approved")));
  await passes(pay(payment("returned-1", "returned", usd(100), "cancelled")));
  await passes(pay(payment("returned-2", "returned", usd(100), "submitted")));
  await passes(pay(payment("returned-2", "returned", usd(100), "rejected")));
  await passes(pay(payment("returned-3", "returned", usd(100), "approved")));
  await refused(pay(payment("returned-4", "returned", usd(100), "approved")), /returned-3/);
});

test("a refund and a reclaim are recorded as before, and give no room for a second payment", async () => {
  await passes(write("finance/invoices", bill("refunded")));
  await passes(pay(payment("refunded-1", "refunded", usd(100), "fulfilled")));
  await passes(pay(payment("refunded-back", "refunded", usd(100), "fulfilled", { kind: "refund", direction: "incoming" })));
  await passes(pay(payment("refunded-tax", "refunded", usd(20), "fulfilled", { kind: "reclaim", direction: "incoming" })));
  await refused(pay(payment("refunded-2", "refunded", usd(100), "fulfilled")), /refunded-1/);
});

test("editing an approved payment never takes the bill past what it owes: its amount, its bill or its kind", async () => {
  await passes(write("finance/invoices", bill("edited")));
  await passes(write("finance/invoices", bill("roomy")));
  await passes(pay(payment("edit-1", "edited", usd(60), "approved")));
  await passes(pay(payment("edit-2", "edited", usd(40), "approved")));
  await refused(pay(payment("edit-2", "edited", usd(41), "approved")), /bill edited/);
  await refused(pay(payment("edit-2", "edited", usd(41), "fulfilled")), /bill edited/);
  await passes(pay(payment("edit-3", "roomy", usd(50), "approved")));
  await refused(pay(payment("edit-3", "edited", usd(50), "approved")), /bill edited/);
  await passes(pay(payment("edit-4", undefined, usd(50), "approved")));
  await refused(pay(payment("edit-4", "edited", usd(50), "approved")), /bill edited/);
  await passes(pay(payment("edit-5", "edited", usd(50), "approved", { kind: "refund" })));
  await refused(pay(payment("edit-5", "edited", usd(50), "approved")), /bill edited/);
  await passes(pay(payment("edit-2", "edited", usd(40), "approved", { remittance_information: "INV 7" })));
});

test("a payment already on file under another name's id is still counted", async () => {
  await passes(write("finance/invoices", bill("same-id")));
  await passes(pay(payment("same-1", "same-id", usd(100), "approved")));
  await refused(call({ venture: "v", workspace, route: "finance/payments/same-2", action: "write", actor: "person", input: payment("same-1", "same-id", usd(100), "approved") }) as Promise<Answer>, /same-1/);
});

test("a payment is approved only against a bill that is issued, and never paid against a draft or a void one", async () => {
  for (const status of ["draft", "void", "disputed"]) {
    put("finance/invoices", `bill-${status}`, bill(`bill-${status}`, usd(100), { status }));
    await refused(pay(payment(`on-${status}`, `bill-${status}`, usd(10), "approved")), new RegExp(`bill bill-${status} is ${status}`));
    assert.equal(existsSync(paymentFile(`on-${status}`)), false);
    put("finance/payments", `was-${status}`, payment(`was-${status}`, `bill-${status}`, usd(10), "approved"));
  }
  await refused(pay(payment("was-draft", "bill-draft", usd(10), "fulfilled")), /is draft/);
  await refused(pay(payment("was-void", "bill-void", usd(10), "fulfilled")), /is void/);
  await passes(pay(payment("was-disputed", "bill-disputed", usd(10), "fulfilled")));
});

test("a payment in another currency passes while its bill is still owed, and never once nothing is left", async () => {
  await passes(write("finance/invoices", bill("abroad")));
  await passes(pay(payment("abroad-1", "abroad", usd(50, "EUR"), "approved")));
  await passes(pay(payment("abroad-2", "abroad", usd(100), "fulfilled")));
  await refused(pay(payment("abroad-3", "abroad", usd(1, "EUR"), "approved")), /abroad-2/);
});

test("an agent never moves a payment itself, is refused one that does not fit, and its draft is judged again when a person accepts it", async () => {
  await passes(write("finance/invoices", bill("agents")));
  await passes(pay(payment("agent-1", "agents", usd(100), "submitted")));
  const held = await passes(pay(payment("agent-1", "agents", usd(100), "approved"), "agent"));
  assert.equal(held.result?.draft, true);
  assert.equal(stored("agent-1")["status"], "submitted");
  await passes(pay(payment("agent-2", "agents", usd(100), "approved")));
  await refused(pay(payment("agent-3", "agents", usd(100), "approved"), "agent"), /agent-2/);
  const accepted = spawnSync(process.execPath, [NAIVE, "accept", "finance/payments/agent-1", "--venture", "v", "--workspace", workspace, "--by", "founder"], { encoding: "utf8" });
  assert.notEqual(accepted.status, 0, accepted.stdout);
  assert.match(accepted.stderr, /agent-2 \(100 USD, approved\)/);
  assert.equal(stored("agent-1")["status"], "submitted");
});

test("a payment that cannot be read stops an approval, because nobody can say what it already paid", async () => {
  await passes(write("finance/invoices", bill("unread")));
  put("finance/payments", "broken", "{");
  try { await refused(pay(payment("unread-1", "unread", usd(1), "approved")), /finance\/payments\/broken\.json/); }
  finally { rmSync(paymentFile("broken")); }
});

test("of two approvals at once, one passes: in one process and in two", async () => {
  const pair = async (id: string) => {
    await passes(write("finance/invoices", bill(id)));
    for (const n of [1, 2]) await passes(pay(payment(`${id}-${n}`, id, usd(100), "submitted")));
    return [1, 2].map((n) => payment(`${id}-${n}`, id, usd(100), "approved"));
  };
  for (const id of ["race-a", "race-b", "race-c"]) {
    const both = await Promise.all((await pair(id)).map((p) => pay(p)));
    assert.equal(both.filter((a) => a.ok).length, 1, JSON.stringify(both));
  }
  const codes = await Promise.all((await pair("race-d")).map((p) => new Promise<number | null>((done) => {
    spawn(process.execPath, naive(`finance/payments/${String(p["id"])}`, "write", "--input", input(p)), { stdio: "ignore" }).on("close", done);
  })));
  assert.deepEqual([...codes].sort(), [0, 1]);
});
