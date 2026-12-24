import { E10_2_4, E10_2_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AccessRight, ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, ReportHazardRequest } from "../../../../shared/owed.ts";
import { AccessGrant } from "../../../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19228, name: "Manage safety, security, and access to sites"
// APQC PCF 8.0, element 19228, definition: "Ensuring that safety, security, and access is maintained. Provide a workplace that meets and exceeds all local, state, and federal guidelines. Provide security and access to the building site as set forth by safety and organizational guidelines."
// Ours, printed from the slots below, name: "Keep the controls on safety at a building site"
// Ours, printed from the slots below, definition: "Keep the controls on safety at a building site, so that a mistake or a fraud in safety at a building site is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the work order record. It is performed by nothing, because no record names who checks a site for hazards. When it runs is stated by nothing, because no record says how often a site is checked for hazards. That it ran is shown by nothing, because only a hazard that is found leaves anything on record. What follows when it fails is stated by a report hazard request that activity 10.2.4.4 raises. Its other object is the access rights to a building site, so that only those who need a building site can reach it, and only while they need it. Who holds it is stated by the access grant record. What they may do is stated by the access grant record. What they need it for is stated by the work order record. They prove who they are by the access grant record. It is granted only by the decision rights record. When it ends is stated by the access grant record. It starts when the work order record is written. It reads the work order and risk records. It is held to the permit and decision rights records. The assets agent performs it. It writes the access grant record. It raises a report hazard request."
export const e10_2_4_4: Element = {
  id: "10.2.4.4", level: 4, parent: E10_2_4,
  pcf_id: 19228,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Risk, words: "safety at a building site" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks a site for hazards" }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often a site is checked for hazards" }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "only a hazard that is found leaves anything on record" }, TEMPLATE_DRAFT),
    failed: proposed({ request: ReportHazardRequest, raised_by: E10_2_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AccessRight, { of: AccessGrant, words: "a building site" }, {
      who: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
      may: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
      because: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
      proved: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
      granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      ends: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
