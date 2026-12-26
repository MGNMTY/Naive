// Global trade services (9.11): what the activity that writes no record on main should write.
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { E9_11_3 } from "../handles.ts";
import { askMaker, goOn, startAgain, stop, useInstead, wait, type SilentActivity } from "./shape.ts";

export const globalTradeActivities: readonly SilentActivity[] = [
  {
    activity: E9_11_3,
    writes: [
      {
        record: DecisionRecord,
        asserts: "The business places these goods under this customs code in this country, and not under the nearest other one, for these reasons.",
        fields: [
          { field: "id", from: ["inventory-item.id", "the country the code is for"], by: "worked out by code" },
          { field: "question", from: ["inventory-item.name", "the country the code is for"], by: "worked out by code" },
          { field: "status", from: ["the rule that a decision is open until it is answered"], by: "worked out by code" },
          { field: "decides.record", from: ["the rule that a decision names what it is about"], by: "worked out by code" },
          { field: "class", from: ["the class for what an official source says"], by: "worked out by code" },
          { field: "options", from: ["product.description", "bill-of-materials.lines[].item", "the customs tariff of the country"], by: "answered by a model" },
          { field: "reasons[].claim", from: ["product.description", "bill-of-materials.lines[].quantity", "authority-notice.subject", "the customs tariff of the country"], by: "answered by a model" },
          { field: "reasons[].kind", from: ["whether the reason speaks for the code or against it"], by: "answered by a model" },
          { field: "reasons[].citations[].ref", from: ["authority-notice.id", "the routes of the records relied on"], by: "worked out by code" },
          { field: "answer", from: ["authority-notice.subject", "the rules for reading the tariff, or a person where two codes still fit"], by: "worked out by code" },
          { field: "decided_by", from: ["the person who answered, left empty where the rules settled it"], by: "answered by a person" },
          { field: "decided_at", from: ["the moment the answer was given"], by: "worked out by code" },
        ],
      },
      {
        record: Request,
        asserts: "Finance asks the owner of the product to put the customs code that was settled on it. For a bought part that is no product of ours, the decision alone holds the code.",
        fields: [
          { field: "id", from: ["product.id", "the country the code is for"], by: "worked out by code" },
          { field: "wants", from: ["the rule that a customs code is kept on the product"], by: "worked out by code" },
          { field: "about", from: ["product.name", "the answer to the decision this activity wrote"], by: "worked out by code" },
          { field: "from", from: ["the number of this activity"], by: "worked out by code" },
          { field: "status", from: ["the rule that a new request starts as requested"], by: "worked out by code" },
          { field: "basis", from: ["product.id", "the decision this activity wrote"], by: "worked out by code" },
        ],
      },
    ],
    reads: [
      {
        record: InventoryItem, fields: ["id", "name", "sku", "product", "kind", "status"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the item to be listed, because there is nothing to classify."),
          beingMade: wait(5, "go on without it", "Settle the code from the product now, and check it against the item once it exists."),
          lookedAndNone: goOn("The business holds no goods, so there is nothing for customs to classify."),
          doesNotApply: goOn("It is a service or never crosses a border, so it needs no code."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the item's name and kind alone."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask what the item is. A code settled on a vague name may be wrong, and the business pays for that."),
        changed: startAgain("Look at the code again only when what the item is has changed. The code this activity asked for does not start it again."),
        takenBack: stop("The item was retired. Withdraw a request still open and keep the decision for shipments already made."),
      },
      {
        record: Product, fields: ["id", "name", "description", "offering"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask what the goods are and what they do."),
          beingMade: wait(5, "ask a person", "Wait for the description, then ask what the goods do."),
          lookedAndNone: useInstead("a person", "The item is a bought part and no product of ours, so ask for the maker's data sheet."),
          doesNotApply: goOn("The item is a material and not a product, so classify it by what it is made of."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for a plain description that gives no trade secret away."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask what it does and what it is used for, since the code turns on that."),
        changed: startAgain("Check the code against the new description. The code in force stays until a new one is settled."),
        takenBack: startAgain("Check whether the item is still shipped. If it is not, close the question."),
      },
      {
        record: BillOfMaterials, fields: ["product", "revision", "status", "lines[].item", "lines[].quantity", "lines[].unit"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask what the goods are made of, and how much of each material."),
          beingMade: wait(5, "ask a person", "Wait for approval, then ask whether the materials will still change."),
          lookedAndNone: useInstead("a person", "No list of materials exists, so ask the maker for one."),
          doesNotApply: goOn("The item is one plain material, so its name is enough."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask only for the main materials and their shares by weight."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the missing share. Go on only when every likely share gives the same code."),
        changed: startAgain("Check the code when a main material has changed. Shipments already declared keep the old one."),
        takenBack: startAgain("Check the code against the list that replaced it."),
      },
      {
        record: AuthorityNotice, fields: ["id", "authority", "kind", "reference", "subject", "received_on", "status"],
        missing: {
          nobodyLooked: goOn("Settle the code from the tariff, and say that nobody checked for a ruling."),
          beingMade: goOn("Customs has been asked. Use the best code now, mark it as waiting for the ruling, and look again when it comes."),
          lookedAndNone: goOn("Customs has given no ruling on these goods, which is usual, so settle the code from the tariff."),
          doesNotApply: goOn("The ruling is about other goods or another country, so it does not bind this one."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the code and the goods in the ruling alone."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the ruling itself, because a summary may leave out what it depends on."),
        changed: startAgain("Settle the code again under the new ruling, and tell whoever files declarations."),
        takenBack: startAgain("Settle the code again without the ruling. The old decision stays, with the new one beside it."),
      },
    ],
    worksOut: [
      { what: "Each material's share of the goods", from: ["bill-of-materials.lines[].quantity", "bill-of-materials.lines[].unit"] },
      { what: "Which goods still have no code for a country the business ships to", from: ["inventory-item.id", "the decisions already made on customs codes"] },
    ],
    waitsFor: [],
  },
];
