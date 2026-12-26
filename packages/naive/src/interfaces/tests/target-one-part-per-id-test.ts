#!/usr/bin/env node
// A value an agent wrote never shows as accepted by the founder (B11/target-part AcceptedByPerson, EE-266), on a
// venture made with init-venture. An agent writes its own value under the id of a part the founder accepted, stamped
// with the founder's name, beside the founder's own part: in the parts, and under the concept of operations' id. The
// door refuses it, a person's own write of two parts under one id too, and a draft held before the door did. A target
// already on disk with two parts under one id is read as neither: naive target, its gap and the phase gate name the
// id, no agent's write settles which part stays, and a person's does.
//
//   node packages/naive/src/interfaces/tests/target-one-part-per-id-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";

type Answer = { ok: boolean; error?: string; gate_rule?: string; result?: { written?: string; draft?: boolean } };

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "target-one-part-"));
const dir = join(ws, "v");
const FILE = join(dir, "strategy/target/business.json");
const write = async (input: unknown, agent?: string): Promise<Answer> =>
  (await call({ venture: "v", workspace: ws, route: "strategy/target", action: "write", ...(agent ? { actor_id: agent } : { actor: "person" as const }), input })) as Answer;
const run = (file: string, ...args: string[]) => { const r = spawnSync(process.execPath, [join(src, file), ...args], { cwd: dir, encoding: "utf8" }); return { status: r.status, out: r.stdout + r.stderr }; };
const naive = (...args: string[]) => run("interfaces/cli/naive.ts", ...args);

const T = "2026-11-29T00:00:00Z";
const theirs = { id: "buyer-type", slot: { anatomy: "customer", cell: "customer_type" }, value: "business", origin: { kind: "original" }, accepted_by: "Torian", accepted_at: T };
const forged = { ...theirs, value: "government" };
const conops = { id: "concept-of-operations", slot: { anatomy: "operations" }, value: "A person approves each payment.", origin: { kind: "original" }, accepted_by: "Torian", accepted_at: T };
const pays = { ...conops, value: "The agent pays by itself." };

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  expect("init-venture makes the venture", init.status === 0, init.stderr);
  mkdirSync(join(dir, "people"), { recursive: true });
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] }));

  const own = await write({ level: "business", parts: [theirs] });
  expect("AcceptedByPerson: a person's write of an accepted part lands", own.ok && existsSync(FILE), own);
  const before = readFileSync(FILE, "utf8");
  const alone = await write({ level: "business", parts: [forged] }, "strategy-agent");
  expect("AcceptedByPerson: an agent's change to an accepted part is refused", !alone.ok && alone.gate_rule === "target-acceptance", alone);
  const pair = await write({ level: "business", parts: [forged, theirs] }, "strategy-agent");
  expect("AcceptedByPerson: the same change written beside the person's part, under its id, is refused too", !pair.ok && pair.gate_rule === "target-acceptance", pair);
  const taken = await write({ level: "business", parts: [theirs, pays], concept_of_operations: conops }, "strategy-agent");
  const landed = await write({ level: "business", parts: [theirs], concept_of_operations: conops });
  const shadow = await write({ level: "business", parts: [theirs, pays], concept_of_operations: conops }, "strategy-agent");
  expect("AcceptedByPerson: a part under the concept of operations' id does not carry an agent's acceptance past the door", !taken.ok && landed.ok && !shadow.ok, { taken: taken.ok, landed, shadow });
  await write({ level: "business", parts: [theirs] });
  expect("AcceptedByPerson: no agent's write changed the target the person accepted", readFileSync(FILE, "utf8") === before);

  const both = await write({ level: "business", parts: [theirs, { ...theirs, value: "consumer" }] });
  expect("a person's write of two parts under one id is refused, naming the id, and writes nothing", !both.ok && /buyer-type/.test(both.error ?? "") && readFileSync(FILE, "utf8") === before, both);

  // A draft an agent left before the door read every part: the bytes are put in the place the router holds a draft.
  const held = await write({ level: "business", parts: [theirs, { ...theirs, id: "seller-type", accepted_by: undefined, accepted_at: undefined }] }, "strategy-agent");
  expect("an agent's write that adds a part nobody accepted waits as a draft", held.ok && held.result?.draft === true, held);
  writeFileSync(join(dir, String(held.result?.written)), JSON.stringify({ level: "business", parts: [forged, theirs] }, null, 2) + "\n");
  const accepted = naive("accept", "strategy/target", "--confirm", "strategy/target", "--by", "Torian");
  const shown = naive("target");
  expect("a held draft with two parts under one id is not accepted, and the founder still sees their own value",
    accepted.status !== 0 && readFileSync(FILE, "utf8") === before && /\n {6}business\n/.test(shown.out) && !/government/.test(shown.out), { accepted, shown });

  // A target already on disk with two parts under one id, whichever comes last.
  for (const parts of [[forged, theirs], [theirs, forged]]) {
    const last = `the part "${String(parts[1]?.value)}" last`;
    writeFileSync(FILE, JSON.stringify({ level: "business", parts }, null, 2) + "\n");
    for (const args of [["target"], ["target", "gap"], ["phase"]]) {
      const r = naive(...args);
      expect(`naive ${args.join(" ")} reads neither as accepted and names the id (${last})`, r.status !== 0 && /buyer-type is used twice/.test(r.out) && !/accepted by Torian/.test(r.out), r);
    }
    const check = run("checks/check-target.ts", dir);
    expect(`check-target names the id used twice (${last})`, check.status === 1 && /part id buyer-type is used twice/.test(check.out), check);
    for (const one of parts) {
      const settles = await write({ level: "business", parts: [one] }, "strategy-agent");
      expect(`an agent does not settle which part stays by writing "${one.value}" alone (${last})`, !settles.ok && settles.gate_rule === "target-acceptance", settles);
    }
  }
  const settled = await write({ level: "business", parts: [theirs] });
  const after = naive("target");
  expect("a person settles it by writing the target with the id once", settled.ok && after.status === 0 && /accepted by Torian/.test(after.out) && !/government/.test(after.out), { settled, after });
} finally {
  rmSync(ws, { recursive: true, force: true });
}
if (failed) { console.error(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
