// Tests a function agent's write reach through the router (packages/naive/src/engine/agents/reach.ts, reachOfWrite
// in packages/naive/src/router/gate-hooks.ts): an agent acting as <function>-agent writes only decisions/* and the
// routes of the record types the data model gives its function or a task of its own programs acts on. finance-agent writing a customer is refused before
// the schema and nothing lands; its decision write is not refused for reach; a person, a lead and plain agent are not
// checked; and the spec's writes are the list the router enforces. The venture lives in a temporary workspace.
//
//   node packages/naive/src/interfaces/tests/agent-reach-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";
import { runSync } from "../../core/effect/run.ts";
import { actedTypes, functionOfAgent, functionWrites, reachRefusal } from "../../engine/agents/reach.ts";
import type { ProgramFact } from "../../engine/program/facts.ts";
import { kept, readProgramFacts } from "../../engine/program/read-facts.ts";
import { functionAgent } from "../../engine/agents/function-spec.ts";
import { functionList } from "../../engine/function-list.ts";
import { readDataModel } from "../../records/index.ts";

const repo = new URL("../../../../../", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`); if (!ok) failed++; };
const ws = mkdtempSync(join(tmpdir(), "agent-reach-test-"));
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
for (const k of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL"]) { delete process.env[k]; delete env[k]; }

interface Reply { ok: boolean, error?: string, gate_rule?: string, may_write?: string[], result?: { written?: string, draft?: boolean } }
const ask = async (a: { route: string, action?: string, input?: unknown, actor?: string, actor_id?: string }): Promise<Reply> =>
  await call({ venture: "lab", workspace: ws, action: "read", ...a }) as Reply;

try {
  // Products gets one more program, with acts on types it does not own. No program on main has such an act yet.
  const facts = runSync(readProgramFacts());
  const extra: ProgramFact = { ...facts.programs[0]!, key: "products/test", function: "products", process: "test", writes: [],
    acts: ["metric", "competitor", "goal", "policy", "permission", "competitor-signals", "team-plan", "delegation", "naive-config", "signing-key", "worker"] };
  kept.facts = { ...facts, programs: [...facts.programs, extra] };

  // The rule without a venture.
  expect("the types a function's agent acts on are its own programs' and no other function's",
    actedTypes(kept.facts, "products").has("metric") && !actedTypes(kept.facts, "supply-chain").has("metric"));
  expect("finance-agent is the finance function's agent", functionOfAgent("finance-agent") === "finance");
  expect("a lead, a researcher, the chief of staff and plain agent are no function's agent",
    ["finance-lead", "finance-researcher", "chief-of-staff", "agent", "nope-agent", undefined].every((r) => functionOfAgent(r) === null));
  expect("functionAgent's writes are functionWrites", JSON.stringify(functionAgent("finance").writes) === JSON.stringify(functionWrites("finance")));
  expect("finance-agent's reach holds decisions/* and finance/budget/*", functionWrites("finance").includes("decisions/*") && functionWrites("finance").includes("finance/budget/*"), functionWrites("finance").join(", "));
  const refused = reachRefusal({ role: "finance-agent", route: "customers/acme", table: "customers/[id]" });
  expect("reachRefusal refuses finance-agent on customers/acme, naming the agent, the route and its patterns",
    refused?.rule === "agent-reach" && refused.why.includes("finance-agent") && refused.why.includes("customers/acme") && refused.why.includes("finance/budget/*"), JSON.stringify(refused));
  expect("reachRefusal passes finance-agent on decisions/pick", reachRefusal({ role: "finance-agent", route: "decisions/pick", table: "decisions/[id]" }) === null);
  expect("reachRefusal passes marketing-and-sales-agent on customers/acme", reachRefusal({ role: "marketing-and-sales-agent", route: "customers/acme", table: "customers/[id]" }) === null);
  expect("reachRefusal leaves a lead unchecked", reachRefusal({ role: "finance-lead", route: "customers/acme" }) === null);

  // Three record types several functions write are the business's (Torian, 2026-12-26). The agent of the function that
  // owned each one before may still write it. Another function's agent writes it once a task of its programs has an act
  // on it, and gains nothing by the change of owner alone.
  for (const [type, fn, route] of [["metric-reading", "capabilities", "capabilities/metric-readings"], ["interaction", "marketing-and-sales", "customers/interactions"], ["forecast", "finance", "finance/forecasts"]] as const) {
    expect(`${type} is the business's own record type`, readDataModel().records.find((r) => r.id === type)?.function === null);
    expect(`${fn}-agent still may write ${type}`, reachRefusal({ role: `${fn}-agent`, route: `${route}/one`, table: `${route}/[id]` }) === null, functionWrites(fn).join(", "));
    const others = functionList().map((d) => d.id).filter((id) => id !== fn && !actedTypes(kept.facts!, id).has(type) && functionWrites(id).includes(`${route}/*`));
    expect(`the change of owner gives ${type} to no agent whose tasks do not act on it`, others.length === 0, others.join(", "));
  }

  // Through the router.
  const made = spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/init-venture.ts"), join(ws, "ventures/lab"), "lab", "--type", "software-startup"], { encoding: "utf8", env });
  if (made.status !== 0) throw new Error(made.stderr || made.stdout);
  const dir = join(ws, "ventures/lab");
  // The customer routes are written by programs that wait on the strategy brief and on a meeting that walked
  // marketing-and-sales 3.1.1, the old sales intake (EE-217, B15 section 9), so the venture gets its ICP and that
  // meeting and nothing here is blocked on its prerequisites; packages/naive/src/engine/prerequisites-test.ts tests
  // that lock itself. Reach is what this file tests.
  mkdirSync(join(dir, "strategy/icp"), { recursive: true });
  writeFileSync(join(dir, "strategy/icp/primary.json"), JSON.stringify({ venture: "lab", id: "primary", name: "Solo founder" }, null, 2) + "\n");
  mkdirSync(join(dir, "operations/meetings"), { recursive: true });
  writeFileSync(join(dir, "operations/meetings/sales-intake.json"), JSON.stringify({ id: "sales-intake", title: "Sales intake", goal: "Settle how the function sells.", outcome_expected: ["a record"], workflow: "marketing-and-sales/3.1.1", called_by: "founder", attendees: [{ id: "founder", kind: "person" }], status: "closed", agenda: [{ id: "work", title: "Work", status: "done" }], outcome: { reached: "yes", summary: "Settled." } }, null, 2) + "\n");
  const customer = { id: "acme", name: "Acme" };
  const file = join(dir, "customers/acme.json");

  const out = await ask({ route: "customers/acme", action: "write", input: customer, actor: "agent", actor_id: "finance-agent" });
  expect("finance-agent writing customers/acme is refused for reach", !out.ok && out.gate_rule === "agent-reach" && !!out.may_write?.includes("decisions/*"), JSON.stringify(out));
  expect("the refusal names the agent, the route and the patterns it may write",
    !!out.error && out.error.includes("finance-agent") && out.error.includes("customers/acme") && out.error.includes("finance/budget/*"), out.error);
  expect("nothing is written, not even a draft", !existsSync(file) && !existsSync(join(dir, "_drafts/customers/acme.json")));
  const bad = await ask({ route: "customers/acme", action: "write", input: { nonsense: true }, actor: "agent", actor_id: "finance-agent" });
  expect("the reach refusal comes before the schema", !bad.ok && bad.gate_rule === "agent-reach", JSON.stringify(bad));

  // A record type a task of the function's own programs has an act on, whoever owns it. The products facts were given
  // one program with those acts above, before any reach was derived.
  const metric = { id: "signup-rate", name: "Sign-up rate", information_need: "How many visitors sign up?", kind: "derived", attribute: "sign-ups per visit", unit: "percent" };
  const acts = (route: string, input: unknown, fn = "products") => ask({ route, action: "write", input, actor: "agent", actor_id: `${fn}-agent` });
  const landed = await acts("capabilities/metrics/signup-rate", metric);
  expect("a metric it acts on passes reach and waits as a draft, because a person fixes what is measured", landed.ok && landed.result?.draft === true && !existsSync(join(dir, "capabilities/metrics/signup-rate.json")), JSON.stringify(landed));
  const rival = await acts("purpose/competitor/orbit", { id: "orbit", name: "Orbit" });
  expect("products-agent's competitor, which its own program acts on, passes reach and lands", rival.ok && rival.result?.draft === false && existsSync(join(dir, "competitors/orbit.json")), JSON.stringify(rival));
  const noAct = await acts("capabilities/metrics/other", { ...metric, id: "other" }, "supply-chain");
  expect("supply-chain-agent, whose programs have no act on a metric, is refused", !noAct.ok && noAct.gate_rule === "agent-reach" && !existsSync(join(dir, "capabilities/metrics/other.json")), JSON.stringify(noAct));
  const goal = await acts("strategy/goals/first-ten", { id: "first-ten", statement: "Ten businesses use it weekly", kind: "product" });
  expect("a goal it acts on passes reach and is still held as a draft for a person", goal.ok && goal.result?.draft === true && !existsSync(join(dir, "strategy/goals/first-ten.json")), JSON.stringify(goal));
  // An act never reaches a type the data model gives a writer, nor the team plan.
  const policy = await acts("legal/policies/x", {});
  expect("a policy stays its own function's to write", !policy.ok && policy.gate_rule === "function-only", JSON.stringify(policy));
  const reach = functionWrites("products");
  for (const glob of ["legal/policies/*", "it/permissions/*", "purpose/competitor-signals/*", "people/team-plan"]) expect(`an act gives no reach over ${glob}`, !reach.includes(glob), reach.join(", "));
  // The records that say who may do what: an act may pass reach, and nothing an agent writes there takes effect.
  const key = "key-0123456789abcdef";
  const authority: [string, string, unknown][] = [
    ["governance/delegation", "governance/delegation.json", { register: "delegation", root: "products-agent", grants: [] }],
    ["system/naive-config", "naive.config.json", { gate: { rules: [] } }],
    [`governance/keys/${key}`, `governance/keys/${key}.json`, { id: key, holder: { kind: "person", id: "founder" }, alg: "ed25519", public_key: "AA==", status: "active", proposed_at: "2026-01-01T00:00:00Z" }],
    ["operations/workers/products-worker-x", "operations/workers/products-worker-x.json", { id: "products-worker-x", role: "products-agent", mode: "durable", level: 3, sponsor: "founder", writes: ["product/*"], started_at: "2026-01-01T00:00:00Z", status: "active", deployed_by: "products-agent" }],
  ];
  for (const [route, path, input] of authority) {
    const at = join(dir, path), before = existsSync(at) ? readFileSync(at, "utf8") : null;
    const out = await acts(route, input);
    expect(`products-agent writing ${route} changes nothing that is in force`, (existsSync(at) ? readFileSync(at, "utf8") : null) === before, JSON.stringify(out));
  }

  // A person's call made while the process says finance-agent is acting counts as the agent's.
  process.env.MENTURA_ACTOR_ID = "finance-agent";
  const disguised = await ask({ route: "customers/acme", action: "write", input: customer, actor: "person", actor_id: "finance-agent" });
  delete process.env.MENTURA_ACTOR_ID;
  expect("a person's call while finance-agent is acting is refused too", !disguised.ok && disguised.gate_rule === "agent-reach" && !existsSync(file), JSON.stringify(disguised));

  const decision = await ask({ route: "decisions/pick", action: "write", input: { id: "pick", question: "Which bank?", answer: "the credit union", status: "open" }, actor: "agent", actor_id: "finance-agent" });
  expect("finance-agent writing decisions/pick is not refused for reach", decision.ok && decision.gate_rule !== "agent-reach", JSON.stringify(decision));

  const person = await ask({ route: "customers/acme", action: "write", input: customer, actor: "person" });
  expect("a person writing customers/acme is allowed and the record lands", person.ok && existsSync(file), JSON.stringify(person));

  const lead = await ask({ route: "customers/beta", action: "write", input: { id: "beta", name: "Beta" }, actor: "agent", actor_id: "finance-lead" });
  expect("a lead is not checked for function reach", lead.gate_rule !== "agent-reach", JSON.stringify(lead));
  const plain = await ask({ route: "customers/gamma", action: "write", input: { id: "gamma", name: "Gamma" }, actor: "agent" });
  expect("an agent acting in no role is not checked for function reach", plain.gate_rule !== "agent-reach", JSON.stringify(plain));

  // The CLI path the gap was found on: MENTURA_ACTOR_ID=finance-agent mentura customers/<id> write.
  const input = join(ws, "x.json");
  writeFileSync(input, JSON.stringify({ id: "delta", name: "Delta" }));
  const cli = spawnSync(process.execPath, [join(repo, "packages/naive/src/interfaces/cli/mentura.ts"), "customers/delta", "write", "--venture", "lab", "--input", input],
    { encoding: "utf8", env: { ...env, MENTURA_ACTOR_ID: "finance-agent" } });
  expect("the CLI refuses finance-agent writing customers/delta and writes nothing", cli.status !== 0 && /agent-reach|may not write customers\/delta/.test(cli.stdout + cli.stderr) && !existsSync(join(dir, "customers/delta.json")), cli.stdout + cli.stderr);
}
catch (e) { expect("the test ran", false, e instanceof Error ? e.stack ?? e.message : String(e)); }
finally { rmSync(ws, { recursive: true, force: true }); }

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
