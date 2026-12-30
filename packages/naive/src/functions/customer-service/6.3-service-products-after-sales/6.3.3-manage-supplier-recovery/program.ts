// customer-service 6.3.3 "Manage supplier recovery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// A person decides whether a supplier pays, and which one. Their answer starts a claim on that supplier: code writes what
// the case and its warranty claims say, and a person says what the business wants, what it cost and later what was agreed
// (Torian, 2026-12-26). One run serves every claim, because the decisions and the requests of this process belong to no
// claim. So while a question about one claim stands, the run opens no decision on a case that came after it. Its tests
// are activities-test.ts and asks-a-person-test.ts.

import { e6_3_3 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, allOf, changed, process, task, type Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupplierRecoveryClaim } from "../../../../records/types/supplier-recovery-claim.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { opens, raises, record } from "../../activity-tasks.ts";
import { decisionLost, doneWhen, opensOn, requestLost } from "../open-work.ts";
import { RECOVERY_DECISION } from "../warranty-claims.ts";
import { claimFault, claimShown, claimsToStart } from "./6.3.3.1-create-supplier-recovery-claims/claims-to-start.ts";
import { costsToRecover } from "./6.3.3.1-create-supplier-recovery-claims/recover-from-suppliers.ts";
import { agreedNow, agreementFault, agreementShown, isNotAgreed, notAgreed, recallsToName } from "./6.3.3.2-negotiate-recoveries-with-suppliers/agreements.ts";
import { claimsToAgree } from "./6.3.3.2-negotiate-recoveries-with-suppliers/claim-on-suppliers.ts";
import { noneLeft } from "./recovery-claims.ts";

const WHAT_TO_CLAIM = `What do you want from this supplier? Say yes to write the claim down, and give in asks_for what you want: money, credit, new-parts or repair. Give what else you know: in supplier_reference their own number for the claim, in purchase_order the order the goods came on, in costs each thing it cost you, and in goods the parts at fault when what is shown is missing or wrong. Leave out what you do not know. Nothing is sent to the supplier. Say no if you do not want to claim yet.
Typed at the terminal, costs is a list such as [{"what":"labour","quantity":2,"rate":30,"sum":{"amount":60,"currency":"USD"},"shown_by":"worksheet.pdf"}], where what is labour, parts, freight, notice or other. goods is a list such as [{"what":"lid","part_number":"L-1","count":1,"ids":["a serial or batch number"]}].`;
const WHAT_WAS_AGREED = `Did you and this supplier agree in writing? Say yes once you did, and give in agreed what you agreed and on what day. Give what else you know: in sent_on the day you sent the claim, in answers what the supplier said and offered each time, and in returns which goods go back, who pays for it and how. Leave out what you do not know. Say no if nothing is agreed yet.
Typed at the terminal, agreed is a group such as {"what":"They pay half","on":"2026-11-30","document":"agreement.pdf"}. answers is a list such as [{"on":"2026-11-28","said":"They accept the fault","offers":"Half the cost"}]. returns is a group such as {"what":"the broken lids","paid_by":"supplier","how":"by carrier"}, where paid_by is business or supplier.`;

const toRecover = { says: "an approved claim says why the product failed, and a supplier may have delivered the part", needs: [DecisionRecord, SupportCase, Supplier], due: (f: Facts) => [...costsToRecover(f), ...claimsToStart(f)], lost: { type: DecisionRecord, gone: decisionLost(RECOVERY_DECISION, costsToRecover) } };
const toAgree = { says: "a person chose a supplier to claim from", needs: [DecisionRecord, Supplier], due: (f: Facts) => [...claimsToAgree(f), ...notAgreed(f).map(record)], lost: { type: Request, gone: requestLost("6.3.3.2", claimsToAgree) } };

