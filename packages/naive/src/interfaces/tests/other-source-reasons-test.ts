// What holds an agent's write in another source is named as it is at home (EE-054, EE-264, EE-749). The real router, on a
// business that keeps its products and version scopes in another folder, where a write lands at once: an open decision
// that fails closed holds the record it decides, and committing a version is a person's. Each refusal names its own
// reason, nothing is written, and the same write goes through once the reason is gone or a person makes it.
//
//   node packages/naive/src/interfaces/tests/other-source-reasons-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import type { Answer } from "../../router/router.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });
const agent = { actor: "agent", actor_id: "products-agent" }, maya = { actor: "person", actor_id: "maya" };
const KILN = { id: "kiln", name: "Kiln", description: "A small kiln" };
const CUT = { id: "1-0-0", version: "1.0.0", product: "kiln", vision: { statement: "One kiln, ready to fire." }, includes: [{ kind: "capability", id: "firing" }], status: "proposed" };

const business = (records: Record<string, string>) => {
  const ws = mkdtempSync(join(tmpdir(), "other-source-reasons-")), dir = join(ws, "ventures/acme");
  folders.push(ws);
  const put = (f: string, v: unknown): void => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { people: [{ id: "maya", name: "Maya" }] });
  mkdirSync(join(ws, "shared"), { recursive: true });
  put("knowledge/sources.json", { sources: [{ id: "shared", connector: "filesystem", root: "../../shared", writes: "direct" }], records });
  return {
    put,
    write: async (route: string, input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "acme", workspace: ws, route, action: "write", input, ...by }))) as Answer,
    there: (written: string): Record<string, unknown> | null => { const f = join(ws, "shared", written.replace("shared://", "")); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) as Record<string, unknown> : null; },
  };
};
const written = (r: Answer): string => { assert.equal(r.ok, true, r.error); return (r.result as { written: string }).written; };

test("an open decision that fails closed holds the record it decides, and the refusal names the decision", async () => {
  const b = business({ product: "shared" }), at = written(await b.write("purpose/product/kiln", KILN, agent));
  b.put("decisions/kiln-name.decision.json", { id: "kiln-name", question: "What is the kiln called?", status: "open", boundary: "fail-closed", decides: { record: "product", path: "product/kiln.json" }, provenance: { drafted_by: { kind: "agent", id: "strategy-agent" } } });
  const r = await b.write("purpose/product/kiln", { ...KILN, name: "Forge" }, agent);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /decision kiln-name (waits on|is open and fails closed).*a person writes it there/s);
  assert.equal(b.there(at)?.["name"], "Kiln");
  written(await b.write("purpose/product/kiln", { ...KILN, name: "Forge" }, maya));
  assert.equal(b.there(at)?.["name"], "Forge");
});

test("an agent proposes a version there and does not commit it, and the refusal says whose act that is", async () => {
  const b = business({ "version-scope": "shared" });
  b.put("naive.config.json", { prerequisites: { off: true } });
  const at = written(await b.write("purpose/product/versions/1-0-0", CUT, maya));
  written(await b.write("purpose/product/versions/1-0-0", { ...CUT, vision: { statement: "One kiln, ready to fire today." } }, agent));
  const r = await b.write("purpose/product/versions/1-0-0", { ...CUT, status: "committed", committed_by: "maya", committed_at: "2026-12-26T00:00:00Z" }, agent);
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /only a person commits what a version ships.*a person writes it there/s);
  assert.equal(b.there(at)?.["status"], "proposed");
});
