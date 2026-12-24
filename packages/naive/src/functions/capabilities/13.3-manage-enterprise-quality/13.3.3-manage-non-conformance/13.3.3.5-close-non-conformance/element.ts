import { E13_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BlamelessCausesControl, Founder } from "../../../../shared/owed.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";

// APQC PCF 8.0, element 17497, name: "Close non-conformance"
// APQC PCF 8.0, element 17497, definition: "Closing nonconformance. Perform all the final processes related to the nonconformance, including documenting root causes. Document corrective and preventive actions."
// Ours, printed from the slots below, name: "Close each issue with work whose repair a person has reviewed"
// Ours, printed from the slots below, definition: "Close each issue with work whose repair a person has reviewed, so that what has gone wrong with work whose repair a person has reviewed is put right, and does not come back. What went wrong is stated by the postmortem record. Whom it harms, and how badly, is stated by the postmortem record. Why it happened is stated by the postmortem record. What puts it right is stated by the postmortem record. Who answers for it is stated by the postmortem record. That it is over is shown by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem record. It is held to the rule that a cause is a condition and never a person. The founder performs it. It writes the postmortem record."
export const e13_3_3_5: Element = {
  id: "13.3.3.5", level: 4, parent: E13_3_3,
  pcf_id: 17497,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.5), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Postmortem, words: "work whose repair a person has reviewed" }, {
    what: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Postmortem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Postmortem, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BlamelessCausesControl, source: E13_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
