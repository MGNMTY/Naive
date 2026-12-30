#!/usr/bin/env node
// Tests for upgrades and the concepts built with them (the Next.js translation's U-1, U-2, U-3, U-5,
// U-6, M-12, E-7, V-9 and Z-4): naive upgrade and its migrations, pins, channels and early packages,
// version guides, a staged upgrade, updating the installed framework, triggers and their failures,
// stale summaries, and adapters. Everything runs in temporary folders; the repository is never written to.
// The agent-run upgrade, kits' automations and the webhook are the app's (Mentura's) and are tested there.
// The platform adapter here is a stand-in, handed in with NAIVE_PLATFORM_ADAPTER as an app would.

import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { entries, record as provenance } from "../core/provenance.ts";
import { CODE_OVER_DOCS, withCodeOverDocs } from "../core/code-over-docs.ts";
import { apply as addCodeOverDocs } from "./migrations/code-over-docs.ts";
import { renamed as renameStrategy } from "./migrations/strategy-folder.ts";
import { renamed as renameCheckpoints } from "./migrations/strategy-names.ts";
import { apply as moveServiceLevels, moved as renameServiceLevels } from "./migrations/service-levels-folder.ts";
import { cmp, registry, snapshot, updateFramework } from "./upgrades.ts";
import type { upgrade } from "./upgrades.ts";
import { rewriteRoute } from "./migrations/kit-to-package.ts";
import { mapAudience } from "./migrations/stakeholder-audiences.ts";
import { apply as renameRecordTypes, connection as renameInConnection, role as renameInRole, sources as renameInSources, team as renameInTeam, view as renameInView } from "./migrations/record-type-renames.ts";
import { documentGaps } from "./adapters.ts";
import type { Adapter } from "../records/types/records.d.ts";

