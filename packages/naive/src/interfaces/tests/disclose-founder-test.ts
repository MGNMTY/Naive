#!/usr/bin/env node
// A document sent to somebody outside the business is never marked for the founder (EE-334, EE-303). A copy for the
// founder shows internal fields, so naive disclose refuses to draft one for a party, says why and names the audiences
// that may be used. One drafted or approved before this rule is refused at the next step and can still be withdrawn.
//
//   node --test packages/naive/src/interfaces/tests/disclose-founder-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "disclose-founder-"));
const dir = join(ws, "v");
const LOG = "governance/disclosures";
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("MENTURA_")));

type Row = Record<string, unknown>;
const node = (...args: string[]) => spawnSync(process.execPath, args, { encoding: "utf8", env });
const put = (path: string, value: unknown): void => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(value, null, 2)); };
const row = (id: string): Row => JSON.parse(readFileSync(join(dir, LOG, `${id}.json`), "utf8")) as Row;
const logged = (): string[] => (existsSync(join(dir, LOG)) ? readdirSync(join(dir, LOG)).filter((f) => f.endsWith(".json")) : []);
/** `naive disclose` as a person types it: whether it went through, and everything it printed. */
const disclose = (...args: string[]): { ok: boolean; says: string } => {
  const r = node(join(src, "interfaces/cli/naive.ts"), "disclose", ...args, "--venture", dir);
  return { ok: r.status === 0, says: `${r.stdout}${r.stderr}` };
};

before(() => {
  const init = node(join(src, "engine/init-venture.ts"), dir, "v");
  assert.equal(init.status, 0, init.stderr);
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "torian", name: "Torian", role: "founder" }] });
  put("parties/acme.json", { id: "acme", kind: "organization", name: "Acme" });
});
beforeEach(() => rmSync(join(dir, LOG), { recursive: true, force: true }));
after(() => rmSync(ws, { recursive: true, force: true }));

/** Refused for the founder's mark, with the audiences that may be used in the answer. */
const refused = (got: { ok: boolean; says: string }, may: RegExp): void => {
  assert.equal(got.ok, false, got.says);
  assert.match(got.says, /marked for the founder/);
  assert.match(got.says, /internal/);
  assert.match(got.says, may);
};

test("a document for a party marked for the founder is refused, and the answer names the audiences that may be used", () => {
  refused(disclose("draft", "acme", "business-plan", "--audience", "founder", "--by", "torian"), /--audience.*investor, partner/);
  assert.deepEqual(logged(), []);
});

test("a kind written for the founder first is refused when no audience is named", () => {
  refused(disclose("draft", "acme", "business-plan", "--by", "torian"), /--audience.*investor, partner/);
  assert.deepEqual(logged(), []);
});

test("a kind written for nobody outside the business says so", () => {
  refused(disclose("draft", "acme", "budget", "--by", "torian"), /not written for anyone outside the business/);
  assert.deepEqual(logged(), []);
});

test("the same document is drafted, approved and sent for an audience outside the business", () => {
  const made = disclose("draft", "acme", "business-plan", "--audience", "investor", "--by", "torian");
  assert.ok(made.ok, made.says);
  for (const step of ["approve", "sent"]) {
    const got = disclose(step, "acme-business-plan-1", "--by", "torian");
    assert.ok(got.ok, got.says);
  }
  assert.equal(row("acme-business-plan-1")["audience"], "investor");
  assert.equal(row("acme-business-plan-1")["status"], "delivered");
});

test("one marked for the founder before the rule is not approved or sent, and a person withdraws it", () => {
  const made = disclose("draft", "acme", "business-plan", "--audience", "investor", "--by", "torian");
  assert.ok(made.ok, made.says);
  const id = "acme-business-plan-1";
  const old = { ...row(id), audience: "founder" };
  const approved = { ...old, status: "approved", approved_by: "torian", approved_at: "2026-12-01T00:00:00.000Z" };
  for (const [step, was] of [["approve", old], ["sent", approved]] as const) {
    put(`${LOG}/${id}.json`, was);
    refused(disclose(step, id, "--by", "torian"), /investor, partner/);
    assert.deepEqual(row(id), was);
  }
  const gone = disclose("withdraw", id, "--by", "torian");
  assert.ok(gone.ok, gone.says);
  assert.equal(row(id)["status"], "withdrawn");
});
