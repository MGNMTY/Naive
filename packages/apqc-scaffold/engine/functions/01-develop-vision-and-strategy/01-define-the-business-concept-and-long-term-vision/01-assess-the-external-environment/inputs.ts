// Upstream inputs of process 1.1.1. Order comes only from these dependencies, not from a precedence list.
// "start" sets the scope of the work. A draft of the record satisfies it. The other inputs are "seal":
// a draft of 1.1.1 may run without them, and a baseline seals only once each of them is sealed (C37).
// Every input names a producing process (C45). Catalog data is not an input.
import { defineInputs } from "../../../../effect/conventions.ts"

export default defineInputs({
  process: "1.1.1",
  inputs: [
    { record: "venture/venture-profile", from: ["1.1.4.1", "1.2.5"], need: "seal", readBy: ["1.1.1.4", "1.1.1.5", "1.1.1.10"] },
    { record: "1.1/jurisdictions", from: ["1.1.4.1"], need: "seal", readBy: ["1.1.1.5"] },
    { record: "1.1/problem", from: ["2.2.1"], need: "seal", readBy: ["1.1.1.3"] },
    { record: "3.1/icp", from: ["3.1.1.2"], need: "start", readBy: ["1.1.1.2", "1.1.1.3", "1.1.1.4", "1.1.1.5", "1.1.1.6", "1.1.1.7", "1.1.1.9"] },
    { record: "2.1/product-portfolio", from: ["2.1"], need: "seal", readBy: ["1.1.1.1", "1.1.1.2", "1.1.1.3", "1.1.1.4", "1.1.1.5", "1.1.1.6", "1.1.1.8", "1.1.1.10"] },
    { record: "3.2/offering", from: ["3.2.1.1"], need: "start", readBy: ["1.1.1.1"] },
    { record: "11.2/regulatory-compliance", from: ["11.2"], need: "seal", readBy: ["1.1.1.5"] },
    { record: "12.4/ip-portfolio", from: ["12.4"], need: "seal", readBy: ["1.1.1.10"] },
    { record: "1.1.2/customer-needs", from: ["1.1.2"], need: "seal", readBy: ["1.1.1.7"] },
  ],
})
