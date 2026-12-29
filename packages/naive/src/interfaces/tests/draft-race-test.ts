// A person changes a record while an agent's write of it is on its way to becoming a draft, through the router and the
// CLI on a business made with init-venture. The draft was judged from the older words, so its line names those, and the
// person's yes to it is refused: what they wrote in between is never replaced. old-draft-test.ts holds the same rule
// for a change made after the draft, and record-race-test.ts for a write that goes live.
//
//   node packages/naive/src/interfaces/tests/draft-race-test.ts

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ventureFile } from "../../core/venture-paths.ts";
import { call } from "../../router/router.ts";
import { claims } from "./moving-records.ts";

const src = new URL("../../", import.meta.url).pathname;
for (const k of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);
const { expect, end } = claims();
const ws = mkdtempSync(join(tmpdir(), "draft-race-")), dir = join(ws, "ventures/lab"), route = "strategy/problem";
const args = (statement: string, who: object) => ({ venture: "lab", workspace: ws, route, action: "write", input: { venture: "lab", statement, segment: "Independent cafes", evidence: [] }, ...who });
const sam = { actor: "person", actor_id: "p-sam" }, agent = { actor: "agent", actor_id: "strategy-agent" };
const live = () => (JSON.parse(readFileSync(ventureFile(dir, "strategy/problem.json"), "utf8")) as { statement: string }).statement;

try {
  const made = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "lab", "--type", "side-project", "--phase", "validation"], { encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws } });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);
  await call(args("The first problem.", sam));

  const gate = join(ws, "gate"), script = `import { call } from ${JSON.stringify(join(src, "router/router.ts"))}; process.stdout.write(JSON.stringify(await call(${JSON.stringify(args("An agent's draft, made from the first.", agent))})));`;
  const child = spawn(process.execPath, ["--import", join(src, "interfaces/tests/pause-before-write.ts"), "--input-type=module", "-e", script], { env: { ...process.env, RACE_DIR: dir, RACE_GATE: gate } });
  let out = "", exited = false;
  child.stdout.on("data", (d) => { out += d; });
  child.stderr.resume();
  const done = new Promise<void>((ok) => child.on("close", () => { exited = true; ok(); }));
  const until = Date.now() + 30000;
  while (!existsSync(`${gate}.ready`) && !exited && Date.now() < until) await new Promise((ok) => setTimeout(ok, 10));
  const at = existsSync(`${gate}.ready`) ? readFileSync(`${gate}.ready`, "utf8") : out;
  expect("the agent's write is stopped as it writes its draft", at.includes("_drafts/"), at);
  await call(args("Sam's newer problem.", sam));
  writeFileSync(`${gate}.go`, "");
  await done;
  expect("the agent's write is held for a person", /"draft":true/.test(out), out);

  const yes = spawnSync(process.execPath, [join(src, "interfaces/cli/mentura.ts"), "accept", route, "--venture", "lab", "--by", "p-sam", "--confirm", route], { encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws } });
  expect("a yes to it is refused, because the live words changed while it was being written", yes.status !== 0 && /changed/.test(yes.stdout + yes.stderr), { status: yes.status, said: (yes.stdout + yes.stderr).slice(0, 400) });
  expect("the person's newer words stay", live() === "Sam's newer problem.", live());
} finally {
  rmSync(ws, { recursive: true, force: true });
}
end();
