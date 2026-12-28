// The books balance (docs/master/C2-9-finance-apqc-9-0, the derived value `balanced` of kinds/journal-entry.json), on a
// business made with init-venture and through the one door: an entry that stands has equal debits and credits in every
// currency, and a draft may differ.
//
//   node packages/naive/src/engine/kinds/journal-entry-test.ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";

type Answer = { ok: boolean; error?: string; result?: { draft?: boolean } };
type Fields = Record<string, unknown>;

let workspace = "", dir = "";
before(() => {
  workspace = mkdtempSync(join(tmpdir(), "journal-"));
  dir = join(workspace, "v");
  const made = spawnSync(process.execPath, ["packages/naive/src/engine/init-venture.ts", dir, "v"], { encoding: "utf8" });
  assert.equal(made.status, 0, made.stderr);
});
after(() => rmSync(workspace, { recursive: true, force: true }));

const debit = (value: number, currency = "USD"): Fields => ({ account: "hosting", debit: { value, currency } });
const credit = (value: number, currency = "USD"): Fields => ({ account: "bank", credit: { value, currency } });
const entry = (id: string, status: string, lines: Fields[], more: Fields = {}): Fields => ({ id, status, entry_date: "2026-12-01", lines, ...more });
const at = (id: string) => join(dir, "finance/journal", `${id}.json`);
const stored = (id: string): Fields => JSON.parse(readFileSync(at(id), "utf8")) as Fields;
/** Puts an entry on disk past the door: what a business already held before this rule. */
const put = (record: Fields) => { mkdirSync(join(dir, "finance/journal"), { recursive: true }); writeFileSync(at(String(record["id"])), JSON.stringify(record)); };
const write = (record: Fields, actor = "person") =>
  call({ venture: "v", workspace, route: `finance/journal/${String(record["id"])}`, action: "write", actor, input: record }) as Promise<Answer>;
const passes = async (answer: Promise<Answer>) => { const a = await answer; assert.equal(a.ok, true, a.error); return a; };
const refused = async (answer: Promise<Answer>, ...says: RegExp[]) => {
  const a = await answer;
  assert.equal(a.ok, false, "the write went through");
  for (const s of says) assert.match(a.error ?? "", s);
};

test("a founder's command that issues an entry out of balance is told what each side comes to, and a draft may be out of balance", async () => {
  await passes(write(entry("nov", "draft", [debit(100), credit(50)])));
  const input = join(workspace, "nov.json");
  writeFileSync(input, JSON.stringify(entry("nov", "issued", [debit(100), credit(50)])));
  const ran = spawnSync(process.execPath, ["packages/naive/src/interfaces/cli/naive.ts", "finance/journal/nov", "write", "--input", input, "--venture", "v", "--workspace", workspace, "--as", "person"], { encoding: "utf8" });
  assert.equal(ran.status, 1, ran.stdout);
  for (const says of [/nov/, /debits come to 100 USD/, /credits to 50 USD/]) assert.match(ran.stderr, says);
  assert.equal(stored("nov")["status"], "draft");
  await passes(write(entry("nov", "issued", [debit(100), credit(60), credit(40)])));
});

test("a new entry does not start as issued out of balance", async () => {
  await refused(write(entry("fresh", "issued", [debit(100), credit(99.99)])), /debits come to 100 USD/, /credits to 99\.99 USD/);
  assert.equal(existsSync(at("fresh")), false);
});

test("each currency balances by itself, and only the ones that do not are named", async () => {
  await refused(write(entry("two", "issued", [debit(100), credit(100, "EUR")])), /debits come to 100 USD and the credits to 0 USD/, /debits come to 0 EUR and the credits to 100 EUR/);
  const one = await write(entry("two", "issued", [debit(5), credit(5), debit(7, "EUR"), credit(8, "EUR")]));
  assert.equal(one.ok, false);
  assert.doesNotMatch(one.error ?? "", /USD/);
  await passes(write(entry("two", "issued", [debit(5), credit(5), debit(7, "EUR"), credit(7, "EUR")])));
});

test("the two sides are compared as decimals: 0.1 and 0.2 make 0.3, and the smallest difference counts", async () => {
  await refused(write(entry("small", "issued", [debit(0.1), debit(0.2), credit(0.3000000001)])), /credits to 0\.3000000001 USD/);
  await refused(write(entry("small", "issued", [debit(1), debit(1e-9), credit(1)])), /debits come to 1\.000000001 USD/);
  await passes(write(entry("small", "issued", [debit(0.1), debit(0.2), credit(0.3)])));
});

test("an issued, disputed or settled entry is not edited out of balance, by its lines or together with a move", async () => {
  const good = [debit(100), credit(100)], bad = [debit(100), credit(90)];
  await passes(write(entry("stands", "issued", good)));
  await refused(write(entry("stands", "issued", bad)), /credits to 90 USD/);
  await refused(write(entry("stands", "disputed", bad)), /credits to 90 USD/);
  await passes(write(entry("stands", "disputed", good)));
  await refused(write(entry("stands", "disputed", bad)), /credits to 90 USD/);
  put(entry("closed", "settled", good));
  await refused(write(entry("closed", "settled", bad)), /credits to 90 USD/);
  assert.deepEqual(stored("closed")["lines"], good);
  await passes(write(entry("stands", "disputed", [debit(80), credit(80)])));
});

test("an entry already issued out of balance still reads, takes a memo and can be voided or put right, and its lines do not move to another imbalance", async () => {
  const old = [debit(100), credit(50)];
  put(entry("old", "issued", old));
  const read = await call({ venture: "v", workspace, route: "finance/journal/old", action: "read", actor: "person" }) as { ok: boolean };
  assert.equal(read.ok, true);
  await passes(write(entry("old", "issued", old, { memo: "Checked" })));
  await refused(write(entry("old", "issued", [debit(100), credit(60)])), /credits to 60 USD/);
  await passes(write(entry("old", "issued", [debit(100), credit(100)])));
  put(entry("older", "issued", old));
  await passes(write(entry("older", "void", old)));
});

test("an agent never moves an entry itself, and one that does not balance is refused and never waits as a draft", async () => {
  await passes(write(entry("agents", "issued", [debit(10), credit(10)])));
  const held = await passes(write(entry("agents", "disputed", [debit(10), credit(10)]), "agent"));
  assert.equal(held.result?.draft, true);
  assert.equal(stored("agents")["status"], "issued");
  await refused(write(entry("agent-new", "issued", [debit(10), credit(9)]), "agent"), /credits to 9 USD/);
});
