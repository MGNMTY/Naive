// The count of inputs that state nothing about a changed record: each rule on made-up elements, and the real elements.
//   node packages/naive/src/checks/check-inputs-on-change-test.ts
import { owed } from "../records/record-type.ts";
import { elementId } from "../core/element-id.ts";
import { hole, proposed, type Element, type InputOnChange } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { BASELINE, countsOf, over, STATABLE, statedInputs, unknownAnswers } from "./check-inputs-on-change.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const ref = (id: string) => owed(id, "record-type", "a name a test uses");
const input = (id: string, changed?: InputOnChange["changed"]): InputOnChange =>
  changed === undefined ? { record: ref(id), place: "inside" } : { record: ref(id), place: "inside", changed };
// An element whose inputs slot holds what the test gives it. The cast stands for the build's one change to Input.
const element = (id: string, inputs: unknown): Element => ({
  id, level: 3, parent: elementId("1.1"), pcf_id: null,
  verb: { generic: hole("x"), content: hole("x") }, object: hole("x"),
  outputs: hole("x"), output_types: hole("x"), inputs: inputs as Element["inputs"], controls: hole("x"),
  mechanism: hole("x"), trigger: hole("x"), conditions: hole("x"), purpose: hole("x"), arrows: hole("x"),
});

// What is counted.
ok("a declared list of inputs is counted", statedInputs(element("a", [input("price-list"), input("goal")])).length === 2);
ok("a proposed list of inputs is counted, because a proposal still names what the element reads", statedInputs(element("a", proposed([input("price-list")], "a test"))).length === 1);
ok("a hole states no input", statedInputs(element("a", hole("not derived yet"))).length === 0);

const made = [
  element("a", [input("price-list"), input("goal", "raise-at-gate"), input("contract", "run-again")]),
  element("b", [input("survey", "leave")]),
  element("c", hole("not derived yet")),
];
const counts = countsOf(made);
ok("elements with no stated input are not counted as stating any", counts.elements === 2 && counts.inputs === 4, counts);
ok("an input with no answer is counted as stating nothing, and one with any of the three is not", counts.unstated === 1, counts);
ok("each answer is counted on its own", counts["raise-at-gate"] === 1 && counts["run-again"] === 1 && counts.leave === 1, counts);

// The answers an input may state.
ok("the three answers are accepted", unknownAnswers(made).length === 0, unknownAnswers(made));
const wrong = unknownAnswers([element("d", [input("price-list", "sometimes" as never)])]);
ok("an answer outside the three fails and names the element and the record type", wrong.length === 1 && wrong[0]!.includes("d:") && wrong[0]!.includes("price-list") && wrong[0]!.includes("sometimes"), wrong);

// The baseline.
ok("a count at the baseline passes", over(10, 10, true).length === 0);
ok("a count below the baseline passes", over(9, 10, true).length === 0);
ok("one more input that states nothing than the baseline fails, once an input can state an answer", over(11, 10, true).length === 1, over(11, 10, true));
ok("the same count is reported and not held while no input can state an answer", over(11, 10, false).length === 0);

// The real elements.
const real = countsOf(pcfElements);
ok("every element is read", pcfElements.length > 2000 && real.elements > 0, { elements: pcfElements.length, withInputs: real.elements });
ok("every input states an answer or states nothing", real.unstated + real["raise-at-gate"] + real["run-again"] + real.leave === real.inputs, real);
ok("no input of a real element states an answer outside the three", unknownAnswers(pcfElements).length === 0, unknownAnswers(pcfElements).slice(0, 3));
ok("the count is held at the baseline from the day an input can state an answer", !STATABLE || real.unstated <= BASELINE, { unstated: real.unstated, baseline: BASELINE });
ok("no real input states an answer while no input can", STATABLE || real.unstated === real.inputs, real);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
