// Two asks at once for one missing record, when the business's gate holds requests for a person (EE-345, model
// ImportRequest.tla, OneRequest). The second ask is stopped in its own process as it writes the draft, after it read
// what waits. A third ask that comes meanwhile waits until that draft is written, so the draft ends with all three.
//
//   node packages/naive/src/interfaces/tests/request-join-race-test.ts
import { spawn } from "node:child_process";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { Request } from "../../records/types/request.record.ts";
import { call } from "../../router/router.ts";
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, v);

const HELD = "_drafts/operations__requests__permit.json.draft", src = new URL("../../", import.meta.url).pathname;

test("OneRequest: an ask that comes while another is writing the draft waits for it, and no ask is lost", async (t) => {
  const ws = mkdtempSync(join(tmpdir(), "request-race-")), dir = join(ws, "ventures/kiln"), gate = join(ws, "gate");
  const put = (file: string, v: object): void => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), JSON.stringify(v)); };
  const basis = () => (JSON.parse(readFileSync(join(dir, HELD), "utf8")) as Request).basis;
  const ask = (from: string, on: string) => ({ venture: "kiln", workspace: ws, route: "operations/requests/permit", action: "write", actor: "agent", actor_id: "strategy-agent",
    input: { id: "permit", wants: "obligation", about: "A fire marshal's permit", from, basis: [on], status: "requested" } });
  put("venture.json", { id: "kiln", name: "Kiln", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { people: [{ id: "maya", name: "Maya" }] });
  put("naive.config.json", { gate: { rules: [{ id: "hold", routes: ["operations/requests/[id]"], then: "draft" }] } });
  assert.equal((await call(ask("1.1.1.5", "industries/primary"))).ok, true);

  const script = `import { call } from ${JSON.stringify(join(src, "router/router.ts"))}; process.stdout.write(JSON.stringify(await call(${JSON.stringify(ask("1.1.1.10", "industries/kilns"))})));`;
  const child = spawn(process.execPath, ["--import", join(src, "interfaces/tests/pause-before-write.ts"), "--input-type=module", "-e", script], { env: { ...process.env, RACE_DIR: dir, RACE_GATE: gate, RACE_AT: HELD } });
  t.after(() => { child.kill(); rmSync(ws, { recursive: true, force: true }); });
  let out = "", closed = false;
  child.stdout.on("data", (d) => { out += d; });
  child.stderr.on("data", (d) => { out += d; });
  const done = new Promise<void>((ok) => child.on("close", () => { closed = true; ok(); }));
  while (!existsSync(`${gate}.ready`) && !closed) await new Promise((ok) => setTimeout(ok, 10));
  assert.ok(existsSync(`${gate}.ready`), `the second ask is stopped as it writes the draft: ${out}`);

  let answered = false;
  const third = call(ask("11.1.1", "laws/fire")).then((r) => { answered = true; return r; });
  await new Promise((ok) => setTimeout(ok, 1000));
  assert.equal(answered, false, "the third ask waits while the second writes");
  assert.deepEqual(basis(), ["industries/primary"], "and has written nothing");

  writeFileSync(`${gate}.go`, "");
  await done;
  const r = await third;
  assert.equal(r.ok, true, r.error);
  assert.match(out, /"ok":true/);
  assert.deepEqual(basis(), ["industries/primary", "industries/kilns", "1.1.1.10", "laws/fire", "11.1.1"]);
});
