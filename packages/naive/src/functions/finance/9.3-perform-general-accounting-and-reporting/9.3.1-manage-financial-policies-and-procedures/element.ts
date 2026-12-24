import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_2_1, E10_4_3 } from "../../../assets/handles.ts";
import { E9_10_2, E9_2_3, E9_2_4, E9_3, E9_3_2, E9_3_3, E9_3_4, E9_4_2, E9_6_1, E9_6_2, E9_7_2 } from "../../handles.ts";
import { E7_5_4 } from "../../../human-capital/handles.ts";
import { E3_5_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ApprovalLimitsRequest, FinanceAgent, FinancialSystemsRequest, IntakeFinished, ServiceLevelsRequest } from "../../../shared/owed.ts";
import { E4_2_4 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { ElementOwners } from "../../../../records/types/element-owners.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

const AccountingBasisChanged = owed("accounting-basis-changed", "trigger", "an event with no module yet", "the business changes its accounting basis");
const BusinessSystemsChanged = owed("business-systems-changed", "trigger", "an event with no module yet", "the business changes its systems");
const BusinessPeopleChanged = owed("business-people-changed", "trigger", "an event with no module yet", "the business changes its people");

// APQC PCF 8.0, element 10747, name: "Manage financial policies and procedures"
// APQC PCF 8.0, element 10747, definition: "Creating procedures to perform general accounting and reporting. Follow the rules and regulations made for a particular process in the business. Publish accounting policies."
// Ours, printed from the slots below, name: "Keep up the policy on keeping the books and approving spending"
// Ours, printed from the slots below, definition: "Keep up the policy on keeping the books and approving spending, so that every case of keeping the books and approving spending is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record and the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for keeping the books and approving spending, so that keeping the books and approving spending comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the constraints record, the obligation record, the connection record and the ledger account record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the journal entry record and the delegation record. Whether it goes right is seen from the control test record. Who answers for it is stated by the process record and the element owners record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the constraints, obligation, connection and ledger account records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record. It raises an approval limits request, a financial systems request and a service levels request."
export const e9_3_1: Element = {
  id: "9.3.1", level: 3, parent: E9_3,
  pcf_id: 10747,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "keeping the books and approving spending" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Policy, words: "keeping the books and approving spending" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Constraints }, { record: Obligation }, { record: Connection }, { record: LedgerAccount }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed([{ record: JournalEntry }, { record: Delegation }], TEMPLATE_DRAFT),
      watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
      owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: ApprovalLimitsRequest, type: "stored", place: "inside" },
    { record: FinancialSystemsRequest, type: "stored", place: "inside" },
    { record: ServiceLevelsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: AccountingBasisChanged },
    { kind: "event", ref: BusinessSystemsChanged },
    { kind: "event", ref: BusinessPeopleChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_3,"kind":"control"},{"to":E9_4_2,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E9_7_2,"kind":"control"},{"to":E9_10_2,"kind":"control"},{"to":E7_5_4,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_2_4,"kind":"control"},{"to":E9_3_2,"kind":"control"},{"to":E9_3_4,"kind":"control"},{"to":E10_2_1,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
