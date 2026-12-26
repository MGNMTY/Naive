// Global trade services (9.11): what the activity that writes no record on main should write.
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { E9_11_3 } from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type SilentActivity } from "./shape.ts";

export const globalTradeActivities: readonly SilentActivity[] = [
  {
    activity: E9_11_3,
    writes: [
      {
        record: DecisionRecord,
        asserts: "The business has to settle which customs code these goods go under in the place they are shipped to, and these are the codes that could fit and the reasons for and against.",
        answer: ["authority-notice.subject", "the rules for reading the tariff, or a person where two codes still fit"],
        fields: [
          { field: "id", from: ["inventory-item.id", "shipment.to_place", "the day the question is opened"], by: "worked out by code" },
          { field: "question", from: ["inventory-item.name", "shipment.to_place"], by: "worked out by code" },
          { field: "status", from: ["open, until a person answers it"], by: "worked out by code" },
          { field: "decides.record", from: ["the rule that a decision names what it is about"], by: "worked out by code" },
          { field: "class", from: ["the class for what an official source says, which is domain-fact"], by: "worked out by code" },
          { field: "provenance.drafted_by.kind", from: ["who worded the question, which is an agent"], by: "worked out by code" },
          { field: "options", from: ["product.description", "bill-of-materials.lines[].item", "the customs tariff of the place shipped to"], by: "answered by a model" },
          { field: "reasons[].claim", from: ["product.description", "bill-of-materials.lines[].quantity", "authority-notice.subject", "the customs tariff of the place shipped to"], by: "answered by a model" },
          { field: "reasons[].kind", from: ["whether the reason speaks for the code or against it"], by: "answered by a model" },
          { field: "reasons[].citations[].ref", from: ["authority-notice.id", "the routes of the records relied on"], by: "worked out by code" },
        ],
      },
      asksFor(
        "product",
        "Finance asks the owner of the product to put the customs code that a person settled on it. For a bought part that is no product of ours, the decision alone holds the code.",
        { from: ["product.name", "shipment.to_place", "decision-record.answer"], by: "worked out by code" },
        ["product.id", "decision-record.id"],
      ),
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
        notGoodEnough: askMaker(5, "stop", "Ask which product a finished item is, because its use and its materials are written there. A code settled on a name alone may be wrong, and the business pays for that."),
        changed: startAgain("Look at the code again only when what the item is has changed. The code this activity asked for does not start it again."),
        takenBack: stop("The item was retired, so ask for nothing more and keep the decision for shipments already made. Only a person withdraws a request that is still open."),
      },
      {
        record: Product, fields: ["id", "name", "description", "offering", "status"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask what the goods are and what they do."),
          beingMade: wait(5, "ask a person", "Wait for the description, then ask what the goods do."),
          lookedAndNone: useInstead("a person", "The item is a bought part and no product of ours, so ask for the maker's data sheet."),
          doesNotApply: goOn("The item is a material and not a product, so classify it by what it is made of."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for a plain description that gives no trade secret away."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask what it does and what it is used for, since the code turns on that."),
        changed: startAgain("Check the code against the new description. The code in force stays until a new one is settled."),
        takenBack: startAgain("Go on while the item is still shipped, because goods already sold still cross the border."),
      },
      {
        record: BillOfMaterials, fields: ["id", "product", "revision", "status", "lines[].item", "lines[].quantity", "lines[].unit"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask what the goods are made of, and how much of each material."),
          beingMade: wait(5, "ask a person", "Wait for approval, then ask whether the materials will still change."),
          lookedAndNone: useInstead("a person", "No list of materials exists, so ask the maker for one."),
          doesNotApply: goOn("The item is one plain material, so its name is enough."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask only for the main materials and their shares by weight."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the missing share. Go on only when every likely share gives the same code."),
        changed: startAgain("Check the code when a main material has changed. Shipments already declared keep the old one."),
        takenBack: startAgain("Check the code against the list that replaced it, or against the description when there is none."),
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
        changed: startAgain("Weigh the codes again under the new ruling in a question that is still open. A decision already made stands."),
        takenBack: startAgain("Weigh the codes again without the ruling. A decision already made stands."),
      },
      {
        record: Shipment, fields: ["id", "status", "direction", "lines[].item", "to_place"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask where the goods are sent, because each country has its own codes."),
          beingMade: wait(5, "ask a person", "Wait until the shipment names the place it goes to."),
          lookedAndNone: stop("Nothing is sent across a border, so no code is needed yet."),
          doesNotApply: stop("Nothing is sent across a border, so no code is needed yet."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the item and the country alone, without the customer."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask which country the shipment goes to."),
        changed: startAgain("Open a question for a place that has none, and leave the ones already asked."),
        takenBack: stop("The shipment was cancelled, so the goods cross no border and need no code yet."),
      },
      {
        record: DecisionRecord, fields: ["id", "status", "answer", "decided_at", "decided_by", "provenance.approved_by"],
        missing: {
          nobodyLooked: goOn("No code is settled anywhere, so open a question for every place the goods are sent."),
          beingMade: goOn("A question is open already, so bring it up to date and do not open a second."),
          lookedAndNone: goOn("No code is settled anywhere, so open a question for every place the goods are sent."),
          doesNotApply: goOn("The decision is about something else than a customs code, so leave it out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask only which code was settled, and for which place."),
        },
        notGoodEnough: goOn("Ask for no code to be put on the product while the decision names none, and list the goods as having no code."),
        changed: startAgain("Ask for the code that was settled to be put on the product, and ask again when one already put there was changed."),
        takenBack: goOn("Ask for no code to be put on the product, and list the goods as having no code. The question was a person's to withdraw, so do not open it again."),
      },
    ],
    worksOut: [
      { what: "Each material's share of the goods", from: ["bill-of-materials.lines[].quantity", "bill-of-materials.lines[].unit"] },
      { what: "Which goods still have no code for a place the business ships to", from: ["inventory-item.id", "shipment.to_place", "shipment.lines[].item", "decision-record.answer"] },
    ],
    waitsFor: [],
  },
];