export const program = process(e6_3_3, {
  title: "Manage supplier recovery",
  // One try, so that somebody who says no is not asked the same thing three times over.
  maxTries: 1,
  activities: {
    "6.3.3.1": activity({
      title: "Create supplier recovery claims",
      entry: opensOn(toRecover),
      exit: allOf(
        doneWhen("each approved claim that says why the product failed has its question", DecisionRecord, [DecisionRecord, SupportCase, Supplier], costsToRecover),
        noneLeft("each supplier a person chose has a claim on it", [DecisionRecord, SupportCase, Supplier, SupplierRecoveryClaim], claimsToStart, "nobody said yet what to ask for in"),
      ),
      tasks: {
        ...opens("6.3.3.1", { named: RECOVERY_DECISION, title: "Ask whether a supplier pays the claim back", reads: [DecisionRecord, SupportCase, Supplier], mayRead: [WarrantyClaim], due: costsToRecover, gone: toRecover.lost.gone }),
        "6.3.3.1.N4": leaving(task.code.compute({ title: "Work out the claim on the supplier", act: create(SupplierRecoveryClaim), reads: [DecisionRecord, SupportCase, Supplier], mayRead: [WarrantyClaim, ProductRegistration, SupplierRecoveryClaim], compute: claimsToStart }), ["asks_for"]),
        "6.3.3.1.N5": task.person({
          title: "Say what the business wants from the supplier", act: create(SupplierRecoveryClaim), reads: [SupportCase, Supplier],
          asks: { id: "6.3.3.1-claim", text: WHAT_TO_CLAIM },
          confirm: {}, fill: ["asks_for"], mayFill: ["supplier_reference", "purchase_order", "costs", "goods"], shows: claimShown, refuses: claimFault,
        }),
      },
    }),
    "6.3.3.2": activity({
      title: "Negotiate recoveries with suppliers",
      entry: opensOn(toAgree),
      exit: allOf(
        doneWhen("each supplier a person chose has its agreement asked for", Request, [DecisionRecord, Supplier], claimsToAgree),
        noneLeft("each open claim names the recall of its case", [SupportCase, SupplierRecoveryClaim], recallsToName, "the recall is missing on"),
        noneLeft("each open claim has an agreement", [SupplierRecoveryClaim], notAgreed, "nothing is agreed yet on"),
      ),
      tasks: {
        ...raises("6.3.3.2", { title: "Ask for the agreement with the supplier", reads: [DecisionRecord, Supplier], mayRead: [Recall, SupportCase], due: claimsToAgree, gone: toAgree.lost.gone }),
        "6.3.3.2.N4": task.code.compute({ title: "Name the recall the claim belongs to", act: modify(SupplierRecoveryClaim, ["recall"]), reads: [SupplierRecoveryClaim], mayRead: [SupportCase], compute: recallsToName }),
        "6.3.3.2.N5": task.person({
          title: "Say what was agreed with the supplier", act: modify(SupplierRecoveryClaim, ["status", "sent_on", "answers", "agreed", "returns", "recall"]), reads: [SupplierRecoveryClaim], mayRead: [Supplier, SupportCase],
          asks: { id: "6.3.3.2-agreed", text: WHAT_WAS_AGREED },
          confirm: agreedNow,
          fill: ["agreed"], mayFill: ["sent_on", "answers", "returns"], only: isNotAgreed, shows: agreementShown, refuses: agreementFault,
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" },
    changed(DecisionRecord, ["status", "answer"]),
    changed(SupportCase, ["root_cause", "product", "refund", "recall"]),
    { kind: "record-state", type: Supplier, state: "created" }, changed(Supplier, ["name", "supplies", "status"]),
    { kind: "record-state", type: Recall, state: "created" }, changed(Recall, ["units", "product", "status"]),
    changed(WarrantyClaim, ["status", "failed_part", "registration", "cost"]),
    changed(ProductRegistration, ["serial", "batch"]),
    { kind: "record-state", type: SupplierRecoveryClaim, state: "created" },
    changed(SupplierRecoveryClaim, ["status", "agreed"]),
  ],
});
