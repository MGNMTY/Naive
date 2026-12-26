import { E8_3_5, E8_3_5_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSecurityReview, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SecurityAlert } from "../../../../../records/types/security-alert.record.ts";

// APQC PCF 8.0, element 20742, name: "Monitor/analyze network intrusion detection data and resolve threats"
// APQC PCF 8.0, element 20742, definition: "Monitoring and evaluating network intrusion detection for any malicious activity or policy violations. Identify the gaps in order to resolve threats and enhance existing network security."
// Ours, printed from the slots below, name: "Watch the controls on traffic into the company network"
// Ours, printed from the slots below, definition: "Watch the controls on traffic into the company network, so that a mistake or a fraud in traffic into the company network is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by it security review, which activity 8.3.5.7 computes. It is performed by nothing, because no record names the tool that watches the network. When it runs is stated by the control record. That it ran is shown by it security review, which activity 8.3.5.7 computes. What follows when it fails is stated by the incident record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the security alert record. It computes it security review."
export const e8_3_5_7: Element = {
  id: "8.3.5.7", level: 4, parent: E8_3_5,
  pcf_id: 20742,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Connection, words: "traffic into the company network" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_7 }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names the tool that watches the network" }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_7 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }, { record: SecurityAlert, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
