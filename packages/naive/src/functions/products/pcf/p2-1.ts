// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E2, E2_1_1_1, E2_1_1_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PortfolioAlignmentComputation = owed("portfolio-alignment", "computation", "a computation with no module yet");
const ProductPerformanceComputation = owed("product-performance", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 19696, name: "Govern and manage product/service development program"
// APQC PCF 8.0, element 19696, definition: "Supervising the complete product/service program from innovation until its commercial success. Meeting the customer demand and expectations. Conduct further development and innovation pertaining to business goals."
// Ours, printed from the slots below, name: "Govern the program for choosing, launching, protecting and retiring products"
// Ours, printed from the slots below, definition: "Govern the program for choosing, launching, protecting and retiring products, so that the separate work on choosing, launching, protecting and retiring products adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the strategic initiative record and the version scope record. Who takes part is stated by the team plan record. The rules it runs by are stated by the decision rights record. The money it may use is stated by the budget record. Whether the benefit comes is seen from product performance, which activity 2.1.1.1 computes and portfolio alignment, which activity 2.1.1.2 computes. It is changed or ended only by the decision rights record. It starts when the intake of a new business is finished, a new capability is proposed, Strategy asks to refine a business unit, the portfolio review falls due, a version is planned, a release is deployed, a product's review date falls due, a new dependency appears in IT's configuration items, the renewal of an intellectual property asset falls due, a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the goal, strategic initiative, value proposition, business model, market analysis, competitor, stakeholder profile, budget, bug, work item, validation feedback, support case, money summary, product market fit, relationship, obligation, risk, industry anatomy, constraints, supplier, purchase order, fixed asset, software release, configuration item and process records. It is held to the goal, value proposition, venture phase, publication policy, spdx licenses, decision rights, jurisdiction, term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the anatomy input, anatomy answers, version scope, product capability, ip asset, product and bill of materials records. It records the concept selection, continue, change or stop, reviews and data access decisions. It raises a budget for targets request, a request to open project, a launch request, a request to retire, a legal matter request, a request to register obligations and a process request. It computes product performance, portfolio alignment, post launch review, license check and traceability."
export const e2_1: Element = {
  id: "2.1", level: 2, parent: E2,
  pcf_id: 19696,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("govern", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Product, words: "choosing, launching, protecting and retiring products" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: StrategicInitiative }, { record: VersionScope }], TEMPLATE_DRAFT),
    members: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: ProductPerformanceComputation, from: E2_1_1_1 }, { computed: PortfolioAlignmentComputation, from: E2_1_1_2 }], TEMPLATE_DRAFT),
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
