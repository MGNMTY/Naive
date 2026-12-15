// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_3_2: Element = {
  id: "6.3.2", level: 3, parent: "6.3",
  apqc: { pcf_id: 12669, name: "Process warranty claims", definition: "Identifying, investigating, and processes warranty claims. This process includes: receipt and validation of a warranty claim; definition and diagnosis /root cause analysis of an issue and recommendation for corrective action; the determination of responsibility for settlement of the claim; the transaction being approved or denied; and the originator being notified and payment authorized. In the case of a recurring event, further investigation (definition and diagnosis or root cause analysis) is performed, and a recommendation for corrective action is made and implemented in production/design. It ends when the claim is closed. Suggested KPI" },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("claim", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"6.5.4","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"6.3.3","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"4.1.8","kind":"input"},{"to":"9.7.2","kind":"input"},{"to":"13.4.4","kind":"input"},{"to":"13.5.3","kind":"input"},{"to":"13.8.10","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e6_3_2_1: Element = {
  id: "6.3.2.1", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20096, name: "Receive warranty claim", definition: "Receiving incoming warranty claims. Route claim to correct department. Document claim." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_2: Element = {
  id: "6.3.2.2", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 12671, name: "Validate warranty claim", definition: "Ensuring that the claim falls within the parameters of the warranty in question. After validation is made, the claim must be investigated." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_3: Element = {
  id: "6.3.2.3", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20097, name: "Investigate warranty issues", definition: "Executing investigational and analysis of warranty claims. This involves notification and definition of a warranty issue, includes the scheduling of a field service agent to perform further investigation; the request and receipt of defective parts; and diagnosis/root cause analysis. This concludes with the receipt of the result and recommendation for corrective action." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_3_1: Element = {
  id: "6.3.2.3.1", level: 5, parent: "6.3.2.3",
  apqc: { pcf_id: 20098, name: "Define issue", definition: "Defining the issue of the claim. The warranty team will look into the issue and understand whether it is covered by the claim code or if more detail is required. Field service will be scheduled to further qualify the definition of the issue and to collect more evidence." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.28), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to further qualify the definition of the issue and to collect more evidence", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_3_2_3_2: Element = {
  id: "6.3.2.3.2", level: 5, parent: "6.3.2.3",
  apqc: { pcf_id: 12677, name: "Schedule field service", definition: "Scheduling additional investigative field service. This is performed for high priority claims or claims that require additional investigation. Field service engineers will gather additional information, perform further investigation, and qualify the definition of the issue." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("schedule", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_3_3: Element = {
  id: "6.3.2.3.3", level: 5, parent: "6.3.2.3",
  apqc: { pcf_id: 12678, name: "Request and receive defective part", definition: "Requesting receipt of a defective part for further investigation." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("request", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_3_4: Element = {
  id: "6.3.2.3.4", level: 5, parent: "6.3.2.3",
  apqc: { pcf_id: 20099, name: "Investigate issue/perform root cause analysis", definition: "Investigating claims by an appropriate functional representative. Once the issue has been clearly defined and diagnosed and a recommendation for corrective action is determined, it will be provided to the warranty management team." },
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

export const e6_3_2_3_5: Element = {
  id: "6.3.2.3.5", level: 5, parent: "6.3.2.3",
  apqc: { pcf_id: 20100, name: "Receive investigation result/recommendation for corrective action", definition: "Receiving investigative results to assess claim approval or denial. The warranty team will assess the results of the investigation and the recommendations for corrective action." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_4: Element = {
  id: "6.3.2.4", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20101, name: "Determine responsible party", definition: "Identifying responsible party for a claim. There is no negotiation with the supplier at this point. There can be multiple warranties applicable to the same part: a new part warranty, a new product warranty (for the product the part is installed on), and a supplier warranty from the company that last repaired the part. The information required for this decision would be the output of Receive component/part and analyze fault [19728].\"" },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null, ["grounded"]),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_3_2_5: Element = {
  id: "6.3.2.5", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20102, name: "Manage pre-authorizations", definition: "Authorizing claims prior to submittal." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_6: Element = {
  id: "6.3.2.6", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 12668, name: "Approve or reject warranty claim", definition: "Following Defining issue [20098], an approval or rejection with be made against the warranty claim. If it is deemed that the claim falls within the warranty parameters, the claim will be approved. If the claim is deemed to fall outside warranty parameters, the claim with be rejected." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: proposed(["it is deemed that the claim falls within the warranty parameters","the claim is deemed to fall outside warranty parameters"], DEFINITION_CUE, 0.75, ["grounded"]),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_3_2_7: Element = {
  id: "6.3.2.7", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20103, name: "Notify originator of approve/reject decision", definition: "Contacting the originator of whether the warranty claim has been approved or rejected." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("notify", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_8: Element = {
  id: "6.3.2.8", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20104, name: "Authorize payment", definition: "Allowing for a payment to be made to the claimant." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("authorize", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_9: Element = {
  id: "6.3.2.9", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 20105, name: "Close claim", definition: "Archiving and closing the warranty claim after a final decision has been made to either approve or reject." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.45), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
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

export const e6_3_2_10: Element = {
  id: "6.3.2.10", level: 4, parent: "6.3.2",
  apqc: { pcf_id: 12667, name: "Reconcile warranty transaction disposition", definition: "Assuring that the warranty transaction has been completed." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.35), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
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
