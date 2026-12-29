import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_6 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { DeploymentStandardsDecision, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../records/types/system-test.record.ts";

const ApprovedChangeWindowOpened = owed("approved-change-window-opened", "trigger", "a schedule with no module yet", "an approved change's window opens");

// APQC PCF 8.0, element 20848, name: "Implement technology solutions"
// APQC PCF 8.0, element 20848, definition: "Deploy the identified solutions for information technology important for healthy business operations. Confirm status and operational availability of IT resources. Perform testing and distribution of change. Execute roll-back protocol if necessary."
// Ours, printed from the slots below, name: "Run the process for installing an approved IT change"
// Ours, printed from the slots below, definition: "Run the process for installing an approved IT change, so that installing an approved IT change comes out the same way each time, whoever does the work. What starts it is stated by the change request record. What it takes in is stated by the configuration item record, the fixed asset record and the product record. The steps are stated by the change request record. The rules it is held to are stated by the deployment standards decision and the decision rights record. What comes out is stated by the software release record and the connection record. Whether it goes right is seen from the software release record. Who answers for it is stated by the team plan record. It starts when an approved change's window opens. It reads the change request, configuration item, fixed asset and product records. It is held to the decision rights record. The IT agent performs it. It writes the software release, connection and system test records."
export const e8_6_4: Element = {
  id: "8.6.4", level: 3, parent: E8_6,
  pcf_id: 20848,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "installing an approved IT change" }, {
    start: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: FixedAsset }, { record: Product }], TEMPLATE_DRAFT),
    steps: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: DeploymentStandardsDecision }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: SoftwareRelease }, { record: Connection }], TEMPLATE_DRAFT),
    watched: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SoftwareRelease, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
    { record: SystemTest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: ApprovedChangeWindowOpened }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
