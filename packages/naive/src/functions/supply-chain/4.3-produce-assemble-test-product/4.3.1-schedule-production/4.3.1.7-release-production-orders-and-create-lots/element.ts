import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate, OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LotTraceComputation, MasterProductionScheduleDocument, StockPosition, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1, E4_3_4_2 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10309, name: "Release production orders and create lots"
// APQC PCF 8.0, element 10309, definition: "Initiating the delivery of production orders, and creating lots. Communicate the order that specifies which material to produce, where to produce it, which operations to require, and on which date production takes place. Define how to settle the order costs. Create production lots, which is a particular production unit of an assembly that is planned and manufactured."
// Ours, printed from the slots below, name: "Release each order for a batch that is ready to be made"
// Ours, printed from the slots below, definition: "Release each order for a batch that is ready to be made, so that what was ordered of a batch that is ready to be made arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the production order record. What is ordered, and how much, is stated by the production order record and the bill of materials record. What it costs is stated by the bill of materials record. Where and by when it arrives is stated by the master production schedule record. Its progress is stated by the production order record. What happens when it is late, wrong or sent back is stated by nothing, because no record says what happens to a batch that is held back or made late. Its other object is the information about the numbered lot opened as each batch is released, so that anyone who may see it can rely on what is on record about the numbered lot opened as each batch is released. What it says is stated by the lot record. Where it comes from is stated by the production order record. What it is used for is stated by lot trace, which activity 4.3.4.2 computes. That it is right is shown by the stock count record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the production order, lot, bill of materials and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the production order and lot records."
export const e4_3_1_7: Element = {
  id: "4.3.1.7", level: 4, parent: E4_3_1,
  pcf_id: 10309,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("release", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: ProductionOrder, words: "a batch that is ready to be made" }, {
    parties: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: ProductionOrder }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    price: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    delivery: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    state: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a batch that is held back or made late" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Lot, words: "the numbered lot opened as each batch is released" }, {
      holds: proposed({ record: Lot }, TEMPLATE_DRAFT),
      source: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
      used_for: proposed({ computed: LotTraceComputation, from: E4_3_4_2 }, TEMPLATE_DRAFT),
      correct: proposed({ record: StockCount }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
