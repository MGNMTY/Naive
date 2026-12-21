// Strategy (APQC 1.0) level 1 function contract.
// Every value below is transcribed directly from merged, person-verified sources on main:
// - docs/master/B1-levels-0-to-6/README.md (section 11 and open work item 5, merged in PR #996)
// - docs/master/C2-1-strategy-apqc-1-0/README.md (section 5, level 1 boundary, verified 2026-12-15 14:51Z)
// - packages/naive/src/roles/strategy-lead/role.json (accountable role for 1.0)
// - packages/naive/src/functions/strategy/function.json (standing purpose)
// Per B1 and engine/kinds/element-slot.ts, a pull request declares slot values (state: declared), and
// only a separate person confirm act transitions those declared level 1 slots to verified (method: "person").
// Slots not decided in those sources (trigger, conditions, arrows) remain holes, and verb keeps its graded proposals.
import { Schema } from "effect";
import {
  CONTRACT_SLOTS,
  contractRule,
  Element,
  isHole,
  isProposed,
  isVerified,
  personRule,
  verifiedSlots,
  type Control,
  type Input,
  type Mechanism,
  type Output,
  type OutputType,
  type Problem,
} from "../metamodel/element.ts";
import { BUSINESS } from "../../core/element-id.ts";
import { DecisionRights } from "../../records/types/decision-rights.record.ts";
import { Delegation } from "../../records/types/delegation.record.ts";
import { ExitCriteria } from "../../records/types/exit-criteria.record.ts";
import { FounderAgreement } from "../../records/types/founder-agreement.record.ts";
import { PublicationPolicy } from "../../records/types/publication-policy.record.ts";
import { Budget } from "../../records/types/budget.record.ts";
import { Bug } from "../../records/types/bug.record.ts";
import { BusinessModel } from "../../records/types/business-model.record.ts";
import { Connection } from "../../records/types/connection.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { MarketingBrand } from "../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../records/types/marketing-message.record.ts";
import { Mission } from "../../records/types/mission.record.ts";
import { MoneySummary } from "../../records/types/money-summary.record.ts";
import { Ownership } from "../../records/types/ownership.record.ts";
import { People } from "../../records/types/people.record.ts";
import { Product } from "../../records/types/product.record.ts";
import { ProductCapability } from "../../records/types/product-capability.record.ts";
import { StrategicInitiative } from "../../records/types/strategic-initiative.record.ts";
import { Swot } from "../../records/types/swot.record.ts";
import { TeamPlan } from "../../records/types/team-plan.record.ts";
import { ValidationTeam } from "../../records/types/validation-team.record.ts";
import { ValueProposition } from "../../records/types/value-proposition.record.ts";
import { Values } from "../../records/types/values.record.ts";
import { Vision } from "../../records/types/vision.record.ts";
import { owed } from "../../records/record-type.ts";
import { elementNodes, slotNodeOf } from "../metamodel/element-nodes.ts";
import { transition, type By } from "../../engine/kinds/element-slot.ts";
import type { ElementState } from "../../engine/kinds/element.ts";

/** Repository sources on main from which Strategy's (APQC 1.0) level 1 contract is transcribed. */
export const STRATEGY_CONTRACT_SOURCES = {
  b1: "docs/master/B1-levels-0-to-6/README.md",
  c21: "docs/master/C2-1-strategy-apqc-1-0/README.md",
  role: "packages/naive/src/roles/strategy-lead/role.json",
  function: "packages/naive/src/functions/strategy/function.json",
} as const;

/** The 6 slots of 1.0 that have decided sources on main and are declared by this contract. */
export const STRATEGY_CONTRACT_SLOTS = [
  "outputs",
  "output_types",
  "inputs",
  "controls",
  "mechanism",
  "purpose",
] as const;
export type StrategyContractSlot = typeof STRATEGY_CONTRACT_SLOTS[number];

