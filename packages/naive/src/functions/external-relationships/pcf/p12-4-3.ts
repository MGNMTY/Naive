// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12_4, E12_4_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PreventiveProgramRequest = owed("preventive-program", "request", "a request kind with no module yet", "preventive program");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ObligationNamesPreventiveArea = owed("obligation-names-preventive-area", "trigger", "an event with no module yet", "an obligation names an area a preventive program would cover");
const RiskNamesPreventiveArea = owed("risk-names-preventive-area", "trigger", "an event with no module yet", "a risk names an area a preventive program would cover");

// APQC PCF 8.0, element 11046, name: "Develop and perform preventive law programs"
// APQC PCF 8.0, element 11046, definition: "Creating and applying programs and activities. Encourage the adherence preventive laws, such as environmental law, sex discrimination, computer law, estate planning, corporate compliance, business planning, and property transactions."
// Ours, printed from the slots below, name: "Set up the program for heading off legal trouble before it starts"
// Ours, printed from the slots below, definition: "Set up the program for heading off legal trouble before it starts, so that the separate work on heading off legal trouble before it starts adds up to one lasting benefit. The benefit it serves is stated by the risk record and the obligation record. The work it holds together is stated by a preventive program request that process 12.4.3 raises. Who takes part is stated by nothing, because no record names who takes part in a preventive program. The rules it runs by are stated by the obligation record and the policy record. The money it may use is stated by nothing, because no record sets money aside for a preventive program. Whether the benefit comes is seen from the risk record. It is changed or ended only by the decision rights record. It starts when an obligation names an area a preventive program would cover or a risk names an area a preventive program would cover. It reads the risk, obligation and policy records. The external relationships agent performs it. It raises a preventive program request."
export const e12_4_3: Element = {
  id: "12.4.3", level: 3, parent: E12_4,
  pcf_id: 11046,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Risk, words: "heading off legal trouble before it starts" }, {
    benefit: proposed([{ record: Risk }, { record: Obligation }], TEMPLATE_DRAFT),
    work: proposed({ request: PreventiveProgramRequest, raised_by: E12_4_3 }, TEMPLATE_DRAFT),
    members: proposed({ none: "no record names who takes part in a preventive program" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for a preventive program" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Risk }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PreventiveProgramRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationNamesPreventiveArea },
    { kind: "event", ref: RiskNamesPreventiveArea },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
