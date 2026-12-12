// inputs.ts: the upstream inputs of process 1.1.1 and the kind of dependency on each (conventions, decision 20, Dec 12, 2026).
//   "start" the process cannot run at all, not even a draft, until the input exists: a required Effect service whose Layer
//           fails with a typed NotReady error otherwise (engine/effect/inputs.ts)
//   "seal"  drafts may run without it, but a baseline of 1.1.1 cannot be sealed until the input is itself sealed (checker C37)
// An input is a record 1.1.1 reads that no 1.1.1 element writes and that is not pinned catalog data. "from" names the process
// or L2 group that produces it. The labels are pending: Torian decides start or seal for each input (gap D20).
import { undef } from "../../../../model.ts"
import { defineInputs } from "../../../../effect/conventions.ts"

const PENDING = undef("D20", "labels pending: start or seal is decided with Torian")
export default defineInputs({
  process: "1.1.1",
  inputs: [
    { record: "venture/venture-profile", from: ["1.1.4.1", "1.2.5"], need: PENDING, readBy: ["1.1.1.4", "1.1.1.5", "1.1.1.10"] },
    { record: "1.1/jurisdictions", from: ["1.1.4.1"], need: PENDING, readBy: ["1.1.1.5"] },
    { record: "1.1/problem", from: ["1.1"], need: PENDING, readBy: ["1.1.1.3"] },
    { record: "1.2/icp", from: ["1.2"], need: PENDING, readBy: ["1.1.1.2", "1.1.1.3", "1.1.1.4", "1.1.1.5", "1.1.1.6", "1.1.1.7", "1.1.1.9"] },
    { record: "2.1/product-portfolio", from: ["2.1"], need: PENDING, readBy: ["1.1.1.1", "1.1.1.2", "1.1.1.3", "1.1.1.4", "1.1.1.5", "1.1.1.6", "1.1.1.8", "1.1.1.10"] },
    { record: "3.2/offering", from: ["3.2"], need: PENDING, readBy: ["1.1.1.1"] },
    { record: "11.2/regulatory-compliance", from: ["11.2"], need: PENDING, readBy: ["1.1.1.5"] },
    { record: "12.4/ip-portfolio", from: ["12.4"], need: PENDING, readBy: ["1.1.1.10"] },
    { record: "platform/decisions", from: ["platform"], need: PENDING, readBy: ["1.1.1.2", "1.1.1.3", "1.1.1.6", "1.1.1.8"] },
    { record: "UNDEFINED/tenant-overlay", from: [], need: PENDING, readBy: ["1.1.1.1"] },
    { record: "UNDEFINED/dogfood-library", from: [], need: PENDING, readBy: ["1.1.1.1"] },
    { record: "UNDEFINED/interviews", from: [], need: PENDING, readBy: ["1.1.1.7"] },
    { record: "UNDEFINED/telos", from: [], need: PENDING, readBy: ["1.1.1.9"] },
  ],
})
