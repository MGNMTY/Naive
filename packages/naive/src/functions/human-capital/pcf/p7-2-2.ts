// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_2_2: Element = {
  id: "7.2.2", level: 3, parent: "7.2",
  apqc: { pcf_id: 10440, name: "Recruit/Source candidates", definition: "Recruiting new candidates for deployment across various functional areas inside the organization. Select methods for sourcing new employees. Manage relationships with third-party agencies. Stage recruitment fairs and drives. Manage employee referral programs." },
  verb: { generic: hole("not derived yet"), content: proposed("recruit", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"mechanism"},{"to":"7.2.3","kind":"input"},{"to":"7.2.5","kind":"input"},{"to":"5.4.2","kind":"mechanism"},{"to":"7.2.4","kind":"input"},{"to":"6.2.1","kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

export const e7_2_2_1: Element = {
  id: "7.2.2.1", level: 4, parent: "7.2.2",
  apqc: { pcf_id: 10453, name: "Determine recruitment methods and channels", definition: "Defining the methods and channels for recruitments in order to maximize the amount of candidate availability. Use channels such as headhunting, job postings, job portals, networking websites, and media advertising. Choose from the various methods of recruitment such as internal/external third-party sourcing." },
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

export const e7_2_2_2: Element = {
  id: "7.2.2.2", level: 4, parent: "7.2.2",
  apqc: { pcf_id: 10454, name: "Perform recruiting activities/events", definition: "Organizing and executing recruiting activities and events. Activities and events include on-campus hiring, refresher courses, information sessions, career fairs, etc. to increase the coverage of the sourcing in order to ensure that the most deserving and appropriate candidates are hired." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_2_3: Element = {
  id: "7.2.2.3", level: 4, parent: "7.2.2",
  apqc: { pcf_id: 21699, name: "Develop and maintain candidate pool", definition: "Cultivating relationships with potential job candidates even when there are no immediate openings. Building the talent pipeline for potential future hiring needs." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_2_4: Element = {
  id: "7.2.2.4", level: 4, parent: "7.2.2",
  apqc: { pcf_id: 10455, name: "Manage recruitment vendors", definition: "Establishing and maintaining relationships with recruitment vendors (suppliers). Create and maintain relationships with third-party agencies such as staffing and firms to expand. Use these relationships to implement the sourcing process effectively." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_2_5: Element = {
  id: "7.2.2.5", level: 4, parent: "7.2.2",
  apqc: { pcf_id: 17047, name: "Manage employee referral programs", definition: "Creating and managing a recruiting strategy where current employees are rewarded for referring qualified candidates for employment." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_2_6: Element = {
  id: "7.2.2.6", level: 4, parent: "7.2.2",
  apqc: { pcf_id: 17048, name: "Manage recruitment channels", definition: "Establishing and maintaining internal and external channels for recruiting. Extract the best out of every recruitment channel. Manage all the processes related to all the sourcing channels including maintaining career pages on the organization website." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
