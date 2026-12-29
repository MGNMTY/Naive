// Unified Rule Registry schema, derived state, and pure validation (rule-registry/README.md, EE-392, EE-429 to EE-436).
// Imports only Effect; zero packages/naive imports.
import { Schema } from "effect";

/** Permanent rule id pattern: <namespace>:<rule> with optional dotted member. */
export const RULE_ID_PATTERN = /^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)?$/;

export const RuleId = Schema.String.check(Schema.isPattern(RULE_ID_PATTERN));
export type RuleId = typeof RuleId.Type;

/** What a rule judges; the move verdict is derived from it (EE-429). */
export const Subject = Schema.Literals(["tree", "binding", "kit", "product", "business"]);
export type Subject = typeof Subject.Type;

/** Where a rule sits in the kit extraction sequence (EE-429). */
export const Move = Schema.Literals(["in-kit", "step-8", "step-9", "stays"]);
export type Move = typeof Move.Type;

/** How a rule lands in the suite (EE-431). */
export const Lands = Schema.Literals(["advisory", "registered", "required"]);
export type Lands = typeof Lands.Type;

/** Severity of findings emitted by a rule. */
export const Severity = Schema.Literals(["error", "advisory"]);
export type Severity = typeof Severity.Type;

/** How a rule runs: a command with argv, TLC on a model config, or `none` while its own check is not written (EE-431). */
export const RuleRun = Schema.Union([
  Schema.Struct({
    _tag: Schema.Literal("command"),
    argv: Schema.Array(Schema.String),
  }),
  Schema.Struct({
    _tag: Schema.Literal("tlc"),
  }),
  Schema.Struct({
    _tag: Schema.Literal("none"),
  }),
]);
export type RuleRun = typeof RuleRun.Type;

/** Retirement metadata; once retired, a rule id stays spent forever (EE-434). */
export const RuleRetirement = Schema.Struct({
  on: Schema.String,
  why: Schema.String,
  by: Schema.String,
});
export type RuleRetirement = typeof RuleRetirement.Type;

/** One rule record in the unified Daedalus Rule Registry. */
export const Rule = Schema.Struct({
  id: RuleId,
  about: Schema.String,
  subject: Subject,
  move: Move,
  file: Schema.String,
  run: RuleRun,
  says: Schema.String,
  list: Schema.optional(Schema.String),
  lands: Lands,
  severity: Severity,
  before_required: Schema.Array(Schema.String),
  decisions: Schema.Array(Schema.String),
  retired: Schema.optional(RuleRetirement),
});
export type Rule = typeof Rule.Type;

/** Six derived lifecycle states matching RuleLife.tla and rule-registry/README.md. */
export const RULE_STATES = ["written", "registered", "advisory", "required", "failing", "retired"] as const;
export type RuleState = (typeof RULE_STATES)[number];

/** Consumer-side facts from which a rule's state is derived on every read. */
export interface RuleFacts {
  readonly registered: boolean;
  readonly wired: boolean;
  readonly advisory: boolean;
  readonly required: boolean;
  readonly lastRun: "pass" | "fail" | null;
  readonly retired: boolean;
}

/**
 * Pure rule state derivation matching rule-registry/README.md.
 * retired sits above everything; advisory sits above failing because advisory
 * findings report without failing a build.
 */
export function ruleState(f: RuleFacts): RuleState {
  if (f.retired) return "retired";
  if (!f.registered || !f.wired) return "written";
  if (f.advisory) return "advisory";
  if (f.lastRun === "fail") return "failing";
  if (f.required) return "required";
  return "registered";
}

/** Derives the default move verdict from a rule's subject (EE-429). Pure. */
export function moveForSubject(subject: Subject): Move {
  if (subject === "kit") return "in-kit";
  if (subject === "tree" || subject === "binding") return "in-kit";
  return "stays";
}

export type RegistryFindingRule =
  | "InvalidRuleId"
  | "DuplicateRuleId"
  | "UnsortedRegistry"
  | "PromotionGateBlocked"
  | "SeverityMismatch"
  | "EmptyField";

export interface RegistryFinding {
  readonly rule: RegistryFindingRule;
  readonly ruleId: string;
  readonly detail: string;
}

/** Validates all Rule Registry invariants on any copy of the rules array. Pure. */
export function validateRegistry(rules: readonly Rule[]): RegistryFinding[] {
  const findings: RegistryFinding[] = [];
  const seen = new Set<string>();
  let prevId: string | null = null;

  for (const r of rules) {
    if (!RULE_ID_PATTERN.test(r.id)) {
      findings.push({
        rule: "InvalidRuleId",
        ruleId: r.id,
        detail: `rule id "${r.id}" does not match <namespace>:<rule>[.<member>]`,
      });
    }
    if (seen.has(r.id)) {
      findings.push({
        rule: "DuplicateRuleId",
        ruleId: r.id,
        detail: `duplicate rule id: ${r.id}`,
      });
    }
    seen.add(r.id);

    if (prevId !== null && r.id < prevId) {
      findings.push({
        rule: "UnsortedRegistry",
        ruleId: r.id,
        detail: `rule "${r.id}" is out of lexicographical order after "${prevId}"`,
      });
    }
    prevId = r.id;

    if (!r.about.trim() || !r.says.trim() || !r.file.trim()) {
      findings.push({
        rule: "EmptyField",
        ruleId: r.id,
        detail: `rule "${r.id}" must have non-empty about, says, and file fields`,
      });
    }

    if (r.lands === "required" && r.before_required.length > 0) {
      findings.push({
        rule: "PromotionGateBlocked",
        ruleId: r.id,
        detail: `required rule "${r.id}" still has ${r.before_required.length} unsettled before_required item(s)`,
      });
    }

    if (r.lands === "advisory" && r.severity !== "advisory") {
      findings.push({
        rule: "SeverityMismatch",
        ruleId: r.id,
        detail: `advisory rule "${r.id}" must have severity "advisory", got "${r.severity}"`,
      });
    }
    if (r.lands === "required" && r.severity !== "error") {
      findings.push({
        rule: "SeverityMismatch",
        ruleId: r.id,
        detail: `required rule "${r.id}" must have severity "error", got "${r.severity}"`,
      });
    }
  }

  return findings;
}
