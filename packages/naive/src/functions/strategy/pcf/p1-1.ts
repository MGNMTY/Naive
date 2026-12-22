// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

/** What 1.1 hands down to its processes: the things several of them name that have no module of their own yet, each owed once, here. */
export const fromParent = {
  StakeholderProfile: owed("stakeholder-profile", "record-type", "the Strategy view names it; no record type exists"),
  VenturePhase: owed("venture-phase", "control", "the phase is a field of the venture record, not a record type of its own"),
  StrategyLead: owed("strategy-lead", "role", "the role library sits above the functions, so no role module can be imported here yet"),
  IntakeFinished: owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished"),
} as const;

// APQC PCF 8.0, element 17040, name: "Define the business concept and long-term vision"
// APQC PCF 8.0, element 17040, definition: "Creating a conceptual framework of the organization's business activity and strategic vision with long-term applicability. Scout the organization's internal capabilities, as well as the customer's needs and desires, to identify a fit that can be used to advance a conceptual structure of the organization's business activity. Conduct analysis in light of relevant externalities and large-scale shifts in the market landscape."
export const e1_1: Element = {
  id: "1.1", level: 2, parent: E1,
  pcf_id: 17040,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for business concept or vision, so no template can be keyed to it"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify a fit that can be used to advance a conceptual structure of the organization 's business activity", DEFINITION_CUE, 0.92),
  arrows: hole("not derived yet"),
};