/** Boundary inputs crossing into Strategy (1.0), verbatim from docs/master/C2-1-strategy-apqc-1-0/README.md section 5. */
export const STRATEGY_INPUTS: readonly Input[] = [
  { record: owed("stakeholder-list", "computation", "the computed union of the stakeholder classes (decided 2026-12-15); its computation module is not built"), place: "inside" },
  { record: MoneySummary, place: "inside" },
  { record: Product, place: "inside" },
  { record: ProductCapability, place: "inside" },
  { record: MarketingBrand, place: "inside" },
  { record: MarketingMessage, place: "inside" },
  { record: Budget, place: "inside" },
  { record: Ownership, place: "inside" },
  { record: TeamPlan, place: "inside" },
  { record: ValidationTeam, place: "inside" },
  { record: Bug, place: "inside" },
  { record: Connection, place: "inside" },
  { record: owed("venture-goal", "record-type", "the Strategy view names it as an input beside its own goal output; no record type of that name exists"), place: "inside" },
  { record: People, place: "inside" },
];

/** Boundary outputs produced by Strategy (1.0), verbatim from docs/master/C2-1-strategy-apqc-1-0/README.md section 5. */
export const STRATEGY_OUTPUTS: readonly Output[] = [
  { record: Mission, type: "stored", place: "inside" },
  { record: Values, type: "stored", place: "inside" },
  { record: Vision, type: "stored", place: "inside" },
  { record: ValueProposition, type: "stored", place: "inside" },
  { record: Goal, type: "stored", place: "inside" },
  { record: StrategicInitiative, type: "stored", place: "inside" },
  { record: owed("stakeholder-profile", "record-type", "the Strategy view names it; no record type exists"), type: "stored", place: "inside" },
  { record: BusinessModel, type: "stored", place: "inside" },
  { record: owed("customer-experience-strategy", "record-type", "the Strategy view names it; no record type exists"), type: "stored", place: "inside" },
  { record: owed("long-term-strategy", "record-type", "the Strategy view names it; no record type exists"), type: "stored", place: "inside" },
  { record: owed("one-pager", "document-kind", "a document compiled from records, not a record type; its document kind module is not built"), type: "compiled", place: "inside" },
  { record: owed("business-plan", "document-kind", "a document compiled from records, not a record type; its document kind module is not built"), type: "compiled", place: "inside" },
  { record: owed("pitch-deck", "document-kind", "a document compiled from records, not a record type; its document kind module is not built"), type: "compiled", place: "inside" },
  { record: Swot, type: "compiled", place: "inside" },
  { record: owed("strategic-plan", "record-type", "the Strategy view names it; no record type exists"), type: "compiled", place: "inside" },
];

/** Output types present in STRATEGY_OUTPUTS (stored master records and compiled key documents at 1.0). */
export const STRATEGY_OUTPUT_TYPES: readonly OutputType[] = ["stored", "compiled"];

/** Venture-level controls governing Strategy (1.0), verbatim from docs/master/C2-1-strategy-apqc-1-0/README.md section 5. */
export const STRATEGY_CONTROLS: readonly (typeof Control.Type)[] = [
  { ref: DecisionRights, source: BUSINESS },
  { ref: Delegation, source: BUSINESS },
  { ref: FounderAgreement, source: BUSINESS },
  { ref: PublicationPolicy, source: BUSINESS },
  { ref: owed("venture-phase", "control", "the phase is a field of the venture record, not a record type of its own"), source: BUSINESS },
  { ref: ExitCriteria, source: BUSINESS },
];

/** Accountable mechanism for Strategy (1.0) from packages/naive/src/roles/strategy-lead/role.json (raci: accountable on 1.0). */
export const STRATEGY_MECHANISM: Mechanism = { role: owed("strategy-lead", "role", "the role library sits above the functions, so no role module can be imported here yet"), place: "inside" };

/** Standing purpose of Strategy (1.0), verbatim from packages/naive/src/functions/strategy/function.json. */
export const STRATEGY_PURPOSE =
  "Decide what the venture is for, whom it serves and what it will not do, and check those choices against the evidence on a fixed cadence.";

