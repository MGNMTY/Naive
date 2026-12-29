import { E8_3_6, E8_3_6_2, E8_3_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ControlTestRequest, CorrectiveActionRequest, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20745, name: "Conduct IT compliance control auditing of internal and external services"
// APQC PCF 8.0, element 20745, definition: "Examine compliance control systems and tools implemented for internal and external IT services."
// Ours, printed from the slots below, name: "Carry out the assessment of the working of safeguards in in-house and bought-in IT services"
// Ours, printed from the slots below, definition: "Carry out the assessment of the working of safeguards in in-house and bought-in IT services, so that whether the working of safeguards in in-house and bought-in IT services is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record and the connection record. It is held against the obligation record. The evidence is stated by a control test request that activity 8.3.6.2 raises. What was found is stated by the control test record. Who judges is stated by the control test record. What is done about it is stated by a corrective action request that activity 8.3.6.4 raises. It starts when a control test falls due or an auditor asks. It reads the obligation, control, control test, connection and supplier records. The IT agent performs it. It writes the request record. It raises a control test request."
export const e8_3_6_2: Element = {
  id: "8.3.6.2", level: 4, parent: E8_3_6,
  pcf_id: 20745,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ControlTest, words: "the working of safeguards in in-house and bought-in IT services" }, {
    of: proposed([{ record: Control }, { record: Connection }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ request: ControlTestRequest, raised_by: E8_3_6_2 }, TEMPLATE_DRAFT),
    found: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlTestRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
