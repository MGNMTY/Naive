// Acceptance tests for the Strategy (APQC 1.0) level 1 function contract.
// Sources on main: docs/master/B1-levels-0-to-6/README.md (section 11, open work item 5; PR #996),
// docs/master/C2-1-strategy-apqc-1-0/README.md (section 5, level 1 boundary),
// packages/naive/src/roles/strategy-lead/role.json, and packages/naive/src/functions/strategy/function.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Schema } from "effect";
import {
  CONTRACT_SLOTS,
  contractRule,
  Element,
  holes,
  isHole,
  isProposed,
  isVerified,
  open,
  personRule,
  proposals,
  treeProblems,
  verifiedSlots,
  type Input,
  type Output,
} from "../metamodel/element.ts";
import { elementNodes, slotNodeOf, stateCounts } from "../metamodel/element-nodes.ts";
import { pcfElements } from "../metamodel/pcf-elements.ts";
import { e1 } from "./pcf/p1-0.ts";
import { elements as strategyElements } from "./pcf/index.ts";
import {
  confirmStrategyContract,
  STRATEGY_CONTROLS,
  STRATEGY_CONTRACT_SLOTS,
  STRATEGY_CONTRACT_SOURCES,
  STRATEGY_INPUTS,
  STRATEGY_MECHANISM,
  STRATEGY_OUTPUTS,
  verifyStrategyContract,
} from "./level-1-contract.ts";
import { owed } from "../../records/record-type.ts";
import { elementId } from "../../core/element-id.ts";
const ref = (id: string) => owed(id, "record-type", "a name a test uses");

const proc = (id: string, parent: string, inputs: readonly Input[], outputs: readonly Output[]): Element => ({
  ...open({ id, level: 3, parent: elementId(parent), pcf_id: null }),
  inputs,
  outputs,
});

test("Strategy (APQC 1.0) decodes, keeps APQC words verbatim, declares its 6 sourced slots without self-confirming, and leaves undecided slots open", () => {
  const decodedExit = Schema.decodeUnknownExit(Element)(e1);
  assert.equal(decodedExit._tag, "Success");
  const decoded = decodedExit.value;
  assert.equal(decoded.id, "1.0");
  assert.equal(decoded.level, 1);
  assert.equal(decoded.parent, "0");
  assert.equal(decoded.pcf_id, 10002);

  // Source in PR is Declared (not self-confirmed as Verified).
  for (const name of STRATEGY_CONTRACT_SLOTS) {
    const value = decoded[name];
    assert.equal(isHole(value), false, `${name} must not be a hole`);
    assert.equal(isProposed(value), false, `${name} must not be a proposal`);
    assert.equal(isVerified(value), false, `${name} must not self-confirm before a person confirm act`);
    assert.equal(slotNodeOf(decoded, name).state, "declared");
  }

  // Slots not decided in C2.1 section 5 stay honest holes or existing graded proposals.
  assert.equal(isHole(decoded.trigger), true);
  assert.equal(isHole(decoded.conditions), true);
  assert.equal(isHole(decoded.arrows), true);
  assert.equal(isProposed(decoded.verb.generic), true);
  assert.equal(isProposed(decoded.verb.content), true);

  assert.deepEqual(holes(decoded), ["trigger", "conditions", "arrows"]);
  assert.deepEqual(proposals(decoded), ["verb.generic", "verb.content"]);
  assert.deepEqual(verifiedSlots(decoded), []);
});

test("confirmStrategyContract refuses an agent and verifies all 6 declared slots only for a person", () => {
  const refused = confirmStrategyContract(e1, "agent");
  assert.equal(refused.ok, false);
  if (!refused.ok) {
    assert.equal(refused.rule, "authority");
  }

  const confirmed = confirmStrategyContract(e1, "person");
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;

  assert.deepEqual(verifiedSlots(confirmed.element), [...STRATEGY_CONTRACT_SLOTS]);
  for (const name of STRATEGY_CONTRACT_SLOTS) {
    const slot = slotNodeOf(confirmed.element, name);
    assert.equal(slot.state, "verified", `${name} must be verified after person confirm`);
    assert.equal(slot.data.method, "person");
    assert.equal(slot.refused, null);
  }
  assert.equal(elementNodes(confirmed.element).state, "hole");
});

test("Strategy level 1 boundary matches C2.1 section 5 inputs, outputs, controls, mechanism and source refs", () => {
  assert.equal(STRATEGY_CONTRACT_SOURCES.b1, "docs/master/B1-levels-0-to-6/README.md");
  assert.equal(STRATEGY_CONTRACT_SOURCES.c21, "docs/master/C2-1-strategy-apqc-1-0/README.md");
  assert.equal(STRATEGY_CONTRACT_SOURCES.role, "packages/naive/src/roles/strategy-lead/role.json");
  assert.equal(STRATEGY_CONTRACT_SOURCES.function, "packages/naive/src/functions/strategy/function.json");

  assert.deepEqual(
    STRATEGY_INPUTS.map((i) => i.record.id),
    [
      "stakeholder-list",
      "money-summary",
      "product",
      "product-capability",
      "marketing-brand",
      "marketing-message",
      "budget",
      "ownership",
      "team-plan",
      "validation-team",
      "bug",
      "connection",
      "venture-goal",
      "people",
    ],
  );

  const storedOutputs = STRATEGY_OUTPUTS.filter((o) => o.type === "stored").map((o) => o.record.id);
  const compiledOutputs = STRATEGY_OUTPUTS.filter((o) => o.type === "compiled").map((o) => o.record.id);
  assert.deepEqual(storedOutputs, [
    "mission",
    "values",
    "vision",
    "value-proposition",
    "goal",
    "strategic-initiative",
    "stakeholder-profile",
    "business-model",
    "customer-experience-strategy",
    "long-term-strategy",
  ]);
  assert.deepEqual(compiledOutputs, [
    "one-pager",
    "business-plan",
    "pitch-deck",
    "swot",
    "strategic-plan",
  ]);

  assert.deepEqual(
    STRATEGY_CONTROLS.map((c) => c.ref.id),
    [
      "decision-rights",
      "delegation",
      "founder-agreement",
      "publication-policy",
      "venture-phase",
      "exit-criteria",
    ],
  );
  assert.equal(STRATEGY_MECHANISM.role.id, "strategy-lead");
  assert.equal(STRATEGY_MECHANISM.place, "inside");
});

