// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_5_4: Element = {
  id: "6.5.4", level: 3, parent: "6.5",
  apqc: { pcf_id: 12672, name: "Evaluate and manage warranty performance", definition: "Assessing the cost and effectiveness of warranties." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"11.3.6","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e6_5_4_1: Element = {
  id: "6.5.4.1", level: 4, parent: "6.5.4",
  apqc: { pcf_id: 20118, name: "Measure customer satisfaction with warranty handling and resolution", definition: "Evaluating how satisfied customers are with how product warranties are managed and resolved." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_4_2: Element = {
  id: "6.5.4.2", level: 4, parent: "6.5.4",
  apqc: { pcf_id: 12676, name: "Monitor and report on warranty management metrics", definition: "Comparing warranties by using applicable metrics to see how they are handled and resolved. Develop and submit reports that summarize significant conclusions." },
  verb: { generic: hole("not derived yet"), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_4_3: Element = {
  id: "6.5.4.3", level: 4, parent: "6.5.4",
  apqc: { pcf_id: 20119, name: "Identify improvement opportunities", definition: "Determining how warranties and warranty management can be made better and more efficient." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_4_4: Element = {
  id: "6.5.4.4", level: 4, parent: "6.5.4",
  apqc: { pcf_id: 12674, name: "Identify opportunities to eliminate warranty waste", definition: "Finding ways to phase out unused or seldom used warranties." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.47), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_4_5: Element = {
  id: "6.5.4.5", level: 4, parent: "6.5.4",
  apqc: { pcf_id: 20120, name: "Investigate fraudulent claims", definition: "Reviewing and assessing claims that contain deliberately incorrect information or that have been submitted with the goal to deceive the system." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
