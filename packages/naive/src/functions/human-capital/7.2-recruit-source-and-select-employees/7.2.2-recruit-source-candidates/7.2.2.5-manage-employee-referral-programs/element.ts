import { E7_2_2, E7_2_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelYieldComputation, HumanCapitalAgent, NoContactDetailsInAnyRecordControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 17047, name: "Manage employee referral programs"
// APQC PCF 8.0, element 17047, definition: "Creating and managing a recruiting strategy where current employees are rewarded for referring qualified candidates for employment."
// Ours, printed from the slots below, name: "Manage the program for referrals from employees"
// Ours, printed from the slots below, definition: "Manage the program for referrals from employees, so that the separate work on referrals from employees adds up to one lasting benefit. The benefit it serves is stated by the job requisition record. The work it holds together is stated by the relationship record. Who takes part is stated by the people record. The rules it runs by are stated by nothing, because the rules for referring a friend or a colleague are not written down yet. The money it may use is stated by nothing, because no record sets the money for thanking employees who refer someone. Whether the benefit comes is seen from channel yield, which activity 7.2.2.6 computes. It is changed or ended only by the decision rights record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the relationship and party records. It is held to the rule that no record holds contact details. The human capital agent performs it. It writes the relationship record."
export const e7_2_2_5: Element = {
  id: "7.2.2.5", level: 4, parent: E7_2_2,
  pcf_id: 17047,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Relationship, words: "referrals from employees" }, {
    benefit: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    work: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the rules for referring a friend or a colleague are not written down yet" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets the money for thanking employees who refer someone" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Party, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E7_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
