// Which rules apply to a repository that installed the kit (EE-790). A rule about Naive's product or about the kit's own
// code never does. Every other rule applies once the repository holds what the rule reads, so a new repository starts
// with few rules and takes on one more with each part it adopts. In the kit's own repository every rule applies.
import { listAt } from "../where.ts";
import type { Rule } from "./schema.ts";

const DECISIONS = "docs/decisions", VIEWS = "docs/master/README.md", BUILDS = "docs/master/builds", ROADMAP = "docs/master/roadmap/plan.json";
const own = (path: string): string => listAt(`packages/daedalus/${path}`);

/** What each rule about a repository reads, from the top of that repository. A rule with nothing named applies to any. */
export const NEEDS: Readonly<Record<string, readonly string[]>> = {
  "daedalus:builds": [BUILDS],
  "daedalus:citations": [VIEWS],
  "daedalus:code-placement": [own("scripts/layers.json"), own("scripts/code-placement.json")],
  "daedalus:config-manifest": [],
  "daedalus:contact-details": [own("src/checks/contact-details.json")],
  "daedalus:context-budgets": [VIEWS],
  "daedalus:decisions": [DECISIONS],
  "daedalus:decisions-ids": [DECISIONS],
  "daedalus:decisions-unsettled": [DECISIONS],
  "daedalus:deletions": ["docs/master/five-step"],
  "daedalus:dependency-rules": [own("scripts/dependency-rules.json")],
  "daedalus:design-docs": [VIEWS],
  "daedalus:design-grid": [],
  "daedalus:docs-claims": ["doc-claims.lock.json"],
  "daedalus:done": [own("src/done/open.json")],
  "daedalus:eslint": ["node_modules/eslint", "node_modules/@microsoft/eslint-formatter-sarif"],
  "daedalus:gap-table": [VIEWS],
  "daedalus:generated-blocks": ["daedalus.manifest.json"],
  "daedalus:groundwork": [],
  "daedalus:layer-rules": [own("scripts/layers.json"), own("scripts/layer-rules.json")],
  "daedalus:ledger-shape": ["docs/debt"],
  "daedalus:lost-sentences": [VIEWS],
  "daedalus:not-built": ["docs/debt/README.md", "docs/debt/not-built"],
  "daedalus:only-shrinks": [VIEWS],
  "daedalus:placement": [own("src/placement.json"), own("src/root.json")],
  "daedalus:preflight": [BUILDS],
  "daedalus:preflight-baselines": [],
  "daedalus:registries": [own("scripts/registries.json")],
  "daedalus:removals": ["docs/master/removals.json"],
  "daedalus:roadmap-coverage": [ROADMAP],
  "daedalus:roadmap-index": [ROADMAP],
  "daedalus:root": [own("src/root.json")],
  "daedalus:scan-code": [],
  "daedalus:scan-packages": [],
  "daedalus:scan-secrets": [],
  "daedalus:stack-register": [own("scripts/stack-register.json")],
  "daedalus:stack-rules": [own("scripts/stack-layers.json"), own("scripts/stack-rules.json")],
  "daedalus:standards-coverage": [own("src/standard/coverage.json")],
  "daedalus:subsystem.leaky-view": [VIEWS],
  "daedalus:subsystem.split-candidate": [VIEWS],
  "daedalus:subsystem.unrecognized": [VIEWS],
  "daedalus:view-header": [VIEWS],
  "daedalus:view-interfaces": [VIEWS],
  "daedalus:view-sections": [VIEWS],
};

/** Why a rule does not apply to a repository that installed the kit, or null when it does. `missing` is what of its needs is not there. Pure. */
export const notApplicable = (rule: Rule, missing: readonly string[]): string | null => {
  if (rule.subject === "product" || rule.subject === "business") return "it is about Naive's own product";
  if (rule.subject === "kit") return "it is about Daedalus's own code";
  if (rule.id === "daedalus:draft") return "it reads one page: run daedalus draft <page>";
  if (rule.run._tag === "command" && rule.run.argv.length === 0) return "no check is written for it yet";
  return missing.length === 0 ? null : `this repository has no ${missing.join(" and no ")}`;
};
