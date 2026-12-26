// What the silent activities of 13.9.1 "Determine environmental health and safety impacts" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

// Test values that both activities read.
const workshop = {
  id: "test-workshop", kind: "premises", counterparty: "Test landlord", start: "2025-01-01", end: "2027-12-31", rent: { amount: 900, currency: "USD", cadence: "monthly" },
  auto_renews: false, notice_days: 60, personal_guarantee: false, status: "active",
} as const;
const heater = {
  id: "test-heater", name: "Test value: workshop heater", category: "production-equipment", holds_data: false, custodian: null, location: "test workshop", acquired: "2025-01-05", cost: 400, currency: "USD", ownership: "owned", status: "in-use",
} as const;
const cleaner = {
  id: "test-cleaner", name: "Test cleaning fluid", status: "active", hazard_classes: ["Flammable liquid category 2"], quantity: { amount: 5, unit: "l" }, location: "test workshop", controls_held: ["labelling", "storage"],
} as const;

export const writes: Specifications = {
  "13.9.1.1": {
    leaves: "The largest thing the business does to the environment has a measure and a first dated figure, and where a law may apply or nothing keeps it down, that is asked of the function that keeps those.",
    writes: [
      {
        record: Metric, act: "create", one: "one measure for the largest effect, such as energy used, which closes no content by itself, because the figure below has to say what it is a figure of",
        only_when: "a person says that no measure on record shows this effect yet", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "what is counted, in a few words" },
          name: { asked: "Which one figure would show the effect best: energy used, waste made, or distance shipped?" },
          information_need: { set: "How much does what we make and do take from or put into the world around us?" },
          kind: { set: "base" },
          entity: { copied: "product.id" },
          attribute: { written: ["product.description", "fixed-asset.name", "supplier.supplies"], saying: "what is counted, and at which step of making, sending or using the product" },
          unit: { asked: "What does your bill or meter count it in?" },
          boundary: { written: ["lease.kind", "fixed-asset.name", "supplier.name"], saying: "which places, equipment and suppliers are counted in, and which are left out" },
          frequency: { set: "yearly" },
          owner: { asked: "Who can get this figure each year?" },
        },
        example: {
          id: "test-energy-used", name: "Test value: energy used", information_need: "How much does what we make and do take from or put into the world around us?", kind: "base",
          entity: "test-candle", attribute: "electricity used to run the heater and melt wax", unit: "kilowatt hours",
          boundary: "The workshop and its heater. What the wax supplier uses is left out", frequency: "yearly", owner: "test-founder",
        },
        closes: [],
      },
      {
        record: MetricReading, act: "create", one: "one figure for the period looked at",
        fields: {
          id: { set: "the measure and the last day of the year before this one" },
          metric: { set: "the measure written above, or the one already on record" },
          as_of: { set: "the last day of the year before this one, which is the period looked at" },
          period_start: { asked: "From which day does the bill or meter count?" },
          value: { asked: "What figure does the bill, the meter or the supplier give?" },
          source: { asked: "Which bill, meter or supplier did it come from?" },
          note: { written: ["supplier.name", "lease.kind", "fixed-asset.name"], saying: "what the figure does not cover, because no figure could be had for it" },
        },
        example: {
          id: "test-energy-used-2025-12-31", metric: "test-energy-used", as_of: "2025-12-31", period_start: "2025-01-01", value: 4200,
          source: "Test value: the electricity bill", note: "The wax supplier gave no figure, so its share is not in here",
        },
        closes: [6],
      },
      asks({
        from: "13.9.1.1", wants: Obligation, only_when: "a dangerous substance is on the register, held now or before, or no law or contract is on record yet", due: { in_order: true, by: "rule" }, closes: [4],
        drawn: ["product.description", "hazardous-substance.name", "hazardous-substance.quantity", "lease.kind", "obligation.title"],
        basis: ["product/test-candle", "hazardous-substance/test-cleaner", "lease/test-workshop", "obligation/test-waste-rule"],
        saying: "each thing the business makes, holds or throws away that a law or a contract may say something about and the register does not cover yet",
        about: "Test value: we hold five liters of cleaning fluid that catches fire easily, and throw the rags away. Is there a rule on how the rags are thrown away?",
      }),
      asks({
        from: "13.9.1.1", wants: Control, only_when: "production equipment, lab equipment or a vehicle is in use, or a dangerous substance is held with none of its safeguards in place", due: { in_order: true, by: "rule" }, closes: [5],
        drawn: ["hazardous-substance.controls_held", "hazardous-substance.protection", "fixed-asset.name", "product.description"], basis: ["hazardous-substance/test-cleaner", "fixed-asset/test-heater", "product/test-candle"],
        saying: "for each effect large enough to matter, what is done to keep it down, and who does it",
        about: "Test value: the heater is the largest use of energy. Whoever leaves last turns it off, and operations looks at the meter each month.",
      }),
    ],
    reads: [
      {
        record: Product, for: "what is made or sold, and what it takes to make, send and use it", needed: true,
        missing: { wait: "A business that makes and sells nothing yet has next to no effect to judge. It opens once there is a product." },
        good: { id: "test-candle", name: "Test candle", description: "Test value: a wax candle poured by hand and sent by post", status: "live" },
        poor: { when: "every product is still an idea", like: { status: "idea" }, then: { wait: "An idea uses nothing. It opens once one is being built, while there is still time to build it cleaner." } },
        changed: { propose_again: "A new material, maker or way of sending means the largest effect may be another one, so the measure is proposed again. A new price does not matter." },
        taken_back: { mark: "The measure is marked if it counted that product alone. Figures already taken stay, since the energy was used." },
      },
      {
        record: FixedAsset, for: "equipment that burns, heats, cools or drives", needed: false,
        missing: { go_on: "The effect is judged from the product and its suppliers, and the result says no equipment was looked at.", leaves: [
          { write: 0, is: { attribute: "electricity used to melt wax", boundary: "The workshop. What the wax supplier uses is left out" } },
          { write: 1, is: { note: "The wax supplier gave no figure, so its share is not in here. No equipment was on record to look at" } },
          { write: 3, not_written: true },
        ] },
        good: heater,
        poor: { when: "it is in storage", like: { status: "in-storage" }, then: { go_on: "Nothing it could use is counted until it is in use.", leaves: [
          { write: 0, is: { attribute: "electricity used to melt wax", boundary: "The workshop without the heater, which is in storage. What the wax supplier uses is left out" } },
          { write: 1, is: { note: "The wax supplier gave no figure, so its share is not in here. The heater is in storage and is not counted" } },
          { write: 3, not_written: true },
        ] } },
        changed: { go_on: "The next yearly figure takes it in. This one stands for the equipment there was." },
        taken_back: { mark: "What was counted in is marked, and a person says whether the figure has to be put right." },
      },
      {
        record: Lease, for: "the places the business heats, lights and throws waste from", needed: false,
        missing: { go_on: "The team is taken to work from home. Homes are left out of the figure, and the figure says so.", leaves: [
          { write: 0, is: { boundary: "The heater only. Homes and what the wax supplier uses are left out" } },
          { write: 1, is: { note: "The wax supplier gave no figure, so its share is not in here. What people use at home is not in here either" } },
          { write: 2, is: { basis: ["product/test-candle", "hazardous-substance/test-cleaner", "obligation/test-waste-rule"] } },
        ] },
        good: workshop,
        poor: { when: "it has ended", like: { status: "ended" }, then: { go_on: "The place is counted only for the months it was held.", leaves: [
          { write: 0, is: { boundary: "The workshop for the months it was held, and its heater. What the wax supplier uses is left out" } },
          { write: 1, is: { note: "The wax supplier gave no figure, so its share is not in here. The workshop is counted only for the months it was held" } },
        ] } },
        changed: { go_on: "A new rent or end date does not change what the place uses." },
        taken_back: { mark: "The figure is marked, because it may count a place the business never had." },
      },
      {
        record: Supplier, for: "what others make, send and store for the business", needed: false,
        missing: { go_on: "Only what the business does itself is judged, and the result says that suppliers are left out.", leaves: [
          { write: 0, is: { boundary: "The workshop and its heater. Suppliers are left out, because none is on record" } },
          { write: 1, is: { note: "This is only what the business uses itself. No supplier is on record" } },
        ] },
        good: { id: "test-wax-maker", name: "Test wax maker", supplies: ["wax"], status: "approved" },
        poor: { when: "it is only a candidate", like: { status: "candidate" }, then: { go_on: "Nothing has been bought from it, so nothing is counted.", leaves: [
          { write: 0, is: { boundary: "The workshop and its heater. No supplier is counted, because nothing was bought from one yet" } },
          { write: 1, is: { note: "This is only what the business uses itself. Nothing was bought from the wax maker yet" } },
        ] } },
        changed: { go_on: "The next figure uses what it supplies by then. If the supplier itself is replaced, that is a new one and is looked at afresh." },
        taken_back: { mark: "A figure that came from this supplier is marked, because nobody may be there to stand behind it." },
      },
      {
        record: HazardousSubstance, for: "what could poison, burn or spill, how much of it there is, and what already holds it in", needed: false,
        missing: { go_on: "The result says none is on the register, and not that there is none.", leaves: [
          { write: 2, not_written: true },
          { write: 3, is: { basis: ["fixed-asset/test-heater", "product/test-candle"] } },
        ] },
        good: cleaner,
        poor: { when: "it is no longer held", like: { status: "retired" }, then: { go_on: "It is left out, apart from the question of how the last of it was thrown away.", leaves: [
          { write: 2, is: { about: "Test value: we no longer hold the cleaning fluid that catches fire easily. Is there a rule on how the last of it had to be thrown away?" } },
          { write: 3, is: { basis: ["fixed-asset/test-heater", "product/test-candle"] } },
        ] } },
        changed: { mark: "If there is more of it, or it is kept elsewhere, what keeps it in check is marked to be looked at now and not at the yearly round." },
        taken_back: { mark: "The question asked about a law on it is marked, since it may no longer need an answer." },
      },
      {
        record: Obligation, for: "the laws and contracts already on the register, so that nothing is asked twice", needed: false,
        missing: { go_on: "Everything a law could cover is asked about, because none is known yet.", leaves: [
          { write: 2, is: { about: "Test value: no law is on record yet. We hold five liters of cleaning fluid that catches fire easily, throw the rags away, rent a workshop, and send candles by post. Which rules are there on each of these?", basis: ["product/test-candle", "hazardous-substance/test-cleaner", "lease/test-workshop"] } },
        ] },
        good: {
          id: "test-waste-rule", title: "Test value: hand in dangerous waste", kind: "other", authority: "Test environment office", basis: "Test waste act, section 4", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: { go_on: "What it covers is not asked about again. The rest is asked about as before.", leaves: [] } },
        changed: { mark: "What is done to keep that effect down is marked, because it may now fall short of the law." },
        taken_back: { propose_again: "The question it answered is open again, so it is asked once more." },
      },
    ],
    tries: [
      {
        when: "the product is another one", reads: { product: { id: "test-soap", name: "Test soap", description: "Test value: a wax soap poured by hand and sent by post" } },
        leaves: [
          { write: 0, is: { entity: "test-soap" } },
          { write: 2, is: { basis: ["product/test-soap", "hazardous-substance/test-cleaner", "lease/test-workshop", "obligation/test-waste-rule"] } },
          { write: 3, is: { basis: ["hazardous-substance/test-cleaner", "fixed-asset/test-heater", "product/test-soap"] } },
        ],
      },
      {
        when: "the heater is in storage, and nothing keeps the substance in", reads: { "fixed-asset": { status: "in-storage" }, "hazardous-substance": { controls_held: [] } },
        leaves: [
          { write: 0, is: { attribute: "electricity used to melt wax", boundary: "The workshop without the heater, which is in storage. What the wax supplier uses is left out" } },
          { write: 1, is: { note: "The wax supplier gave no figure, so its share is not in here. The heater is in storage and is not counted" } },
          { write: 3, is: { about: "Test value: the cleaning fluid has no label and no safe place. Operations labels it and locks it away.", basis: ["hazardous-substance/test-cleaner", "product/test-candle"] } },
        ],
      },
    ],
    left: [
      { contents: [1, 2, 3, 7], why: "What each product, place or supplier does to the environment, how it scores and who answers for the entry wait for a type called environmental-impact, which does not exist yet." },
    ],
  },
  "13.9.1.2": {
    leaves: "An inspection of how safely and cleanly the business works is asked for, place by place and law by law, with what it finds and what is done about each failure.",
    writes: [
      asks({
        from: "13.9.1.2", wants: Audit, closes: [1],
        drawn: ["obligation.title", "obligation.basis", "lease.kind", "fixed-asset.location", "hazardous-substance.location"],
        basis: ["obligation/test-clear-exits", "lease/test-workshop", "fixed-asset/test-heater", "hazardous-substance/test-cleaner"],
        saying: "what the inspection must find out, the places, equipment and substances it walks through, and the laws it holds them to",
        about: "Test value: is the workshop safe to work in and are we handling the cleaning fluid as the law asks? It covers the workshop and the heater, and leaves out desks at home. It uses the test fire act.",
      }),
      asks({
        from: "13.9.1.2", wants: AuditFinding, closes: [3],
        drawn: ["obligation.title", "obligation.basis", "hazardous-substance.controls_held", "hazardous-substance.protection", "fixed-asset.status"],
        basis: ["obligation/test-clear-exits", "hazardous-substance/test-cleaner", "fixed-asset/test-heater"],
        asked: "What did you see that day for each thing the law asks for, and was it met? Name the ones that were met too.",
        saying: "one line for each thing a law asks for: what it asks, what was seen on the day, and whether it was met, the ones that were met included",
        about: "Test value: the fire act asks for a clear way out. Boxes stood in front of the back door. Not met. The fluid is labelled and locked away. Met. The heater stands clear of the wall. Met.",
      }),
      asks({
        from: "13.9.1.2", wants: CorrectiveAction, only_when: "a person says that something the law asks for was not met", due: { in_order: true, by: "person" }, closes: [5], drawn: ["obligation.owner", "obligation.due_date"],
        asked: "For each thing not met: what let it happen, what will be done, by whom and by when, and who looks afterwards?",
        basis: ["obligation/test-clear-exits"],
        saying: "for each thing not met: what let it happen, what is done, by whom and by when, and who looks afterwards. Anything that could hurt someone today is dealt with the same day",
        about: "Test value: there is no shelf for deliveries, so they land by the door. Operations clears the door today and puts up a shelf by February 1. The test founder looks on February 8.",
      }),
    ],
    reads: [
      {
        record: Obligation, for: "the health, safety and environmental laws and contracts to hold the business to", needed: true,
        missing: { wait: "Without a law or rule on file, an inspection is only an opinion. It opens once 13.9.2.1 has found the first one and it is on the register." },
        good: {
          id: "test-clear-exits", title: "Test value: keep the ways out clear", kind: "other", authority: "Test fire office", basis: "Test fire act, section 3", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "none of them applies to the business", like: { status: "not-applicable" }, then: { wait: "There is nothing to be held to. It opens once one applies, which the first employee or the first workshop usually brings." } },
        changed: { mark: "What was found against the old wording is marked. A stricter law is looked at now, and not at the next yearly round." },
        taken_back: { mark: "Findings that rested on it are marked. A danger that was seen is still put right, law or no law." },
      },
      {
        record: Lease, for: "the places to walk through", needed: false,
        missing: { go_on: "The inspection covers where people really work, such as a desk at home, and says that no premises were on file.", leaves: [
          { write: 0, is: { about: "Test value: is it safe where people work and are we handling the cleaning fluid as the law asks? No premises are on file, so it covers where people really work, desks at home included, and the heater. It uses the test fire act.", basis: ["obligation/test-clear-exits", "fixed-asset/test-heater", "hazardous-substance/test-cleaner"] } },
        ] },
        good: workshop,
        poor: { when: "it is not signed yet", like: { status: "proposed" }, then: { go_on: "The place is left out for now. Nobody works there yet.", leaves: [
          { write: 0, is: { about: "Test value: is it safe where people work and are we handling the cleaning fluid as the law asks? The workshop is not signed for yet and is left out. It covers the heater and desks at home. It uses the test fire act.", basis: ["obligation/test-clear-exits", "lease/test-workshop", "fixed-asset/test-heater", "hazardous-substance/test-cleaner"] } },
        ] } },
        changed: { go_on: "The rooms are the same whatever the lease now says." },
        taken_back: { mark: "Steps still open for that place are marked, because it may no longer be ours to put right." },
      },
      {
        record: FixedAsset, for: "equipment that could hurt someone", needed: false,
        missing: { go_on: "Whoever inspects writes down the equipment they see, and the result says none was on file.", leaves: [
          { write: 0, is: { about: "Test value: is the workshop safe to work in and are we handling the cleaning fluid as the law asks? It covers the workshop, and leaves out desks at home. No equipment is on file, so whoever inspects writes down what they see. It uses the test fire act.", basis: ["obligation/test-clear-exits", "lease/test-workshop", "hazardous-substance/test-cleaner"] } },
          { write: 1, is: { about: "Test value: the fire act asks for a clear way out. Boxes stood in front of the back door. Not met. The fluid is labelled and locked away. Met. No equipment is on file. A heater was seen, clear of the wall. Met.", basis: ["obligation/test-clear-exits", "hazardous-substance/test-cleaner"] } },
        ] },
        good: heater,
        poor: { when: "it is away for repair", like: { status: "in-repair" }, then: { go_on: "It is inspected when it comes back and before anyone uses it.", leaves: [
          { write: 0, is: { about: "Test value: is the workshop safe to work in and are we handling the cleaning fluid as the law asks? It covers the workshop, and leaves out desks at home. The heater is away for repair and is looked at before anyone uses it again. It uses the test fire act.", basis: ["obligation/test-clear-exits", "lease/test-workshop", "fixed-asset/test-heater", "hazardous-substance/test-cleaner"] } },
          { write: 1, is: { about: "Test value: the fire act asks for a clear way out. Boxes stood in front of the back door. Not met. The fluid is labelled and locked away. Met. The heater is away for repair and was not looked at." } },
        ] } },
        changed: { propose_again: "Equipment that was moved or altered is inspected again where it now stands." },
        taken_back: { go_on: "What was seen that day was seen. A step to repair it is no longer needed once it has gone." },
      },
      {
        record: HazardousSubstance, for: "dangerous substances, where they are, and which safeguards are really in place", needed: false,
        missing: { go_on: "Whoever inspects looks in the cupboards and says what they found, because an empty register proves nothing.", leaves: [
          { write: 0, is: { about: "Test value: is the workshop safe to work in? It covers the workshop and the heater, and leaves out desks at home. No dangerous substance is on file, so whoever inspects looks in the cupboards. It uses the test fire act.", basis: ["obligation/test-clear-exits", "lease/test-workshop", "fixed-asset/test-heater"] } },
          { write: 1, is: { about: "Test value: the fire act asks for a clear way out. Boxes stood in front of the back door. Not met. No dangerous substance is on file, and none was in the cupboards. The heater stands clear of the wall. Met.", basis: ["obligation/test-clear-exits", "fixed-asset/test-heater"] } },
        ] },
        good: cleaner,
        poor: { when: "none of the safeguards is in place", like: { controls_held: [] }, then: { go_on: "The inspection starts there, and it goes down as not met at once.", leaves: [
          { write: 0, is: { about: "Test value: is the workshop safe to work in and are we handling the cleaning fluid as the law asks? It starts with the fluid, which has none of its safeguards. It covers the workshop and the heater, and leaves out desks at home. It uses the test fire act.", basis: ["obligation/test-clear-exits", "lease/test-workshop", "fixed-asset/test-heater", "hazardous-substance/test-cleaner"] } },
          { write: 1, is: { about: "Test value: the fluid has no label and stands in the open. Not met. The fire act asks for a clear way out. Boxes stood in front of the back door. Not met. The heater stands clear of the wall. Met." } },
          { write: 2, is: { about: "Test value: nobody was asked to look after the fluid. Operations labels it and locks it away today. There is no shelf for deliveries, so they land by the door. Operations clears the door today and puts up a shelf by February 1. The test founder looks on February 8." } },
        ] } },
        changed: { propose_again: "If more is held or it has been moved, that corner is inspected again." },
        taken_back: { mark: "Its finding is marked until someone confirms the substance has left the building." },
      },
    ],
    tries: [
      {
        when: "it is another law", reads: { obligation: { id: "test-marked-exits" } },
        leaves: [
          { write: 0, is: { basis: ["obligation/test-marked-exits", "lease/test-workshop", "fixed-asset/test-heater", "hazardous-substance/test-cleaner"] } },
          { write: 1, is: { basis: ["obligation/test-marked-exits", "hazardous-substance/test-cleaner", "fixed-asset/test-heater"] } },
          { write: 2, is: { basis: ["obligation/test-marked-exits"] } },
        ],
      },
    ],
    left: [
      { contents: [2, 6], why: "An audit has no field yet for the days on site and the team, or for strengths, weaknesses and improvements suggested." },
      { contents: [4], why: "A finding has no field yet for what shows it to be so." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
