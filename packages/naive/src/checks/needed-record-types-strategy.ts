// The record types Strategy's register still needs, as a specification a check can read (open build
// strategy-record-types). Frozen: a builder builds to it and never edits it.
//
// Strategy's register (functions/strategy/document-contents.json) has seven contents no existing type can hold.
// Six of them are held by the three types below. The seventh, the sensitivity test of 1.3.3.1, is a computation
// over the scoring model: it is worked out on read and stored nowhere, so no field may hold it.
//
// Each field has its shape and says whether a record must carry it. Each type has a right record with made-up
// values that fills every field, and wrong records, each a copy of the right one with one fault. The rules work out
// many more wrong records from the right one (wrongsOf). needed-record-types-spec-test.ts holds this file to itself,
// and needed-record-types-strategy-test.ts holds the repository to it.
//
// packages/naive/src/functions/strategy/record-types-needed.md says why each type is needed and why each shape is as it is.
import { changed, day, group, id, list, may, must, number, one, ref, text, whole, without, type Example, type Needed } from "./needed-record-types.ts";

const model: Example = {
  id: "initiative-scoring",
  criteria: [
    {
      id: "strategic-fit", definition: "How far the initiative moves a goal the business has set", weight: 3,
      scale: { lowest: 1, highest: 5 },
      anchors: [{ score: 1, means: "It moves no goal" }, { score: 3, means: "It moves one goal part of the way" }, { score: 5, means: "It meets one goal in full" }],
    },
    {
      id: "cost", definition: "What it takes in money and work, the cheaper the higher", weight: 1,
      scale: { lowest: 1, highest: 5 },
      anchors: [{ score: 1, means: "More than a year of the whole team" }, { score: 5, means: "Less than a month of one person" }],
    },
  ],
  set_by: "The founder",
};

const topic: Example = { id: "water-use", name: "Water use in dyeing", pillar: "environmental", value_chain: ["upstream", "own-operations"], impact: { score: 4 } };

const reading: Example = {
  id: "new-market-entry-2026-q4", initiative: "new-market-entry", metric: "signed-pilots", as_of: "2026-12-31",
  explanation: "Two pilots slipped to January because the buyer froze spending in December",
};

export const NEEDED: readonly Needed[] = [
  {
    // The criteria initiatives are scored against: a list other records are read against, so a reference record.
    // A weight is any number from nothing up, read against the sum of the weights. A scale is the lowest and the
    // highest score a criterion can get, and an anchor says what one score on it means.
    id: "prioritization-model", function: "strategy", data: "reference", writer: "1.3.3.1",
    fields: {
      criteria: must(list(group({
        id: must(id),
        definition: must(text),
        weight: must(number(0)),
        scale: must(group({ lowest: must(whole()), highest: must(whole()) })),
        anchors: must(list(group({ score: must(whole()), means: must(text) }), 1)),
      }), 1)),
      set_by: must(text),
    },
    computed: ["sensitivity"],
    holds: [
      { activity: "1.3.3.1", item: "The criteria and what each means", fields: ["criteria[].id", "criteria[].definition"] },
      { activity: "1.3.3.1", item: "Their weights and who set them", fields: ["criteria[].weight", "set_by"] },
      { activity: "1.3.3.1", item: "The scale and the anchor for each score", fields: ["criteria[].scale", "criteria[].anchors"] },
    ],
    right: [model],
    wrong: [
      { what: "a model with no criterion", record: changed(model, ["criteria"], []) },
      { what: "a criterion nobody defined", record: without(model, ["criteria", 0, "definition"]) },
      { what: "a weight below nothing", record: changed(model, ["criteria", 0, "weight"], -1) },
      { what: "a criterion with no anchor for any score", record: changed(model, ["criteria", 1, "anchors"], []) },
      { what: "a model nobody set", record: without(model, ["set_by"]) },
      { what: "a model that stores its sensitivity test", record: changed(model, ["sensitivity"], "The order holds until cost weighs 2") },
    ],
  },
  {
    // One environmental, social or governance topic the business judged material: a lasting fact, so a master record.
    // A topic can be listed before it is scored, so the impact may be left out, and an impact always has its score.
    id: "material-topic", function: "strategy", data: "master", writer: "1.2.2.8",
    fields: {
      name: must(text),
      pillar: must(one("environmental", "social", "governance")),
      value_chain: must(list(one("upstream", "own-operations", "downstream"), 1)),
      impact: may(group({ score: must(number(0)) })),
    },
    computed: [],
    holds: [
      { activity: "1.2.2.8", item: "The environmental, social and governance topics across the business and its value chain", fields: ["name", "pillar", "value_chain"] },
      { activity: "1.2.2.8", item: "Each topic scored for the impact the business has", fields: ["impact.score"] },
    ],
    right: [topic, without(topic, ["impact"])],
    wrong: [
      { what: "a topic with no name", record: without(topic, ["name"]) },
      { what: "a pillar that is none of the three", record: changed(topic, ["pillar"], "financial") },
      { what: "a place in the value chain that is none of the three", record: changed(topic, ["value_chain"], ["upstream", "everywhere"]) },
      { what: "a topic nowhere in the value chain", record: changed(topic, ["value_chain"], []) },
      { what: "an impact with no score", record: changed(topic, ["impact"], {}) },
      { what: "an impact scored in words", record: changed(topic, ["impact", "score"], "high") },
      { what: "a topic that stores the money at stake, which stays on the risk", record: changed(topic, ["financial"], 250000) },
    ],
  },
  {
    // One reading of one initiative against its baseline, with the explanation a person gave: one event, so a
    // transactional record. The gap itself is the target less the reading, worked out on read. The record exists
    // for the explanation, so a record must carry it.
    id: "initiative-performance", function: "strategy", data: "transactional", writer: "1.3.4.3",
    fields: {
      initiative: must(ref("strategic-initiative")),
      metric: must(ref("metric")),
      as_of: must(day),
      explanation: must(text),
    },
    computed: ["gap"],
    holds: [
      { activity: "1.3.4.3", item: "The gap explained", fields: ["explanation"] },
    ],
    right: [reading],
    wrong: [
      { what: "a reading of no initiative", record: without(reading, ["initiative"]) },
      { what: "an initiative given by its title where its id belongs", record: changed(reading, ["initiative"], "New Market Entry") },
      { what: "a metric given as a number", record: changed(reading, ["metric"], 12) },
      { what: "a day no calendar has", record: changed(reading, ["as_of"], "2026-12-32") },
      { what: "a reading nobody explained", record: without(reading, ["explanation"]) },
      { what: "a reading that stores its gap", record: changed(reading, ["gap"], -2) },
    ],
  },
];
