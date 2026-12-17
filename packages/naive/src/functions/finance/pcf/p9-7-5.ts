// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_7_5: Element = {
  id: "9.7.5", level: 3, parent: "9.7",
  apqc: { pcf_id: 11208, name: "Monitor and execute risk and hedging transactions", definition: "Performing transactions that limit investment risk with the help of derivatives, such as options and futures contracts. Manage interest rates, foreign exchange, and exposure risks. Develop and execute hedging transactions. Evaluate and refine hedging positions. Produce hedge accounting transactions and reports. Monitor credit." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.41), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"derivatives","place":"inside"}, DEFINITION_CUE, 0.91, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.4","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"9.10.4","kind":"input"},{"to":"13.8.6","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_7_5_1: Element = {
  id: "9.7.5.1", level: 4, parent: "9.7.5",
  apqc: { pcf_id: 12974, name: "Develop risk management/hedging strategy", definition: "Taking an investment position to offset exposure to certain risks. This may include purchasing opposite of the organization's position in the marketplace, using derivatives transactions, or futures contracts." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to offset exposure to certain risks", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

export const e9_7_5_2: Element = {
  id: "9.7.5.2", level: 4, parent: "9.7.5",
  apqc: { pcf_id: 11209, name: "Manage interest rate risk", definition: "Handling risks arising from changes in the interest rate." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_2_1: Element = {
  id: "9.7.5.2.1", level: 5, parent: "9.7.5.2",
  apqc: { pcf_id: 19575, name: "Manage interest rate market data", definition: "Collecting and storing data that pertains to interest rate markets." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_2_2: Element = {
  id: "9.7.5.2.2", level: 5, parent: "9.7.5.2",
  apqc: { pcf_id: 19576, name: "Determine interest rate exposure for all markets", definition: "Identifying potential interest rate risks for all markets." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.48), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_2_3: Element = {
  id: "9.7.5.2.3", level: 5, parent: "9.7.5.2",
  apqc: { pcf_id: 19577, name: "Determine interest rate hedge requirements in accordance with risk policy", definition: "Deciding the requirements on interest rate investments that are made by trading in futures or options market, on the basis of the accepted risk policy." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"risk policy","source":"APQC definition"}], DEFINITION_CUE, 1, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_2_4: Element = {
  id: "9.7.5.2.4", level: 5, parent: "9.7.5.2",
  apqc: { pcf_id: 19578, name: "Execute interest rate trades", definition: "Performing trading on interest rates." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.39), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_3: Element = {
  id: "9.7.5.3", level: 4, parent: "9.7.5",
  apqc: { pcf_id: 11210, name: "Manage foreign exchange risk", definition: "Taking care of foreign-exchange risks." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_3_1: Element = {
  id: "9.7.5.3.1", level: 5, parent: "9.7.5.3",
  apqc: { pcf_id: 19579, name: "Manage foreign exchange market data", definition: "Handling and processing information about changes in foreign exchange rates." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_3_2: Element = {
  id: "9.7.5.3.2", level: 5, parent: "9.7.5.3",
  apqc: { pcf_id: 19580, name: "Determine foreign exchange exposure for all currencies", definition: "Establishing potential foreign exchange risks for all currencies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_3_3: Element = {
  id: "9.7.5.3.3", level: 5, parent: "9.7.5.3",
  apqc: { pcf_id: 19581, name: "Determine foreign exchange hedge requirements in accordance with risk policy", definition: "Deciding the requirements on investments in foreign exchange made by trading in futures or options market, on the basis of current risk policy." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"risk policy","source":"APQC definition"}], DEFINITION_CUE, 1, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_3_4: Element = {
  id: "9.7.5.3.4", level: 5, parent: "9.7.5.3",
  apqc: { pcf_id: 19582, name: "Execute foreign exchange trades", definition: "Executing all aspects for foreign exchange trade within foreign exchange market. This includes buying, selling, and exchanging currencies at the current or expressed price point." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.6), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_3_5: Element = {
  id: "9.7.5.3.5", level: 5, parent: "9.7.5.3",
  apqc: { pcf_id: 19583, name: "Manage foreign exchange balance sheet risk", definition: "Overseeing the foreign exchange balance sheet with an eye towards potential risk. Risks include changes in conversion rates between the time the transaction occurred and when it is completed, or when transactions are made in a denomination other than that of the organization's base currency." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_4: Element = {
  id: "9.7.5.4", level: 4, parent: "9.7.5",
  apqc: { pcf_id: 11211, name: "Manage exposure risk", definition: "Taking care of exposure risks. Maintain financial investments in particular investments or a portfolios that could be risky for the organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_4_1: Element = {
  id: "9.7.5.4.1", level: 5, parent: "9.7.5.4",
  apqc: { pcf_id: 19584, name: "Determine current customer exposures and limit exceptions", definition: "Establishing ongoing risks that the customers face, and the exceptions to exceeded limits." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.35), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_4_2: Element = {
  id: "9.7.5.4.2", level: 5, parent: "9.7.5.4",
  apqc: { pcf_id: 19585, name: "Resolve customer exposure limit violations", definition: "Settling cases that involve violations of customer exposure limit." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_4_3: Element = {
  id: "9.7.5.4.3", level: 5, parent: "9.7.5.4",
  apqc: { pcf_id: 19586, name: "Manage customer collateral", definition: "Handling customer securities to recover loans that are not paid back." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to recover loans that are not paid back", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

export const e9_7_5_4_4: Element = {
  id: "9.7.5.4.4", level: 5, parent: "9.7.5.4",
  apqc: { pcf_id: 19587, name: "Perform annual customer credit reviews", definition: "Conducting reviews to assess customer credit on a yearly basis. Introduce changes or make recommendations, if needed." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_5: Element = {
  id: "9.7.5.5", level: 4, parent: "9.7.5",
  apqc: { pcf_id: 20137, name: "Execute hedging transactions", definition: "Implementing hedging strategy in attempt to alleviate risk. This will include all options, depravities, and futures contracts agreed upon in Develop risk management/hedging strategy [12974]." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.4), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_5_1: Element = {
  id: "9.7.5.5.1", level: 5, parent: "9.7.5.5",
  apqc: { pcf_id: 19588, name: "Measure physical positions", definition: "Evaluating investments made in some market to offset the risks of investing in a contrary or opposing market." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.28), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_5_2: Element = {
  id: "9.7.5.5.2", level: 5, parent: "9.7.5.5",
  apqc: { pcf_id: 19589, name: "Establish hedges", definition: "Determining which hedge options to execute." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_5_3: Element = {
  id: "9.7.5.5.3", level: 5, parent: "9.7.5.5",
  apqc: { pcf_id: 19590, name: "Unwind hedges", definition: "Closing out a position or cashing in derivatives early." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("unwind", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_5_4: Element = {
  id: "9.7.5.5.4", level: 5, parent: "9.7.5.5",
  apqc: { pcf_id: 11213, name: "Evaluate and refine hedging positions", definition: "Examining options in the market for hedging investments. Select an option." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_5_5: Element = {
  id: "9.7.5.5.5", level: 5, parent: "9.7.5.5",
  apqc: { pcf_id: 11215, name: "Monitor credit", definition: "Revising credit reports periodically for accurateness and changes that could be suggestive of duplicitous activity." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_5_6: Element = {
  id: "9.7.5.6", level: 4, parent: "9.7.5",
  apqc: { pcf_id: 11214, name: "Produce hedge accounting transactions and reports", definition: "Preparing and documenting accounts and records of all hedging investment transactions to reduce risks due to change in markets." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
