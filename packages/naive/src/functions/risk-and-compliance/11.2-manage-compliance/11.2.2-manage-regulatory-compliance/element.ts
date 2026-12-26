import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_5 } from "../../../capabilities/handles.ts";
import { E8_5_3 } from "../../../it/handles.ts";
import { E3_2_2, E3_2_6, E3_3_3, E3_3_4, E3_3_7, E3_5_6, E3_5_7, E3_5_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4, E2_2_2, E2_3_1 } from "../../../products/handles.ts";
import { E11_2, E11_2_2_6 } from "../../handles.ts";
import { ComplianceCalendarDocumentDocument, CompliancePosition, CompliancePositionComputation, ComplianceScorecard, ComplianceScorecardComputation, ConstraintRegister, IntakeFinished, ObligationsDue, ObligationsDueComputation, PayFeeRequest, ReflectAnObligationInAPolicyRequest, RegulatorRelationshipRequest, RiskAndComplianceAgent, TightenConnectionRequest, WeeklyComplianceCheckDue } from "../../../shared/owed.ts";
import { E1_2_8 } from "../../../strategy/handles.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { ObligationAssessment } from "../../../../records/types/obligation-assessment.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Permit } from "../../../../records/types/permit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { RuleWatch } from "../../../../records/types/rule-watch.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const LeaseAdded = owed("lease-added", "trigger", "an event with no module yet", "a new lease is added");
const EquityGrantAdded = owed("equity-grant-added", "trigger", "an event with no module yet", "a new equity grant is added");
const PermitAdded = owed("permit-added", "trigger", "an event with no module yet", "a new permit is added");
const TaxRegistrationAdded = owed("tax-registration-added", "trigger", "an event with no module yet", "a new tax registration is added");
const AuthorityNoticeArrived = owed("authority-notice-arrived", "trigger", "an event with no module yet", "a notice from an authority arrives");

// APQC PCF 8.0, element 16463, name: "Manage regulatory compliance"
// APQC PCF 8.0, element 16463, definition: "Obeying laws, guidelines, strategies, and stipulations related to the business."
// Ours, printed from the slots below, name: "Manage the obligations on work the law regulates"
// Ours, printed from the slots below, definition: "Manage the obligations on work the law regulates, so that the business does what it must about work the law regulates, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and obligations due, which activity 11.2.2.6 computes. That it was kept is shown by the obligation record, the filing record and the control test record. What follows when it is not kept is stated by the obligation record and the authority notice record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the ownership, lease, permit, tax registration, legal matter, policy, control, constraint register, publication policy and relationship records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the obligation, obligation assessment, rule watch, control, policy, control test, audit finding, filing, authority notice and metric reading records. It raises a request to tighten connection, a request to pay fee, a regulator relationship request and a request to reflect an obligation in a policy. It computes compliance position, obligations due and compliance scorecard. It compiles compliance calendar document."
export const e11_2_2: Element = {
  id: "11.2.2", level: 3, parent: E11_2,
  pcf_id: 16463,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "work the law regulates" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { computed: ObligationsDueComputation, from: E11_2_2_6 }], TEMPLATE_DRAFT),
    shown: proposed([{ record: Obligation }, { record: Filing }, { record: ControlTest }], TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { record: AuthorityNotice }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Obligation, type: "stored", place: "inside" },
    { record: ObligationAssessment, type: "stored", place: "inside" },
    { record: RuleWatch, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ControlTest, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: Filing, type: "stored", place: "inside" },
    { record: AuthorityNotice, type: "stored", place: "inside" },
    { record: CompliancePosition, type: "computed", place: "inside", by: CompliancePositionComputation },
    { record: ObligationsDue, type: "computed", place: "inside", by: ObligationsDueComputation },
    { record: ComplianceScorecard, type: "computed", place: "inside", by: ComplianceScorecardComputation },
    { record: ComplianceCalendarDocumentDocument, type: "compiled", place: "inside" },
    { record: TightenConnectionRequest, type: "stored", place: "inside" },
    { record: PayFeeRequest, type: "stored", place: "inside" },
    { record: RegulatorRelationshipRequest, type: "stored", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Permit, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ConstraintRegister, place: "inside" },
    { record: PublicationPolicy, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: WeeklyComplianceCheckDue },
    { kind: "event", ref: LeaseAdded },
    { kind: "event", ref: EquityGrantAdded },
    { kind: "event", ref: PermitAdded },
    { kind: "event", ref: TaxRegistrationAdded },
    { kind: "event", ref: AuthorityNoticeArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E1_2_8,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E3_2_2,"kind":"control"},{"to":E3_2_6,"kind":"control"},{"to":E3_3_3,"kind":"control"},{"to":E3_3_4,"kind":"control"},{"to":E3_3_7,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
