// What a partner is sent when a document gathers many records (EE-334, EE-303), on a copy of the coaching example: the
// partner program is drafted for Partner A while the business also has a direct sale and a sale Partner B sent. The
// bytes for Partner A never show either, whether or not a person has shared the sale's fields with partners, and they
// say neither which files hold them nor how many there are.
//
//   node packages/naive/src/interfaces/tests/disclose-gathered-test.ts

import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runVenture } from "../../core/effect/run.ts";
import { draft } from "../../router/orchestration/disclose.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const ws = mkdtempSync(join(tmpdir(), "disclose-gathered-"));
const dir = join(ws, "ventures/steadfast");
const PERSON = "p-maya";
const COLUMNS = ["title", "source", "channel", "pipeline_stage"];

const sale = (id: string, title: string, source: string, channel: string): void =>
  writeFileSync(join(dir, `sales/opportunities/${id}.json`), JSON.stringify({ id, title, source, channel, pipeline_stage: "proposal", created: "2026-12-01T00:00:00Z" }));
/** A person shares the fields the document prints with partners. */
const share = (id: string): void =>
  writeFileSync(join(dir, `sales/opportunities/${id}.visibility.json`), JSON.stringify({ fields: Object.fromEntries(COLUMNS.map((f) => [f, { visibility: "partner", approved_by: PERSON, approved_at: "2026-12-01T00:00:00Z" }])) }));
/** The bytes drafted for Partner A now, and their "Referrals so far" section. */
const drafted = async (): Promise<{ all: string; rows: string[] }> => {
  const made = await runVenture(dir, draft(dir, "partner-a", "partner-program", { by: PERSON, audience: "partner" }));
  if (!made) throw new Error("the draft died");
  const all = readFileSync(join(dir, made.artifact), "utf8");
  const section = /## Referrals so far\n([\s\S]*?)(?=\n## |\n---)/.exec(all)?.[1] ?? "";
  return { all, rows: section.split("\n").filter((l) => l.startsWith("| ")).slice(2) };
};

try {
  cpSync(new URL("../../records/examples/coaching", import.meta.url).pathname, ws, { recursive: true });
  const party = await call({ venture: "steadfast", workspace: dir, route: "parties/partner-a", action: "write", input: { id: "partner-a", kind: "organization", name: "Partner A" }, actor: "person", provenance: { agent: { id: PERSON } } });
  expect("Partner A is a party of the business", party.ok, party);

  sale("direct-to-client-one", "Direct sale to Client One", "inbound", "search");
  const one = await drafted();
  sale("client-two-from-partner-b", "Sale to Client Two", "partner", "Partner B");
  const two = await drafted();
  expect("a sale nobody shared is not printed for a partner", !/Client One|Client Two|Partner B/.test(two.all), two.rows);
  expect("the bytes do not name the file of a sale the partner may not see", !/direct-to-client-one|client-two-from-partner-b/.test(two.all), two.all.split("\n").filter((l) => l.includes("sales/opportunities")));
  expect("one more sale the partner may not see does not change the number of rows", one.rows.length === two.rows.length, [one.rows.length, two.rows.length]);

  share("direct-to-client-one");
  share("client-two-from-partner-b");
  const shared = await drafted();
  expect("a direct sale is not a referral, so it is not printed for a partner", !shared.all.includes("Client One"), shared.rows);
  expect("a sale another partner sent is not printed for Partner A", !/Client Two|Partner B/.test(shared.all), shared.rows);
  expect("the file that says who may see a sale is not printed as a sale", !shared.all.includes(".visibility.json") && !shared.rows.some((r) => /^[|\s]+$/.test(r)), shared.rows);
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
