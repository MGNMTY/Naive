import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_2_2, E10_2_4, E10_4_11, E10_4_4, E10_4_7, E10_4_8 } from "../../../assets/handles.ts";
import { E13_9, E13_9_2_1, E13_9_3_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_3_3 } from "../../../products/handles.ts";
import { CapabilitiesAgent, EhsEventHappened, EhsPolicyDecision, EhsReportDocument } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { EhsEvent } from "../../../../records/types/ehs-event.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const EhsImpactsDetermined = owed("ehs-impacts-determined", "trigger", "an event with no module yet", "the EHS impacts are known");

// APQC PCF 8.0, element 11181, name: "Develop EHS program"
// APQC PCF 8.0, element 11181, definition: "Identify the requirements for regulation and shareholders. Assess future risks and opportunities. Develop a policy for the EHS program. Record and manage EHS program events."
// Ours, printed from the slots below, name: "Develop the program for safe work and a clean environment"
// Ours, printed from the slots below, definition: "Develop the program for safe work and a clean environment, so that the separate work on safe work and a clean environment adds up to one lasting benefit. The benefit it serves is stated by the EHS policy decision. The work it holds together is stated by the request record that activity 13.9.2.1 writes and the request record that activity 13.9.3.3 writes. Who takes part is stated by the people record. The rules it runs by are stated by the EHS policy decision. The money it may use is stated by nothing, because no money is set apart for this program. Whether the benefit comes is seen from the EHS report record. It is changed or ended only by the decision rights record. It starts when the EHS impacts are known or an EHS event happens. It reads the obligation, risk and ehs event records. It is held to the decision rights record. The capabilities agent performs it. It writes the ehs event, request, material topic, project, process and postmortem records. It records the EHS policy decision."
export const e13_9_2: Element = {
  id: "13.9.2", level: 3, parent: E13_9,
  pcf_id: 11181,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: EhsEvent, words: "safe work and a clean environment" }, {
    benefit: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    work: proposed([{ record: Request, writer: E13_9_2_1 }, { record: Request, writer: E13_9_3_3 }], TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no money is set apart for this program" }, TEMPLATE_DRAFT),
    progress: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EhsPolicyDecision, type: "stored", place: "inside" },
    { record: EhsEvent, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: MaterialTopic, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Postmortem, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: EhsEvent, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: EhsImpactsDetermined },
    { kind: "event", ref: EhsEventHappened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_2_2,"kind":"control"},{"to":E10_4_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