const repo = new URL("../../../..", import.meta.url).pathname;
let failed = 0;
type TriggerRun = { n: number, trigger: string, outcome: string, entity?: string, activity?: string, error: string, status?: string, decision: string, event?: unknown, retry_of?: number };
type Pkg = { id: string, in?: string, early?: boolean };
type Result = { passed: boolean };
const expect = (name: string, ok: unknown, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`); if (!ok) failed++; };
const ws = mkdtempSync(join(tmpdir(), "upgrades-test-"));
const run = (script: string, args: string[], env: Record<string, string> = {}) => spawnSync("node", [join(repo, script), ...args], { cwd: repo, encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws, ...env } });
const naive = (args: string[], env?: Record<string, string>) => run("packages/naive/src/interfaces/cli/naive.ts", args, env);
const mentura = (args: string[], env?: Record<string, string>) => run("packages/naive/src/interfaces/cli/mentura.ts", args, env);
const make = (id: string, extra: string[] = []) => { const d = join(ws, id); const r = run("packages/naive/src/engine/init-venture.ts", [d, id, ...extra]); if (r.status !== 0) throw new Error(r.stderr); return d; };
const json = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const put = (venture: string, route: string, rec: unknown, extra: string[] = []) => { const f = join(ws, `${venture}-${route.replace(/\//g, "-")}.json`); writeFileSync(f, JSON.stringify(rec)); return mentura([route, "write", "--venture", venture, "--input", f, "--as", "person", ...extra]); };
const reg = registry();

// U-1 and U-2: naive upgrade, the migrations, the pins.
const a = make("alpha");
const team = { venture: "alpha", roles: [{ id: "researcher", occupant: "agent", status: "planned", routes: { read: ["purpose/**"], write: ["purpose/validation/solution", "purpose/product/*"] } }] };
mkdirSync(join(a, "operations"), { recursive: true });
writeFileSync(join(a, "operations/team-plan.json"), JSON.stringify(team, null, 2));
mkdirSync(join(a, "knowledge"), { recursive: true });
writeFileSync(join(a, "knowledge/where-used.json"), JSON.stringify({ facts: [{ id: "price", parent: { route: "purpose/product/alpha-app", pointer: "/price" }, children: [{ source: "venture", path: "public/pricing.md", match: { kind: "text", template: "${value}/month" }, status: "live", deliver: "manual" }] }] }, null, 2));
writeFileSync(join(a, "naive.config.json"), JSON.stringify({ kits: ["validation", "agent-upgrade", "made-up"], gate: { fail_closed: [] } }, null, 2));
const agentsBefore = readFileSync(join(a, "AGENTS.md"), "utf8").replace(`- ${CODE_OVER_DOCS}\n`, "");
writeFileSync(join(a, "AGENTS.md"), agentsBefore);
expect("the fixture AGENTS.md starts without the code-over-docs sentence", !agentsBefore.includes(CODE_OVER_DOCS));
const before = snapshot(a);
const dry = naive(["upgrade", a, "--check"]);
expect("upgrade --check says what it would do and changes nothing", dry.status === 0 && new RegExp(`would upgrade alpha from Naive 0\\.1\\.0 to ${reg.framework.replace(/\./g, "\\.")}`).test(dry.stdout) && JSON.stringify(snapshot(a)) === JSON.stringify(before), dry.stdout + dry.stderr);
const up = naive(["upgrade", a]);
expect("naive upgrade moves the venture from 0.1.0 to the installed framework", up.status === 0 && new RegExp(`upgraded alpha from Naive 0\\.1\\.0 to ${reg.framework.replace(/\./g, "\\.")}`).test(up.stdout), up.stdout + up.stderr);
const cfg = json(join(a, "naive.config.json"));
expect("the framework and its channel are pinned in naive.config.json", cfg.naive?.version === reg.framework && cfg.naive.channel === "stable");
expect("every package the venture uses is pinned to its installed version", ["strategy", "validation", "product", "raw", "decisions"].every((p) => cfg.packages?.[p]?.version === reg.packages[p].version), JSON.stringify(cfg.packages));
expect("other config is kept (the gate)", Array.isArray(cfg.gate?.fail_closed));
expect("package-layout moved records into package folders", existsSync(join(a, "people/team-plan.json")) && existsSync(join(a, "marketing/brand.md")) && !existsSync(join(a, "pillars/brand.md")));
expect("what has no package home is archived and escalated, never guessed", existsSync(join(a, "_private/pillars/product.md")) && /escalate .*product pillar/.test(up.stdout));
expect("kit-to-package: a kit that is a Naive package moves to packages; a Mentura kit stays in kits; another name is escalated", cfg.kits?.join() === "agent-upgrade,made-up" && cfg.packages.validation && /made-up, which is neither/.test(up.stdout), JSON.stringify(cfg.kits) + up.stdout);
const exists = json(join(a, "products/decisions/product.exists.decision.json"));
expect("kit-to-package rewrites the routes a decision unlocks to package routes", exists.unlocks[0].routes[0] === "product/*", JSON.stringify(exists.unlocks));
const plan2 = json(join(a, "people/team-plan.json"));
expect("kit-to-package rewrites team-plan access to package routes", plan2.roles[0].routes.write.join() === "validation/solution,product/*", JSON.stringify(plan2.roles[0].routes));
expect("a route glob that spans several packages is escalated, not rewritten", plan2.roles[0].routes.read[0] === "purpose/**" && /purpose\/\*\* spans routes/.test(up.stdout));
expect("kit-to-package rewrites the where-used parent route", json(join(a, "knowledge/where-used.json")).facts[0].parent.route === "product/alpha-app");
const rel: Awaited<ReturnType<typeof upgrade>>["release"] = json(join(a, `.release/upgrade-${reg.framework}.json`));
expect("the release record lists each migration, the packages pinned and the guides", rel.from === "0.1.0" && rel.migrations.map((m) => m.id).join() === "package-layout,kit-to-package,effect-pin,code-over-docs,record-type-renames,strategy-folder,strategy-names,service-levels-folder,stakeholder-audiences,connection-states,icp-profiles,telos-to-goals,strategy-elements" && rel.guides.length === 8 && rel.packages.length > 5, rel.migrations.map((m) => m.id).join() + " guides " + rel.guides.length);
expect("code-over-docs adds the sentence to an AGENTS.md that lacked it", readFileSync(join(a, "AGENTS.md"), "utf8").includes(`- ${CODE_OVER_DOCS}`));
const log = entries(a);
expect("each move, rewrite and pin is a provenance line, and the chain holds", log.some((e) => e.activity === "move" && e.entity === "people/team-plan.json") && log.some((e) => e.activity === "write" && e.entity === "people/team-plan.json" && e.agent?.id === "naive-upgrade") && log.some((e) => e.entity === "naive.config.json") && run("packages/naive/src/platform/check-provenance.ts", [a]).status === 0);
const read = mentura(["purpose/validation/problem", "read", "--venture", "alpha"]);
expect("an old route still resolves through its alias, with a deprecation note", read.status === 0 && /purpose\/validation\/problem is now strategy\/problem/.test(read.stderr), read.stderr);
const again = naive(["upgrade", a]);
expect("a second upgrade has nothing to do", again.status === 0 && /nothing to upgrade/.test(again.stdout) && entries(a).length === log.length, again.stdout);
expect("rewriteRoute leaves routes no alias covers alone", rewriteRoute("governance/founder-agreement") === null && rewriteRoute("**") === null && rewriteRoute("purpose/icp")?.to === "strategy/icp");
expect("versions compare numerically", cmp("0.10.0", "0.9.1") > 0 && cmp("0.3.0", "0.3.0") === 0);
const mapped = ["investors", "board", "advisors", "investors-and-board"].map((v) => mapAudience(v));
expect("stakeholder audiences: the four old values become catalog ids", mapped.map((m) => ("audience" in m ? m.audience.join() : "")).join(";") === "investor;board;advisor;investor,board");
const kept = mapAudience(["investor", "board"]);
expect("stakeholder audiences: an array of catalog ids is left as it is", "audience" in kept && kept.audience.join() === "investor,board");
expect("stakeholder audiences: an unknown value is escalated", "escalate" in mapAudience("shareholders") && "escalate" in mapAudience(["investors"]));
const oldAgents = "# Venture\n\n## How to work here\n\n- List the routes.\n";
const added = withCodeOverDocs(oldAgents);
expect("withCodeOverDocs inserts the bullet under How to work here", added === `# Venture\n\n## How to work here\n\n- ${CODE_OVER_DOCS}\n- List the routes.\n`);
expect("withCodeOverDocs leaves a file that already has the sentence", added !== null && withCodeOverDocs(added) === null);
const bare = withCodeOverDocs("# Venture\n");
expect("withCodeOverDocs appends the section when the heading is missing", bare === `# Venture\n\n## How to work here\n\n- ${CODE_OVER_DOCS}\n`);
const notes: string[] = [];
const writes: string[] = [];
addCodeOverDocs("unused", { read: () => null, write: (p) => writes.push(p), note: (m) => notes.push(m) });
expect("code-over-docs leaves a venture with no AGENTS.md", writes.length === 0 && notes.join() === "no AGENTS.md; left as it is");
expect("record-type-renames: a team's owned record types take the new ids", JSON.stringify(renameInTeam({ id: "t", owns: { functions: ["service-delivery"], record_types: ["engagement", "stakeholder", "service-offer"] } }).owns) === '{"functions":["service-delivery"],"record_types":["service-engagement","project-stakeholder-register","service-offer"]}');
expect("record-type-renames: a saved view and a connection's authoritative records take the new ids", renameInView({ id: "v", record: "stakeholder" })["record"] === "project-stakeholder-register" && JSON.stringify(renameInConnection({ id: "c", authoritative_for: [{ record: "engagement", attribute: "*" }] })["authoritative_for"]) === '[{"record":"service-engagement","attribute":"*"}]');
expect("record-type-renames: a role's reads and artifacts take the new ids, and its research methods keep stakeholder", JSON.stringify(renameInRole({ id: "r", reads: ["engagement", "customer"], artifacts: [{ record_type: "stakeholder", why: "x" }], research: { methods: ["stakeholder"] } })) === '{"id":"r","reads":["service-engagement","customer"],"artifacts":[{"record_type":"project-stakeholder-register","why":"x"}],"research":{"methods":["stakeholder"]}}');
const renamedSources = renameInSources({ records: { engagement: "crm", party: "crm" }, rules: [{ record: "stakeholder", context: "*" }] });
expect("record-type-renames: the source map's record keys and rules take the new ids", JSON.stringify(renamedSources) === '{"records":{"service-engagement":"crm","party":"crm"},"rules":[{"record":"project-stakeholder-register","context":"*"}]}', JSON.stringify(renamedSources));
const renameWrites: string[] = [], renameEscalated: string[] = [];
const renameFiles: Record<string, { path: string, value?: unknown, error?: string }[]> = {
  "operations/teams": [{ path: "operations/teams/a.json", value: { id: "a", owns: { record_types: ["engagement"] } } }, { path: "operations/teams/b.json", value: { id: "b", owns: { record_types: ["service-offer"] } } }],
  views: [{ path: "views/broken.json", error: "Unexpected token" }],
};
const renameCtx = { records: (f: string) => renameFiles[f] ?? [], recordsUnder: () => [], record: () => null, write: (p: string) => renameWrites.push(p), escalate: (m: string) => renameEscalated.push(m), note: () => undefined };
renameRecordTypes("unused", renameCtx);
const renameFirst = renameWrites.join();
renameFiles["operations/teams"][0].value = { id: "a", owns: { record_types: ["service-engagement"] } };
renameWrites.length = 0;
renameRecordTypes("unused", renameCtx);
expect("record-type-renames writes only a record that names an old id, escalates one that does not parse, and a rerun writes nothing", renameFirst === "operations/teams/a.json" && renameWrites.length === 0 && renameEscalated.length === 2 && /views\/broken\.json/.test(renameEscalated[0]), renameFirst + " " + renameEscalated.join(";"));

// strategy-folder (EE-351): a venture made before 0.7.0 keeps its strategy records in foundation/.
expect("strategy-folder renames the old folder and package in strings and keys, and nothing else", JSON.stringify(renameStrategy({ packages: ["foundation", "product"], cites: ["foundation/mission#statement", "product/foundation/x"], foundation: { location: "foundation" }, note: "the foundation of it" })) === '{"packages":["strategy","product"],"cites":["strategy/mission#statement","product/foundation/x"],"strategy":{"location":"strategy"},"note":"the foundation of it"}');
const sig = make("sigma");
renameSync(join(sig, "strategy"), join(sig, "foundation"));
writeFileSync(join(sig, "foundation/mission.json"), JSON.stringify({ venture: "sigma", statement: "Sigma helps small teams." }));
writeFileSync(join(sig, "naive.config.json"), JSON.stringify({ naive: { version: "0.6.0" }, packages: { foundation: { version: "0.6.0" } } }, null, 2));
mkdirSync(join(sig, "views"), { recursive: true });
writeFileSync(join(sig, "views/mission.json"), JSON.stringify({ id: "mission", route: "foundation/mission", package: "foundation" }));
const sUp = naive(["upgrade", sig]);
const sPins = json(join(sig, "naive.config.json")).packages ?? {};
expect("strategy-folder moves foundation/ to strategy/, rewrites what names it, and moves the pin", sUp.status === 0 && !existsSync(join(sig, "foundation")) && existsSync(join(sig, "strategy/mission.json")) && JSON.stringify(json(join(sig, "views/mission.json"))) === '{"id":"mission","route":"strategy/mission","package":"strategy"}' && "strategy" in sPins && !("foundation" in sPins), sUp.stdout + sUp.stderr + JSON.stringify(sPins));
const both = make("both");
renameSync(join(both, "strategy"), join(both, "foundation"));
writeFileSync(join(both, "foundation/mission.json"), JSON.stringify({ venture: "both", statement: "Old home." }));
mkdirSync(join(both, "strategy"), { recursive: true });
writeFileSync(join(both, "strategy/vision.json"), JSON.stringify({ venture: "both", statement: "New home." }));
writeFileSync(join(both, "naive.config.json"), JSON.stringify({ naive: { version: "0.6.0" } }, null, 2));
const bothUp = naive(["upgrade", both]);
expect("strategy-folder escalates a venture that holds both folders and moves nothing", /strategy\/ already exists, so foundation\/ stayed where it is/.test(bothUp.stdout + bothUp.stderr) && existsSync(join(both, "foundation/mission.json")) && !existsSync(join(both, "strategy/mission.json")), bothUp.stdout + bothUp.stderr);

// strategy-names (EE-352): a venture made before 0.8.0 names foundation lint and the foundation-written checkpoint.
expect("strategy-names renames a foundation-written checkpoint, and nothing else", JSON.stringify(renameCheckpoints({ checkpoint: "foundation-written", note: "foundation-written", items: [{ checkpoint: "foundation-written" }, { checkpoint: "other" }] })) === '{"checkpoint":"strategy-written","note":"foundation-written","items":[{"checkpoint":"strategy-written"},{"checkpoint":"other"}]}');
const tau = make("tau");
writeFileSync(join(tau, "naive.config.json"), JSON.stringify({ naive: { version: "0.7.0" }, foundation_lint: { rules: { "mission-names-icp": { mode: "fail-closed" } } } }, null, 2));
mkdirSync(join(tau, "validation/feedback"), { recursive: true });
writeFileSync(join(tau, "validation/feedback/t.json"), JSON.stringify({ id: "t", checkpoint: "foundation-written" }));
const tUp = naive(["upgrade", tau]);
const tCfg = json(join(tau, "naive.config.json"));
expect("strategy-names moves foundation_lint to strategy_lint and renames the checkpoint", tUp.status === 0 && !("foundation_lint" in tCfg) && tCfg.strategy_lint?.rules?.["mission-names-icp"]?.mode === "fail-closed" && json(join(tau, "validation/feedback/t.json")).checkpoint === "strategy-written", tUp.stdout + tUp.stderr + JSON.stringify(tCfg));
const twin = make("twin");
writeFileSync(join(twin, "naive.config.json"), JSON.stringify({ naive: { version: "0.7.0" }, foundation_lint: { rules: { a: { mode: "fail-closed" } } }, strategy_lint: { rules: { b: { mode: "fail-open" } } } }, null, 2));
const twinUp = naive(["upgrade", twin]);
const twinCfg = json(join(twin, "naive.config.json"));
expect("strategy-names escalates a config that holds both lint blocks and changes neither", /strategy_lint already exists, so foundation_lint stayed/.test(twinUp.stdout + twinUp.stderr) && twinCfg.foundation_lint?.rules?.a?.mode === "fail-closed" && twinCfg.strategy_lint?.rules?.b?.mode === "fail-open", twinUp.stdout + twinUp.stderr + JSON.stringify(twinCfg));

// service-levels-folder (EE-614): a business made before 0.9.0 keeps its service levels under service-delivery/.
expect("service-levels-folder renames the old place as a path, a draft and a decision between drafts, and nothing that only looks like it", JSON.stringify(renameServiceLevels({ rests_on: ["service-delivery/service-levels/a", "service-delivery/service-levels", "service-delivery/service-levels-old/a", "service-delivery/engagements/a"], draft: "_drafts/service-delivery__service-levels__a.json.draft", decision: "variants-service-delivery-service-levels-a", note: "see service-delivery/service-levels/a" }))
  === '{"rests_on":["business/service-levels/a","business/service-levels","service-delivery/service-levels-old/a","service-delivery/engagements/a"],"draft":"_drafts/business__service-levels__a.json.draft","decision":"variants-business-service-levels-a","note":"see service-delivery/service-levels/a"}');
const promise = (id: string, name: string) => `${JSON.stringify({ id, name, targets: [{ id: "answer", measures: "time to first answer", target: "one working day" }] })}\n`;
/** A business on 0.8.0 with one service level, a waiting change to it, a waiting new one, and a view that names it. */
const onTheOldPlace = (id: string) => {
  const dir = make(id), was = "service-delivery/service-levels/answers.json";
  mkdirSync(join(dir, "service-delivery/service-levels"), { recursive: true });
  mkdirSync(join(dir, "_drafts"), { recursive: true });
  mkdirSync(join(dir, "views"), { recursive: true });
  writeFileSync(join(dir, "naive.config.json"), JSON.stringify({ naive: { version: "0.8.0" } }, null, 2));
  writeFileSync(join(dir, was), promise("answers", "Practice answers"));
  provenance(dir, { entity: was, activity: "write", agent: { kind: "person", via: "cli" } });
  for (const [record, name, base] of [["answers", "Practice answers, reworded", createHash("sha256").update(promise("answers", "Practice answers")).digest("hex")], ["new", "A new practice promise", "none"]] as const) {
    const draft = `_drafts/service-delivery__service-levels__${record}.json.draft`;
    writeFileSync(join(dir, draft), promise(record, name));
    provenance(dir, { entity: draft, activity: "draft", agent: { kind: "agent", via: "cli" }, derived_from: [`service-delivery/service-levels/${record}.json@${base}`] });
  }
  writeFileSync(join(dir, "_drafts/service-delivery__service-levels__new.json.draft.gate"), JSON.stringify({ route: "service-delivery/service-levels/new", file: "service-delivery/service-levels/new.json", then: "draft" }));
  writeFileSync(join(dir, "views/answers.json"), JSON.stringify({ id: "answers", route: "service-delivery/service-levels/answers" }));
  return dir;
};
const levels = onTheOldPlace("levels"), lUp = naive(["upgrade", levels]);
expect("service-levels-folder moves the records and the waiting drafts, and what names them follows", lUp.status === 0 && !existsSync(join(levels, "service-delivery/service-levels")) && readFileSync(join(levels, "business/service-levels/answers.json"), "utf8") === promise("answers", "Practice answers")
  && json(join(levels, "views/answers.json")).route === "business/service-levels/answers" && json(join(levels, "_drafts/business__service-levels__new.json.draft.gate")).file === "business/service-levels/new.json" && !readdirSync(join(levels, "_drafts")).some((f) => f.startsWith("service-delivery__service-levels")), lUp.stdout + lUp.stderr);
const yes = (record: string) => mentura(["accept", `business/service-levels/${record}`, "--venture", "levels", "--by", "founder"]);
const newOne = yes("new");
expect("a person can say yes to a draft that waited while it moved", newOne.status === 0 && json(join(levels, "business/service-levels/new.json")).name === "A new practice promise", newOne.stdout + newOne.stderr);
writeFileSync(join(levels, "business/service-levels/answers.json"), promise("answers", "Changed by a person since"));
const late = yes("answers");
expect("a yes to a moved draft is refused when its record changed after the draft was made", late.status !== 0 && json(join(levels, "business/service-levels/answers.json")).name === "Changed by a person since", late.stdout + late.stderr);
const taken = onTheOldPlace("taken");
mkdirSync(join(taken, "business/service-levels"), { recursive: true });
writeFileSync(join(taken, "business/service-levels/answers.json"), promise("answers", "Already in the new place"));
const takenUp = naive(["upgrade", taken]);
expect("service-levels-folder stops before anything moves when the new place already holds that record", takenUp.status !== 0 && /already exists/.test(takenUp.stdout + takenUp.stderr) && json(join(taken, "business/service-levels/answers.json")).name === "Already in the new place" && existsSync(join(taken, "service-delivery/service-levels/answers.json")) && existsSync(join(taken, "_drafts/service-delivery__service-levels__new.json.draft")) && json(join(taken, "naive.config.json")).naive.version === "0.8.0", takenUp.stdout + takenUp.stderr);
const levelsAgain: string[] = [];
moveServiceLevels(levels, { mv: (from) => { levelsAgain.push(from); }, read: () => null, write: (rel) => { levelsAgain.push(rel); }, escalate: (m) => { levelsAgain.push(m); }, removeEmpty() {} });
expect("a rerun of service-levels-folder moves and writes nothing", levelsAgain.length === 0, levelsAgain.join());

// U-1 in git: files move with git mv, so history follows them.
const g = make("gamma");
const git = (...x: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...x], { cwd: g, encoding: "utf8" });
git("init", "-q"); git("add", "-A"); git("commit", "-qm", "before");
naive(["upgrade", g]);
expect("in a git repository, moves are git renames", /^R\s+pillars\/brand\.md -> marketing\/brand\.md/m.test(git("status", "--porcelain")), git("status", "--porcelain"));

// U-2: a package migration, from a registry with a newer package version.
const testReg = structuredClone(reg);
const mig = join(ws, "rename-problem-field.mjs");
writeFileSync(mig, `import { existsSync, readFileSync } from "node:fs";\nimport { join } from "node:path";\nexport const describe = "test: renames customers to segment in the solution record";\nexport function apply(dir, ctx) {\n  const f = "validation/solution.json";\n  if (!existsSync(join(dir, f))) return;\n  const r = JSON.parse(readFileSync(join(dir, f), "utf8"));\n  if (!("customers" in r)) return;\n  r.segment = r.customers; delete r.customers;\n  ctx.write(f, JSON.stringify(r, null, 2) + "\\n", { note: "customers is segment now" });\n}\n`);
testReg.packages.validation.version = "0.4.0";
testReg.migrations.push({ id: "solution-segment", module: mig, package: "validation", from: "0.3.0", to: "0.4.0" });
writeFileSync(join(ws, "registry.json"), JSON.stringify(testReg, null, 2));
mkdirSync(join(a, "validation"), { recursive: true });
writeFileSync(join(a, "validation/solution.json"), JSON.stringify({ customers: "solo clinics" }, null, 2));
const pkgUp = naive(["upgrade", a], { NAIVE_UPGRADES: join(ws, "registry.json") });
const pinned = json(join(a, "naive.config.json")).packages.validation.version;
expect("a package migration runs when the venture's pin is older than the package", pkgUp.status === 0 && json(join(a, "validation/solution.json")).segment === "solo clinics" && pinned === "0.4.0", pkgUp.stdout + pkgUp.stderr);
const pkgAgain = naive(["upgrade", a], { NAIVE_UPGRADES: join(ws, "registry.json") });
expect("it runs once: the pin moved past it", /nothing to upgrade/.test(pkgAgain.stdout), pkgAgain.stdout);

// The legal package's risk-impact-label migration (EE-212): a risk whose impact neither cites a source nor is marked an
// estimate is escalated by name, never guessed, and every risk file is left as it was.
const rk = make("risky");
const rkCfg = existsSync(join(rk, "naive.config.json")) ? json(join(rk, "naive.config.json")) : {};
writeFileSync(join(rk, "naive.config.json"), JSON.stringify({ ...rkCfg, packages: { ...(rkCfg.packages ?? {}), legal: { version: "0.3.0", channel: "experimental" } } }, null, 2));
mkdirSync(join(rk, "legal/risks"), { recursive: true });
const riskOf = (impact: Record<string, unknown>) => JSON.stringify({ id: "x", title: "t", cause: "c", consequence: "q", category: "legal", owner: "ana", likelihood: { low: 0.1, high: 0.2 }, impact: { low: 1, high: 2, currency: "USD", ...impact }, treatment: "accept", status: "open", review_date: "2027-01-01" }, null, 2);
writeFileSync(join(rk, "legal/risks/sourced.json"), riskOf({ source: "finance/spend/counsel" }));
writeFileSync(join(rk, "legal/risks/estimated.json"), riskOf({ estimate: { basis: "counsel's day rate times ten", by: "ana" } }));
writeFileSync(join(rk, "legal/risks/bare.json"), riskOf({}));
const rkBefore = ["sourced", "estimated", "bare"].map((f) => readFileSync(join(rk, `legal/risks/${f}.json`), "utf8"));
const rkUp = naive(["upgrade", rk]);
const rkEsc = rkUp.stdout.split("\n").filter((l) => /^escalate .*legal\/risks/.test(l));
expect("risk-impact-label escalates only the risk whose impact has neither a source nor an estimate", rkUp.status === 0 && rkEsc.length === 1 && /legal\/risks\/bare\.json/.test(rkEsc[0]), rkUp.stdout + rkUp.stderr);
expect("risk-impact-label writes no risk and moves the legal pin to the installed package", ["sourced", "estimated", "bare"].every((f, i) => readFileSync(join(rk, `legal/risks/${f}.json`), "utf8") === rkBefore[i]) && json(join(rk, "naive.config.json")).packages.legal.version === reg.packages.legal.version);

// The operations package's specialists-to-workers migration (EE-235): each temporary specialist becomes a temporary
// digital worker, only a person's activation is kept, the old file is archived and the config key moves.
const sw = make("staffed");
const swCfg = existsSync(join(sw, "naive.config.json")) ? json(join(sw, "naive.config.json")) : {};
writeFileSync(join(sw, "naive.config.json"), JSON.stringify({ ...swCfg, specialists: { default_ttl: "90 minutes" }, packages: { ...(swCfg.packages ?? {}), operations: { version: "0.3.0", channel: "experimental" } } }, null, 2));
writeFileSync(join(sw, "people/people.json"), JSON.stringify({ venture: "staffed", mode: "solo", people: [{ id: "ana", name: "Ana", role: "founder" }] }, null, 2));
mkdirSync(join(sw, "operations/specialists"), { recursive: true });
const spec = (id: string, by: string, status: string, extra: Record<string, unknown> = {}) => writeFileSync(join(sw, `operations/specialists/${id}.json`), JSON.stringify({ id, parent: "strategy-agent", function: "strategy", task: "Read the pricing pages", skills: ["competitor-research"], writes: ["purpose/competitor/*"], spawned_at: "2026-11-01T00:00:00.000Z", spawned_by: by, expires: "2099-01-01T00:00:00.000Z", status, ...extra }, null, 2));
spec("strategy-specialist-by-person", "Ana", "live");
spec("strategy-specialist-by-agent", "strategy-agent", "live");
spec("strategy-specialist-done", "strategy-agent", "finished", { finished_at: "2026-11-02T00:00:00.000Z" });
spec("strategy-specialist-lapsed", "Ana", "live", { expires: "2026-11-01T04:00:00.000Z" });
const swUp = naive(["upgrade", sw]);
const worker = (id: string) => json(join(sw, `operations/workers/${id}.json`));
expect("specialists-to-workers runs and leaves no specialist behind", swUp.status === 0 && !existsSync(join(sw, "operations/specialists")) && ["by-person", "by-agent", "done", "lapsed"].every((s) => existsSync(join(sw, `_private/archive/specialists/strategy-specialist-${s}.json`))), swUp.stdout + swUp.stderr);
expect("each specialist is a temporary worker of its parent, sponsored by the founder, with its id kept",
  ["by-person", "by-agent", "done", "lapsed"].every((s) => { const w = worker(`strategy-specialist-${s}`); return w.mode === "temporary" && w.role === "strategy-agent" && w.sponsor === "Ana" && w.writes.join() === "purpose/competitor/*" && w.started_at === "2026-11-01T00:00:00.000Z"; }));
expect("only a person's activation is kept: an agent's live specialist waits as proposed",
  worker("strategy-specialist-by-person").status === "active" && worker("strategy-specialist-by-person").activated_by === "Ana" && worker("strategy-specialist-by-agent").status === "proposed" && /naive workers activate/.test(swUp.stdout), swUp.stdout);
expect("a finished specialist ends as finished and a lapsed one as expired",
  worker("strategy-specialist-done").status === "ended" && worker("strategy-specialist-done").ended_how === "finished" && worker("strategy-specialist-lapsed").ended_how === "expired");
const swAfter = json(join(sw, "naive.config.json"));
expect("specialists.default_ttl moves to workers.default_ttl and the operations pin moves", swAfter.specialists === undefined && swAfter.workers?.default_ttl === "90 minutes" && swAfter.packages.operations.version === reg.packages.operations.version, JSON.stringify(swAfter));
const swCheck = run("packages/naive/src/platform/check-records.ts", [sw]);
expect("every worker it wrote validates against the worker schema", swCheck.status === 0, swCheck.stdout + swCheck.stderr);

const c = make("conflict");
mkdirSync(join(c, "strategy"), { recursive: true });
writeFileSync(join(c, "strategy/problem.json"), "{}\n");
mkdirSync(join(c, "purpose/validation"), { recursive: true });
writeFileSync(join(c, "purpose/validation/problem.json"), "{}\n");
const cBefore = snapshot(c);
const clash = naive(["upgrade", c]);
expect("a move onto a file that exists stops the upgrade before anything moves", clash.status === 1 && /already exists/.test(clash.stderr) && JSON.stringify(snapshot(c)) === JSON.stringify(cBefore), clash.stderr);

// U-6: a guide for each framework version, bundled with the installed copy.
expect("every version after the first has a guide that exists, with a by-hand section", reg.versions.slice(1).every((v) => v.guide && existsSync(join(repo, v.guide)) && /## By hand/.test(readFileSync(join(repo, v.guide), "utf8"))));
const b = make("beta");
const guides = naive(["upgrade", b, "--guide"]);
expect("--guide prints the guide of every version the upgrade crosses", guides.status === 0 && /Upgrading to Naive 0\.2\.0/.test(guides.stdout) && /Upgrading to Naive 0\.3\.0/.test(guides.stdout) && !/^---/m.test(guides.stdout));
const one = naive(["upgrade", b, "--guide", "0.3.0"]);
expect("--guide <version> prints one version's guide", /Upgrading to Naive 0\.3\.0/.test(one.stdout) && !/Upgrading to Naive 0\.2\.0/.test(one.stdout));
expect("--guide for a version Naive never had fails", naive(["upgrade", b, "--guide", "9.9.9"]).status === 1);

// U-5: channels and early packages.
const early0 = naive(["upgrade", b, "--adopt", "finance"]);
expect("adopting a package needs the venture on the installed framework first", early0.status === 1 && /upgrade it to/.test(early0.stderr));
naive(["upgrade", b]);
const fin = naive(["upgrade", b, "--adopt", "finance"]);
const pk = JSON.parse(run("packages/naive/src/router/orchestration/venture-package.ts", [b, "--json"]).stdout);
expect("a later phase's package adopted early opens now in the venture package", fin.status === 0 && pk.core.find((p: Pkg) => p.id === "finance")?.in === "now" && pk.core.find((p: Pkg) => p.id === "finance").early === true && json(join(b, "naive.config.json")).packages.finance.early === true, fin.stdout + fin.stderr);
expect("a package that already fits the phase needs no adoption", /already fits this phase/.test(naive(["upgrade", b, "--adopt", "strategy"]).stdout));
const legal = naive(["upgrade", b, "--adopt", "legal"]);
expect("an experimental package needs the canary channel", legal.status === 1 && /experimental/.test(legal.stderr) && /--canary/.test(legal.stderr));
naive(["upgrade", b, "--canary"]);
const legal2 = naive(["upgrade", b, "--adopt", "legal"]);
const pk2 = JSON.parse(run("packages/naive/src/router/orchestration/venture-package.ts", [b, "--json"]).stdout);
expect("on canary an experimental package Naive does not model can be adopted, and opens", legal2.status === 0 && pk2.core.some((p: Pkg) => p.id === "legal" && p.in === "now") && !pk2.not_modeled.some((p: Pkg) => p.id === "legal"));
expect("the stable channel is refused while an experimental package is adopted", naive(["upgrade", b, "--stable"]).status === 1);
naive(["upgrade", b, "--drop", "legal"]);
const stable = naive(["upgrade", b, "--stable"]);
expect("after dropping it, the venture goes back to stable and the package is held again", stable.status === 0 && !JSON.parse(run("packages/naive/src/router/orchestration/venture-package.ts", [b, "--json"]).stdout).core.some((p: Pkg) => p.id === "legal"));

// U-3, the framework part: a staged upgrade lands only when its checks pass and a person confirms.
const s = make("staged");
const sBefore = snapshot(s);
const st = naive(["upgrade", s, "--stage"]);
expect("--stage upgrades a copy and runs the checks; the venture is untouched", st.status === 0 && /: ready/.test(st.stdout) && JSON.stringify(snapshot(s)) === JSON.stringify(sBefore), st.stdout + st.stderr);
expect("accepting needs the typed confirmation", naive(["upgrade", s, "--accept", "--confirm", "yes"]).status === 1 && JSON.stringify(snapshot(s)) === JSON.stringify(sBefore));
const acc = naive(["upgrade", s, "--accept", "--confirm", "upgrade"]);
expect("a confirmed staged upgrade lands, and the chain holds", acc.status === 0 && json(join(s, "naive.config.json")).naive.version === reg.framework && run("packages/naive/src/platform/check-provenance.ts", [s]).status === 0, acc.stdout + acc.stderr);
expect("--stage on a venture with nothing to upgrade is refused", naive(["upgrade", s, "--stage"]).status === 1);

// U-1: updating the installed framework is a fast-forward of its checkout.
const up1 = join(ws, "naive-upstream"), inst = join(ws, "naive-installed");
const gitIn = (d: string, ...x: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...x], { cwd: d, encoding: "utf8" });
mkdirSync(join(up1, "packages/naive/src/engine"), { recursive: true });
writeFileSync(join(up1, "packages/naive/src/engine/upgrades.json"), JSON.stringify({ ...reg, framework: "0.3.0" }));
gitIn(up1, "init", "-q"); gitIn(up1, "add", "-A"); gitIn(up1, "commit", "-qm", "0.3.0");
gitIn(ws, "clone", "-q", up1, inst);
writeFileSync(join(up1, "packages/naive/src/engine/upgrades.json"), JSON.stringify({ ...reg, framework: "0.4.0" }));
gitIn(up1, "commit", "-qam", "0.4.0");
const fw = updateFramework(inst);
expect("the installed framework updates by fast-forward and reports its new version", fw.ok && fw.from === "0.3.0" && fw.to === "0.4.0" && fw.commits === 1, JSON.stringify(fw));
expect("an up-to-date framework has nothing to pull", updateFramework(inst).commits === 0);
writeFileSync(join(inst, "packages/naive/src/engine/upgrades.json"), "{}");
expect("a framework checkout with local changes is left alone", !updateFramework(inst).ok);
expect("a framework that is not a git checkout says how to reinstall", /not a git checkout/.test(updateFramework(join(ws, "beta")).error ?? ""));

// M-12 and E-7: triggers, and failures raised for the founder.
const t = make("tick", ["--layers", "purpose"]);
naive(["upgrade", t]);
const tc = json(join(t, "naive.config.json"));
tc.triggers = [
  { id: "assess", on: { activity: "write", route: "strategy/problem" }, run: { route: "purpose/validation/assess", action: "run", input: { as_is: true } } },
  { id: "broken", on: { activity: "write", route: "strategy/icp/bakers" }, run: { route: "nowhere/at-all", action: "read" } },
  { id: "throws", on: { activity: "write", route: "strategy/icp/bakers" }, run: { action: "read" } },
];
writeFileSync(join(t, "naive.config.json"), JSON.stringify(tc, null, 2));
await new Promise((r) => setTimeout(r, 20));
put("tick", "strategy/problem", { venture: "tick", statement: "Bakeries throw away a fifth of their bread", segment: "Neighbourhood bakeries", evidence: [] });
let rep = JSON.parse(mentura(["triggers", "--venture", "tick", "--json"]).stdout);
expect("an event (a record written) starts its trigger's next step", rep.runs.some((r: TriggerRun) => r.trigger === "assess" && r.outcome === "ran" && r.entity === "strategy/problem.json"), JSON.stringify(rep.runs));
expect("only events after the trigger was configured start it", !rep.runs.some((r: TriggerRun) => r.activity === "move"));
put("tick", "strategy/icp/bakers", { venture: "tick", id: "bakers", who: "Bakery owners" });
rep = JSON.parse(mentura(["triggers", "--venture", "tick", "--json"]).stdout);
const broken = rep.runs.find((r: TriggerRun) => r.trigger === "broken"), thrown = rep.runs.find((r: TriggerRun) => r.trigger === "throws");
expect("a failed run is recorded with its error", broken?.outcome === "failed" && /no route nowhere/.test(broken.error), JSON.stringify(broken));
expect("a run that throws is recorded as uncaught, not lost", thrown?.outcome === "uncaught" && thrown.status === "raised", JSON.stringify(thrown));
const dfile = join(t, `decisions/${broken.decision}.decision.json`);
const dec = existsSync(dfile) ? json(dfile) : {};
expect("each failure is raised as an open decision for the founder, failing open", dec.status === "open" && dec.boundary === "fail-open" && dec.options.join() === "Retry,Skip this event,Turn the trigger off");
const held = JSON.parse(run("packages/naive/src/engine/decisions.ts", [t, "--json"]).stdout).decisions.find((x: { id: string }) => x.id === broken.decision);
expect("the failure holds nothing else: it fails open and nothing waits on it", held?.boundary === "fail-open" && held.render === "now" && !JSON.parse(run("packages/naive/src/engine/decisions.ts", [t, "--json"]).stdout).decisions.some((x: { held_by?: string }) => x.held_by === broken.decision));
tc.triggers[1].run.route = "purpose/validation/assess"; tc.triggers[1].run.action = "run"; tc.triggers[1].run.input = { as_is: true };
writeFileSync(join(t, "naive.config.json"), JSON.stringify(tc, null, 2));
const retry = mentura(["decide", broken.decision, "--venture", "tick", "--by", "Founder", "--answer", "Retry", "--confirm", broken.decision]);
rep = JSON.parse(mentura(["triggers", "--venture", "tick", "--json"]).stdout);
const retried = json(join(t, ".naive/triggers.json")).runs.find((r: TriggerRun) => r.retry_of === broken.n);
expect("deciding Retry reruns the failed step on the same event", retry.status === 0 && retried?.outcome === "ran" && retried.event === broken.event, JSON.stringify(retried));
expect("the settled failure says how it was settled", json(join(t, ".naive/triggers.json")).runs.find((r: TriggerRun) => r.n === broken.n).status === "retried");
mentura(["decide", thrown.decision, "--venture", "tick", "--by", "Founder", "--answer", "Turn the trigger off", "--confirm", thrown.decision]);
expect("deciding to turn it off turns that trigger off", json(join(t, "naive.config.json")).triggers_off?.includes("throws"));
put("tick", "strategy/icp", { venture: "tick", profiles: [{ id: "bakers", who: "Bakery owners in towns" }] });
rep = JSON.parse(mentura(["triggers", "--venture", "tick", "--json"]).stdout);
expect("a trigger turned off no longer runs", rep.runs.filter((r: TriggerRun) => r.trigger === "throws").length === 1 && rep.triggers.find((x: { id: string }) => x.id === "throws").enabled === false);
expect("no failure is left open", rep.open.length === 0, JSON.stringify(rep.open));
// A crash of the runner itself (here a kit manifest that is not JSON) is kept by the hook and raised next time.
const badKits = join(ws, "bad-kits");
mkdirSync(join(badKits, "oops"), { recursive: true });
writeFileSync(join(badKits, "oops/kit.json"), "not json");
const tc2 = json(join(t, "naive.config.json"));
writeFileSync(join(t, "naive.config.json"), JSON.stringify({ ...tc2, kits: ["oops"] }, null, 2));
put("tick", "strategy/problem", { venture: "tick", statement: "Bakeries throw away a fifth of their bread daily", segment: "Neighbourhood bakeries", evidence: [] }, []);
const crash = spawnSync("node", [join(repo, "packages/naive/src/interfaces/cli/mentura.ts"), "strategy/problem", "write", "--venture", "tick", "--input", join(ws, "tick-strategy-problem.json"), "--as", "person"], { cwd: repo, encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws, NAIVE_KITS: badKits } });
expect("the write itself lands even when the trigger runner crashes", crash.status === 0, crash.stderr);
expect("the crash is kept for the next run", existsSync(join(t, ".naive/trigger-errors.jsonl")) && /JSON/.test(readFileSync(join(t, ".naive/trigger-errors.jsonl"), "utf8")));
writeFileSync(join(t, "naive.config.json"), JSON.stringify(tc2, null, 2));
run("packages/naive/src/router/orchestration/triggers.ts", [t, "--fire"]);
rep = JSON.parse(mentura(["triggers", "--venture", "tick", "--json"]).stdout);
expect("the next run raises the crash as a decision", rep.open.some((o: TriggerRun) => o.trigger === "runner" && /JSON/.test(o.error)), JSON.stringify(rep.open));
writeFileSync(join(t, ".naive/triggers.json"), "{ not json");
run("packages/naive/src/router/orchestration/triggers.ts", [t, "--fire"]);
rep = JSON.parse(mentura(["triggers", "--venture", "tick", "--json"]).stdout);
expect("an unreadable trigger state is kept aside and raised, not silently reset", rep.open.some((o: TriggerRun) => /could not be read; it is kept at/.test(o.error)), JSON.stringify(rep.open));

// V-9: a system of record notifies, and the summaries that read it are stale until written again.
const v = make("vee", ["--layers", "purpose"]);
mkdirSync(join(ws, "crm/customers"), { recursive: true });
writeFileSync(join(ws, "crm/customers/acme.json"), "{}\n");
mkdirSync(join(v, "knowledge"), { recursive: true });
writeFileSync(join(v, "knowledge/sources.json"), JSON.stringify({ sources: [{ id: "crm", connector: "filesystem", root: join(ws, "crm"), writes: "none" }], records: {} }));
mentura(["decide", "product-exists", "--venture", "vee", "--by", "Founder", "--answer", "No: it is still an idea", "--confirm", "product-exists"]);
put("vee", "product/vee-app", { id: "vee-app", name: "Vee", description: "For Acme" }, ["--derived-from", "crm://customers/acme.json"]);
put("vee", "product/other", { id: "other", name: "Other", description: "Reads nothing from the CRM" });
writeFileSync(join(v, "knowledge/where-used.json"), JSON.stringify({ facts: [{ id: "acme-name", parent: { route: "customers/acme", pointer: "/name" }, children: [{ source: "venture", path: "public/customers.md", match: { kind: "text", template: "{value}" }, status: "live", deliver: "manual" }] }] }));
const fresh = mentura(["product/vee-app", "read", "--venture", "vee"]);
expect("before any notification, a read says nothing about staleness", fresh.status === 0 && !/"stale"/.test(fresh.stdout));
const n = mentura(["notify", "--venture", "vee", "--source", "crm", "--path", "customers/acme.json", "--json"]);
const nr = JSON.parse(n.stdout);
expect("a notification marks the summary derived from the changed item stale", nr.stale.includes("product/vee-app.json") && !nr.stale.includes("product/other.json"), n.stdout + n.stderr);
expect("and every where-used child of a fact mastered in the changed record", nr.stale.includes("public/customers.md"));
const sr = mentura(["product/vee-app", "read", "--venture", "vee"]);
expect("a read of a stale summary says it is stale, since when and why", /"stale"/.test(sr.stdout) && /"source": "crm"/.test(sr.stdout), sr.stdout);
expect("mentura stale lists what is stale", /stale\s+product\/vee-app\.json/.test(mentura(["stale", "--venture", "vee"]).stdout));
await new Promise((r) => setTimeout(r, 5));
put("vee", "product/vee-app", { id: "vee-app", name: "Vee", description: "For Acme, renamed" }, ["--derived-from", "crm://customers/acme.json"]);
expect("writing the summary again makes it fresh", !/"stale"/.test(mentura(["product/vee-app", "read", "--venture", "vee"]).stdout) && !JSON.parse(mentura(["stale", "--venture", "vee", "--json"]).stdout).some((x: { file: string }) => x.file === "product/vee-app.json"));
expect("a source the venture does not have is refused", mentura(["notify", "--venture", "vee", "--source", "ramp", "--path", "x.json"]).status === 1);
expect("a change nothing reads marks nothing", /nothing reads what changed/.test(mentura(["notify", "--venture", "vee", "--source", "crm", "--path", "customers/zed.json"]).stdout));

// Z-4: adapters, verified by the framework's tests. The platform adapter is a stand-in for the app's.
const platformAdapter = join(ws, "platform-adapter.json");
// The app's own hook test sits beside its adapter file, named by a relative path, and runs from that folder.
writeFileSync(join(ws, "app-hooks-test.mjs"), `process.exit(process.cwd() === ${JSON.stringify(ws)} ? 0 : 1);\n`);
writeFileSync(platformAdapter, JSON.stringify({ name: "mentura", title: "Mentura (stand-in)", kind: "platform", reads: ["knowledge/sources.json"], files: [], skills: null, verify: ["packages/naive/src/store/connectors/eval.ts", "app-hooks-test.mjs"], sources: [], note: "A stand-in for the app's platform adapter" }));
const withPlatform = { NAIVE_PLATFORM_ADAPTER: platformAdapter };
const list = JSON.parse(mentura(["adapters", "--json"], withPlatform).stdout);
expect("Mentura is listed as the platform adapter beside the harness adapters", list[0]?.name === "mentura" && list[0].kind === "platform" && ["claude-code", "codex", "cursor"].every((x) => list.some((l: { name: string, kind: string }) => l.name === x && l.kind === "harness")));
const h = make("harnessed");
naive(["upgrade", h]);
const ad = mentura(["adapt", "claude-code", "--venture", "harnessed"]);
expect("mentura adapt writes Claude Code's entry file", ad.status === 0 && readFileSync(join(h, "CLAUDE.md"), "utf8") === `${CODE_OVER_DOCS}\n\n@AGENTS.md\n`, ad.stdout + ad.stderr);
expect("adapting the platform adapter into a venture is refused", mentura(["adapt", "mentura", "--venture", "harnessed"], withPlatform).status === 1);
expect("without NAIVE_PLATFORM_ADAPTER only the harness adapters are listed", JSON.parse(mentura(["adapters", "--json"]).stdout).every((l: { kind: string }) => l.kind === "harness"));
for (const name of ["claude-code", "codex", "cursor"]) {
  const r = JSON.parse(mentura(["adapters", "verify", name, "--json"]).stdout)[0];
  expect(`the ${name} adapter is verified: it passes the framework's adapter tests`, r.verified, JSON.stringify(r.results.filter((x: Result) => !x.passed)));
}
{
  // EE-230: the documents map and the artifacts list agree, so verify fails when they drift.
  const cc = JSON.parse(readFileSync(join(repo, "packages/naive/src/interfaces/adapters/claude-code.json"), "utf8")) as Adapter;
  expect("Claude Code's artifacts list yields every format its documents map names, with the same tool", documentGaps(cc).length === 0, documentGaps(cc).join("; "));
  expect("Claude Code lists a Claude doc, an artifact page, slides and a dashboard beside its document skills",
    ["claude-doc", "artifact-page", "slides", "dashboard", "pdf", "docx", "pptx", "xlsx"].every((id) => (cc.artifacts ?? []).some((x) => x.id === id)), JSON.stringify(cc.artifacts));
  const missing = documentGaps({ ...cc, artifacts: (cc.artifacts ?? []).filter((x) => x.id !== "pdf" && x.id !== "slides" && x.id !== "claude-doc") });
  expect("a documents format no artifacts entry yields is named", missing.length === 1 && /documents\.pdf uses the pdf skill, and no artifacts entry yields pdf/.test(missing[0]), missing.join("; "));
  const drifted = documentGaps({ ...cc, artifacts: (cc.artifacts ?? []).map((x) => (x.id === "artifact-page" ? { ...x, use: "a page builder" } : x)) });
  expect("an artifacts entry that yields the format with another tool is named", drifted.length === 1 && /documents\.html uses the artifact-design skill, then the Artifact tool, but the artifacts entries that yield html \(artifact-page, dashboard\)/.test(drifted[0]), drifted.join("; "));
  expect("a harness with no documents map has nothing to match", documentGaps({ artifacts: [] }).length === 0);
}
if (!process.env.NAIVE_SKIP_PLATFORM_VERIFY) {
  const m = mentura(["adapters", "verify", "mentura", "--json"], withPlatform);
  const mr = JSON.parse(m.stdout)[0];
  expect("a platform adapter is verified when it passes the tests it names: a framework test (the connector contract) and the app's own, relative to the adapter file and run from its folder", mr.verified && mr.results.length === 2, JSON.stringify(mr.results.filter((x: Result) => !x.passed)));
}

console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
