// Leaving draft at the door (EE-496; B7 record-draft.md, condition DR-8), on a business made with init-venture: a person
// approves a policy whose stored draft has gaps.
//
//   node packages/naive/src/router/leave-draft-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "./router.ts";

type Answer = { ok: boolean; error?: string; gate_rule?: string };
const file = "legal/policies/refunds.json";
const draft = { id: "refunds", title: "Refunds", status: "draft" };
const whole = {
  ...draft, topic: "pricing", purpose: "Say when money goes back", scope: "Every sale", owner: "founder",
  rules: [{ id: "window", text: "A refund is given within 30 days" }], effective_from: "2027-01-01", review_date: "2028-01-01",
};

/** Runs `use` on a business whose one policy is stored as `stored`, and gives it the write and the read of that policy. */
const withPolicy = async (stored: unknown, use: (write: (input: unknown) => Promise<Answer>, read: () => unknown) => Promise<void>) => {
  const workspace = mkdtempSync(join(tmpdir(), "leave-draft-"));
  try {
    const dir = join(workspace, "v");
    const made = spawnSync(process.execPath, ["packages/naive/src/engine/init-venture.ts", dir, "v"], { encoding: "utf8" });
    assert.equal(made.status, 0, made.stderr);
    mkdirSync(join(dir, "legal/policies"), { recursive: true });
    writeFileSync(join(dir, file), JSON.stringify(stored));
    await use(
      (input) => call({ venture: "v", workspace, route: "legal/policies/refunds", action: "write", actor: "person", input }) as Promise<Answer>,
      () => JSON.parse(readFileSync(join(dir, file), "utf8")) as unknown,
    );
  } finally { rmSync(workspace, { recursive: true, force: true }); }
};

test("a person who approves a draft with gaps is refused, told each field still to fill, and nothing is written", () => withPolicy(draft, async (write, read) => {
  const { rules: _rules, owner: _owner, ...most } = whole;
  const r = await write({ ...most, status: "approved" });
  assert.equal(r.ok, false);
  assert.equal(r.gate_rule, "draft-incomplete", JSON.stringify(r));
  assert.match(r.error ?? "", /still to fill: owner, rules\n/);
  assert.deepEqual(read(), draft);
}));
test("a live policy that loses a field is refused by its schema and is not called a draft", () => withPolicy({ ...whole, status: "approved" }, async (write, read) => {
  const { rules: _rules, ...most } = whole;
  const r = await write({ ...most, status: "approved" });
  assert.equal(r.ok, false);
  assert.equal(r.gate_rule, undefined);
  assert.match(r.error ?? "", /'rules' is a required property/);
  assert.deepEqual(read(), { ...whole, status: "approved" });
}));
test("a complete draft is not stopped by this rule", () => withPolicy(draft, async (write, read) => {
  const r = await write(whole);
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal((read() as { owner: string }).owner, "founder");
}));
