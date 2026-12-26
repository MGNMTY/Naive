// finance 9.11.3 "Classify products". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// APQC names no activity under this process, so it has one of our own, N1: settle the customs code of what is sent abroad.

import { e9_11_3 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, process } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { notAsked, raise, update } from "../../asks-for-records.ts";
import { metWith } from "../../figures-and-words.ts";
import { ask, askAgain, notPut, type Inquiry } from "../../open-questions.ts";
import { lacksNothing, nobodyMade, whileNoneIsReady } from "../../records-of-a-run.ts";
import { borderLacks, codeQuestions, productCodes, sentAbroad, sharesOfMaterials, withoutACode, withoutShares } from "./customs-codes.ts";

const OPTIONS = [
  "You are given what the goods are and do, what they are made of and in which shares, where they are sent, and what customs has ruled.",
  "As the options, write every customs code of that place that could fit, two or more, digits only. The first six digits are the same in every country that uses the Harmonized System. Add the digits a place puts after them only when you are sure of them.",
  "As the reasons, write two or three a founder can check, each for a code, against one, or context. Judge first by what the goods do, then by the material that gives them their character. A ruling binds only the authority that gave it, and speaks for or against a code anywhere else. Where there is no ruling or no list of materials, say why as context, in the words you are given.",
  "Name no code that is not among the options. Never make a ruling up, never say which code to choose, and cite only the files you were given, each beside the reason it was read for.",
];
/** What a model is told, by what it is for. */
export const prompts = {
  askForCode: { id: "customs-code", text: ["Name the customs codes these goods could go under in the place they are sent to, so that a person can settle one.", ...OPTIONS].join("\n") },
  askAgain: { id: "customs-code-again", text: ["This question about a customs code is still open. Read it against what the records say now. Keep every option and reason that still holds, word for word, and change only what does not.", ...OPTIONS].join("\n") },
};

const NEEDS = [InventoryItem, Shipment] as const, MAY = [Product, BillOfMaterials, AuthorityNotice] as const;

const codes: Inquiry = { ids: "customs-", reads: NEEDS, mayRead: MAY, words: ["options", "reasons"], settles: ["question"], questions: codeQuestions, always: true };

export const program = process(e9_11_3, {
  title: "Classify products",
  activities: {
    "9.11.3.N1": activity({
      title: "Settle the customs code of what is sent abroad",
      entry: lacksNothing("the goods that are sent abroad, what they are made of and where they go are known", [...NEEDS, ...MAY], (f) => {
        const none = [...nobodyMade(f, ...NEEDS), ...borderLacks(f)];
        return none.length ? none : whileNoneIsReady(sentAbroad(f), "nothing is sent abroad, so no customs code is needed");
      }),
      exit: {
        says: "a person is asked for every code that is open, and every settled code is asked onto its product", reads: [...NEEDS, ...MAY, DecisionRecord, Request].map(placeOf),
        check: (f) => {
          const left = [...notPut(f, codes), ...notAsked(f, productCodes)];
          return left.length ? { ok: false, why: left.join("; ") } : metWith({ "Each material's share of the goods": sharesOfMaterials(f), "Which goods still have no code for a place the business ships to": withoutACode(f) }, [...sentAbroad(f).waits, ...withoutShares(f)]);
        },
      },
      tasks: {
        "9.11.3.N1.N1": ask(codes, "Ask which customs code the goods go under", prompts.askForCode),
        "9.11.3.N1.N2": askAgain(codes, "Ask which customs code the goods go under, as it now stands", prompts.askAgain),
        "9.11.3.N1.N3": raise(productCodes, "Ask for the settled code to be put on the product"),
        "9.11.3.N1.N4": update(productCodes, "Ask for the settled code to be put on the product, as it now stands"),
      },
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). An answer to a code waits a week at most.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [],
});
