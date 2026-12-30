import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_1, E11_1_1_5, E11_1_2_2 } from "../../../handles.ts";
import { BoardAgendaRequest, ExpectedLossComputation, RiskAndComplianceAgent, RiskRegisterDocumentDocument, RiskToleranceDecision, RiskTreatmentDecision } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { BoardMeeting } from "../../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../../records/types/board.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16444, name: "Prepare and report enterprise risk to executive management and board"
// APQC PCF 8.0, element 16444, definition: "Preparing and presenting reports about enterprise risk to the management of the organization. Create reports for management on hazard risks (e.g., property damage and liability torts), financial risks (e.g., currency and liquidity risks), and operational risks (e.g., product failure, customer satisfaction, social trends, and competition)."
// Ours, printed from the slots below, name: "Prepare the report on the risk the board answers for"
// Ours, printed from the slots below, definition: "Prepare the report on the risk the board answers for, so that its readers know how the risk the board answers for stands, and can trust the figures without asking again. Who reads it is stated by the board record. What they decide with it is stated by the risk tolerance decision and the risk treatment decision. The period it covers is stated by nothing, because the risk register document shows the risks as they stand and names no period. What it says is stated by the risk register document record. Its figures come from the risk record and expected loss, which activity 11.1.2.2 computes. When it is due is stated by a board agenda request that activity 11.1.1.5 raises and the board meeting record. Who stands behind it is stated by the artifact record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the risk record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the request record. It raises a board agenda request. It compiles risk register document."
export const e11_1_1_5: Element = {
  id: "11.1.1.5", level: 4, parent: E11_1_1,
  pcf_id: 16444,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: RiskRegisterDocumentDocument, words: "the risk the board answers for" }, {
    readers: proposed({ record: Board }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: RiskToleranceDecision }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
    period: proposed({ none: "the risk register document shows the risks as they stand and names no period" }, TEMPLATE_DRAFT),
    content: proposed({ record: RiskRegisterDocumentDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    due: proposed([{ request: BoardAgendaRequest, raised_by: E11_1_1_5 }, { record: BoardMeeting }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: BoardAgendaRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
