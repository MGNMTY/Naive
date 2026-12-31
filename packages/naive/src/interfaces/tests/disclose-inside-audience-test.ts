#!/usr/bin/env node
// A document sent to somebody outside the business is never marked for a reader inside it (EE-303, EE-334): not for the
// founder, and not for the team, an employee or the board, whose copies show internal fields as the founder's does.
// Which audiences those are is read from the audience catalog, by their clearance.
//
//   node --test packages/naive/src/interfaces/tests/disclose-inside-audience-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "disclose-inside-"));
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

/** The audiences cleared for internal fields, as the catalog has them. */
const INSIDE = (JSON.parse(readFileSync(join(src, "functions/audiences.json"), "utf8")) as { audiences: { id: string; clearance: string }[] }).audiences
  .filter((a) => a.clearance === "internal").map((a) => a.id);

/** Refused for the mark of a reader inside the business, with the audiences that may be used in the answer. */
const refused = (got: { ok: boolean; says: string }, inside: string, may: RegExp): void => {
  assert.equal(got.ok, false, got.says);
  assert.match(got.says, new RegExp(`marked for the ${inside}`));
  assert.match(got.says, /internal/);
  assert.match(got.says, may);
};

test("the audiences cleared for internal fields are the founder, the team, an employee and the board", () => {
  assert.deepEqual([...INSIDE].sort(), ["board", "employee", "founder", "team"]);
});

for (const inside of INSIDE) test(`a document for a party marked for the ${inside} is refused, and nothing is written`, () => {
  refused(disclose("draft", "acme", "business-plan", "--audience", inside, "--by", "torian"), inside, /--audience.*investor, partner/);
  assert.deepEqual(logged(), []);
});

test("a kind written for the team or the board first is refused when no audience is named", () => {
  refused(disclose("draft", "acme", "brand-guide", "--by", "torian"), "team", /--audience.*partner/);
  refused(disclose("draft", "acme", "board-update", "--by", "torian"), "board", /--audience.*investor/);
  assert.deepEqual(logged(), []);
});

test("a kind written for the team alone says that it is for nobody outside the business", () => {
  refused(disclose("draft", "acme", "test-plan", "--by", "torian"), "team", /not written for anyone outside the business/);
  assert.deepEqual(logged(), []);
});

test("one marked for a reader inside before the rule is not approved or sent, and a person withdraws it", () => {
  for (const inside of INSIDE) {
    rmSync(join(dir, LOG), { recursive: true, force: true });
    const made = disclose("draft", "acme", "business-plan", "--audience", "investor", "--by", "torian");
    assert.ok(made.ok, made.says);
    const id = "acme-business-plan-1";
    const old = { ...row(id), audience: inside };
    const approved = { ...old, status: "approved", approved_by: "torian", approved_at: "2026-12-01T00:00:00.000Z" };
    for (const [step, was] of [["approve", old], ["sent", approved]] as const) {
      put(`${LOG}/${id}.json`, was);
      refused(disclose(step, id, "--by", "torian"), inside, /investor, partner/);
      assert.deepEqual(row(id), was);
    }
    const gone = disclose("withdraw", id, "--by", "torian");
    assert.ok(gone.ok, gone.says);
    assert.equal(row(id)["status"], "withdrawn");
  }
});

test("the same document still goes to an investor", () => {
  for (const args of [["draft", "acme", "business-plan", "--audience", "investor"], ["approve", "acme-business-plan-1"], ["sent", "acme-business-plan-1"]]) {
    const got = disclose(...args, "--by", "torian");
    assert.ok(got.ok, got.says);
  }
  assert.equal(row("acme-business-plan-1")["status"], "delivered");
});
