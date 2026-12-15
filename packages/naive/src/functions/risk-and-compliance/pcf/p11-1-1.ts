// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_1_1: Element = {
  id: "11.1.1", level: 3, parent: "11.1",
  apqc: { pcf_id: 16439, name: "Establish the enterprise risk framework and policies", definition: "Creating an agenda for the rules and regulations of enterprise risk that deal with hazardous, financial, operational, and strategic risks. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.1.2","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"8.6.1","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"9.2.1","kind":"control"},{"to":"9.7.4","kind":"control"},{"to":"9.7.5","kind":"control"},{"to":"9.7.6","kind":"control"},{"to":"10.4.8","kind":"control"},{"to":"10.4.11","kind":"control"},{"to":"1.3.2","kind":"control"},{"to":"1.3.5","kind":"control"},{"to":"2.1.1","kind":"control"},{"to":"2.1.4","kind":"control"},{"to":"2.3.1","kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

export const e11_1_1_1: Element = {
  id: "11.1.1.1", level: 4, parent: "11.1.1",
  apqc: { pcf_id: 16440, name: "Determine risk tolerance for organization", definition: "Recognizing the organization's tolerance for risk, given risk-return trade-offs for one or more anticipated and predictable consequences." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e11_1_1_2: Element = {
  id: "11.1.1.2", level: 4, parent: "11.1.1",
  apqc: { pcf_id: 16441, name: "Develop and maintain enterprise risk policies and procedures", definition: "Establishing and maintaining the policies and procedures for managing risk. Create rules and regulations for enterprise risk dealing with hazardous, financial, operational, and strategic risks." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e11_1_1_3: Element = {
  id: "11.1.1.3", level: 4, parent: "11.1.1",
  apqc: { pcf_id: 16442, name: "Identify and implement enterprise risk management tools", definition: "Recognizing and implementing tools for managing risk. Identify and apply enterprise risk management tools. Leverage methods and processes to manage risks and opportunities associated with business objectives." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e11_1_1_4: Element = {
  id: "11.1.1.4", level: 4, parent: "11.1.1",
  apqc: { pcf_id: 16443, name: "Coordinate the sharing of risk knowledge across the organization", definition: "Communicating the knowledge about risk within the organization. Identify operational risks. Share risk information within the organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("shar", NAME_PARSE, null, ["grounded"]) },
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

export const e11_1_1_5: Element = {
  id: "11.1.1.5", level: 4, parent: "11.1.1",
  apqc: { pcf_id: 16444, name: "Prepare and report enterprise risk to executive management and board", definition: "Preparing and presenting reports about enterprise risk to the management of the organization. Create reports for management on hazard risks (e.g., property damage and liability torts), financial risks (e.g., currency and liquidity risks), and operational risks (e.g., product failure, customer satisfaction, social trends, and competition)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