/** The 6 declared level 1 contract slots of Strategy (APQC 1.0). Confirmation is a separate person-only act. */
export const STRATEGY_LEVEL_1_CONTRACT = {
  outputs: STRATEGY_OUTPUTS,
  output_types: STRATEGY_OUTPUT_TYPES,
  inputs: STRATEGY_INPUTS,
  controls: STRATEGY_CONTROLS,
  mechanism: STRATEGY_MECHANISM,
  purpose: STRATEGY_PURPOSE,
} as const;

export type ConfirmContractResult =
  | { readonly ok: true; readonly element: Element }
  | { readonly ok: false; readonly slot: StrategyContractSlot; readonly rule: string; readonly why: string };

/**
 * Applies a confirm act to Strategy's 6 declared contract slots through the element-slot state machine.
 * Only a person ("person") is admitted; an agent is refused under rule "authority" (B1, element-slot.ts). Pure.
 */
export function confirmStrategyContract(element: Element, by: By): ConfirmContractResult {
  const next: Record<string, unknown> = { ...element };
  for (const slot of STRATEGY_CONTRACT_SLOTS) {
    const current = slotNodeOf(element, slot);
    const step = transition({ s: current.state, data: current.data }, "confirm", by, {});
    if (step.refused) {
      return { ok: false, slot, rule: step.refused.rule, why: step.refused.why };
    }
    if (step.held) {
      return { ok: false, slot, rule: "held", why: "confirm was held for a person" };
    }
    const raw = element[slot];
    if (isHole(raw) || isProposed(raw)) {
      return { ok: false, slot, rule: "not-declared", why: `${slot} must be declared before confirmation` };
    }
    const value = isVerified(raw) ? raw.value : raw;
    next[slot] = { _tag: "Verified", value, method: "person" };
  }
  return { ok: true, element: next as Element };
}

export interface StrategyContractVerification {
  readonly ok: boolean;
  readonly elementState: ElementState | null;
  readonly decodeError: string | null;
  readonly problems: readonly Problem[];
  readonly declaredSlots: readonly string[];
  readonly verifiedSlots: readonly string[];
}

/**
 * Verifies Strategy (1.0) against the metamodel schema, person-only level 1 confirmation rules,
 * element-slot node states for the 6 sourced contract slots, and level 2/3 boundary containment. Pure; never throws.
 */
export function verifyStrategyContract(
  element: unknown,
  groups: readonly Element[],
  processesOf: (_group: string) => readonly Element[],
): StrategyContractVerification {
  const decodedExit = Schema.decodeUnknownExit(Element)(element);
  if (decodedExit._tag === "Failure") {
    return {
      ok: false,
      elementState: null,
      decodeError: String(decodedExit.cause),
      problems: [],
      declaredSlots: [],
      verifiedSlots: [],
    };
  }
  const decoded = decodedExit.value;
  const node = elementNodes(decoded);
  const verified = verifiedSlots(decoded);
  const declared = STRATEGY_CONTRACT_SLOTS.filter((slot) => slotNodeOf(decoded, slot).state === "declared");
  const problems: Problem[] = [
    ...personRule(decoded),
    ...contractRule(decoded, groups, processesOf),
  ];
  const allContractSlotsConfirmed = CONTRACT_SLOTS.every((slot) => {
    const value = decoded[slot];
    return isVerified(value) && value.method === "person";
  });
  const allSourcedSlotNodesVerified = STRATEGY_CONTRACT_SLOTS.every((slot) => {
    const slotNode = slotNodeOf(decoded, slot);
    return slotNode.state === "verified" && slotNode.data.method === "person" && slotNode.refused === null;
  });
  const ok =
    problems.length === 0 &&
    allContractSlotsConfirmed &&
    allSourcedSlotNodesVerified;
  return { ok, elementState: node.state, decodeError: null, problems, declaredSlots: declared, verifiedSlots: verified };
}