test("personRule and element-slot refuse non-person verification on any Strategy level 1 contract slot", () => {
  const confirmed = confirmStrategyContract(e1, "person");
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;

  assert.deepEqual(personRule(confirmed.element), []);
  for (const slot of CONTRACT_SLOTS) {
    const mutated: Element = {
      ...confirmed.element,
      [slot]: { _tag: "Verified", value: isVerified(confirmed.element[slot]) ? confirmed.element[slot].value : [], method: "producer" },
    };
    const problems = personRule(mutated);
    assert.equal(problems.length, 1);
    assert.equal(problems[0]?.rule, "contract-by-person");
    const slotNode = slotNodeOf(mutated, slot);
    assert.equal(slotNode.state, "declared");
    assert.match(slotNode.refused ?? "", /level 1 contract/);
  }
});

test("once person-confirmed, contractRule enforces Strategy (1.0) boundary against level 3 process I/O", () => {
  const confirmed = confirmStrategyContract(e1, "person");
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;

  const groups = strategyElements.filter((el) => el.level === 2 && el.parent === "1.0");
  assert.equal(groups.length, 4);

  const validByGroup: Record<string, readonly Element[]> = {
    "1.1": [
      proc(
        "1.1.4",
        "1.1",
        [{ record: ref("venture-goal"), place: "inside" }, { record: ref("people"), place: "inside" }],
        [{ record: ref("vision"), type: "stored", place: "inside" }],
      ),
    ],
    "1.2": [
      proc(
        "1.2.1",
        "1.2",
        [{ record: ref("vision"), place: "inside" }, { record: ref("product"), place: "inside" }],
        [{ record: ref("mission"), type: "stored", place: "inside" }],
      ),
    ],
    "1.3": [],
    "1.4": [],
  };
  assert.deepEqual(contractRule(confirmed.element, groups, (g) => validByGroup[g] ?? []), []);

  const badInput: Record<string, readonly Element[]> = {
    ...validByGroup,
    "1.3": [
      proc(
        "1.3.1",
        "1.3",
        [{ record: ref("undeclared-bank-feed"), place: "inside" }],
        [{ record: ref("strategic-initiative"), type: "stored", place: "inside" }],
      ),
    ],
  };
  const inProblems = contractRule(confirmed.element, groups, (g) => badInput[g] ?? []);
  assert.equal(inProblems.length, 1);
  assert.equal(inProblems[0]?.rule, "outside-contract");
  assert.match(inProblems[0]?.detail ?? "", /undeclared-bank-feed/);

  const badOutput: Record<string, readonly Element[]> = {
    ...validByGroup,
    "1.4": [
      proc(
        "1.4.1",
        "1.4",
        [{ record: ref("money-summary"), place: "inside" }],
        [{ record: ref("undeclared-payroll-run"), type: "stored", place: "inside" }],
      ),
    ],
  };
  const outProblems = contractRule(confirmed.element, groups, (g) => badOutput[g] ?? []);
  assert.equal(outProblems.length, 1);
  assert.equal(outProblems[0]?.rule, "outside-contract");
  assert.match(outProblems[0]?.detail ?? "", /undeclared-payroll-run/);
});

test("pcfElements tree passes and verifyStrategyContract distinguishes declared vs person-confirmed without throwing", () => {
  assert.deepEqual(treeProblems(pcfElements), []);
  const counts = stateCounts(pcfElements);
  assert.ok(counts.slots.declared >= STRATEGY_CONTRACT_SLOTS.length);

  const groups = strategyElements.filter((el) => el.level === 2 && el.parent === "1.0");
  const procs = (g: string) => strategyElements.filter((el) => el.level === 3 && el.parent === g);

  const declaredCheck = verifyStrategyContract(e1, groups, procs);
  assert.equal(declaredCheck.ok, false);
  assert.equal(declaredCheck.decodeError, null);
  assert.deepEqual(declaredCheck.declaredSlots, [...STRATEGY_CONTRACT_SLOTS]);
  assert.deepEqual(declaredCheck.verifiedSlots, []);

  const confirmed = confirmStrategyContract(e1, "person");
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;

  const confirmedCheck = verifyStrategyContract(confirmed.element, groups, procs);
  assert.equal(confirmedCheck.ok, true);
  assert.equal(confirmedCheck.decodeError, null);
  assert.deepEqual(confirmedCheck.problems, []);
  assert.deepEqual(confirmedCheck.verifiedSlots, [...STRATEGY_CONTRACT_SLOTS]);

  const invalid = verifyStrategyContract({ id: "1.0" }, groups, () => []);
  assert.equal(invalid.ok, false);
  assert.equal(invalid.elementState, null);
  assert.notEqual(invalid.decodeError, null);
});
