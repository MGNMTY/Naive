// A role's instructions come from its role.json alone (EE-346): what the renderer shows for the fields every role
// carries, the guidance it keeps as data, and the rules every role ends with.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderRole, HOLDER, ALWAYS } from "./render.ts";
import { loadRoles, NAIVE_ROLES, naiveRoles } from "./roles.ts";
import type { Role } from "../records/types/records.d.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 400)}`}`); if (!ok) failed++; };

const role: Role = {
  id: "bookkeeper", name: "Bookkeeper", kind: "agent", function: "finance", description: "Keeps the books.",
  grantable_classes: [], default_tier: "workhorse", lint_suites: [], verified_by: "finance-lead", level: 3,
  pcf: [{ id: "9.3", raci: "accountable" }], reads: ["money-account"], artifacts: [{ record_type: "money-summary" }],
  guidance: [{ heading: "What it decides", body: "- the chart of accounts" }, { heading: "never", body: "- Move money." }],
};
const text = renderRole(role, (id) => (id === "9.3" ? "Perform general accounting and reporting" : undefined));
expect("the title, description and the holder line of its kind", text.startsWith("# Bookkeeper\n\nKeeps the books.\n\n" + HOLDER.agent));
expect("the facts line from its fields", text.includes("Function: finance. Default tier: workhorse. Level: SFIA 3. Verified by: finance-lead."));
expect("what it answers for, with the PCF element's name", text.includes("- APQC PCF 9.3, Perform general accounting and reporting: accountable."));
expect("what it reads and makes", text.includes("- You read `money-account`.") && text.includes("- You make `money-summary`."));
expect("its guidance, under its own heading", text.includes("## What it decides\n\n- the chart of accounts"));
expect("its own never lines, then the rules every role keeps", text.includes("## What you never do\n\n- Move money.\n" + ALWAYS.map((x) => `- ${x}`).join("\n")));
const bare = renderRole({ ...role, artifacts: [], guidance: [] });
expect("a role that makes no record type says so", bare.includes("- You make no record type of your own yet."));
expect("a role's own holder line replaces its kind's", renderRole({ ...role, holder: "Only on Tuesdays." }).includes("\n\nOnly on Tuesdays.\n\n"));

// Every role in the library and in Naive's own scope renders, and none keeps a SKILL.md beside it.
for (const [scope, roles] of [["library", loadRoles()], ["naive", naiveRoles()]] as const) {
  const bad = [...roles.values()].filter((r) => !renderRole(r).includes("## What you never do"));
  expect(`every ${scope} role renders its instructions (${roles.size})`, bad.length === 0, bad.map((r) => r.id));
}
const repo = new URL("../../../..", import.meta.url).pathname;
const kept = [...loadRoles().keys()].map((id) => `packages/naive/src/roles/${id}/SKILL.md`).concat([...naiveRoles().keys()].map((id) => `${NAIVE_ROLES}/${id}/SKILL.md`)).filter((f) => existsSync(join(repo, f)));
expect("no role keeps a hand-written SKILL.md beside its role.json", kept.length === 0, kept);

process.exit(failed ? 1 : 0);
