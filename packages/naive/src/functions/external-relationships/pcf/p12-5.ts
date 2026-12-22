// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { AdvocacyPosition } from "../../../records/types/advocacy-position.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BrandPerformanceComputation = owed("brand-performance", "computation", "a computation with no module yet");
const EngagementProgram = owed("engagement-program", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11014, name: "Manage public relations program"
// APQC PCF 8.0, element 11014, definition: "Managing a public relations programs through business and communications skills."
// Ours, printed from the slots below, name: "Run the program for the business's good name with the public"
// Ours, printed from the slots below, definition: "Run the program for the business's good name with the public, so that the separate work on the business's good name with the public adds up to one lasting benefit. The benefit it serves is stated by the goal record and the values record. The work it holds together is stated by the engagement program record, the press release record and the advocacy position record. Who takes part is stated by the relationship record. The rules it runs by are stated by the publication policy record. The money it may use is stated by the budget record. Whether the benefit comes is seen from the relationship record and brand performance, which activity 3.2.2.4 computes. It is changed or ended only by the decision rights record. It starts when the community profile is approved, a community program's round falls due, a media outlet is found, a journalist is found, a media outlet asks a question, a journalist asks a question, a press release is due, a political risk in a region is recorded, a civic program asks for support, a product that may be announced is recorded, a raise that may be announced is recorded, a milestone that may be announced is recorded or a press release's text is approved and its embargo has passed. It reads the strategy brief, stakeholder profile, competitor, risk, obligation, goal, values, marketing message, marketing brand, product, money summary and raise records. It is held to the decision rights, consent of any customer named, publication policy and embargo time records. The external relationships agent performs it. It writes the engagement program, relationship, meeting, advocacy position and disclosure records. It records the approve the text decision. It raises a civic spend request and a log the publication request. It compiles press release."
export const e12_5: Element = {
  id: "12.5", level: 2, parent: E12,
  pcf_id: 11014,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Relationship, words: "the business's good name with the public" }, {
    benefit: proposed([{ record: Goal }, { record: Values }], TEMPLATE_DRAFT),
    work: proposed([{ record: EngagementProgram }, { record: PressRelease }, { record: AdvocacyPosition }], TEMPLATE_DRAFT),
    members: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed([{ record: Relationship }, { computed: BrandPerformanceComputation }], TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
