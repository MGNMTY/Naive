import { defineElement } from "../../../../../model.ts"

// The error boundary (conventions, decision 12): platform code that runs the nearest error.ts above a failing process
// (or the root global-error.ts), then appends one failure entry to the failing process's L2 failures record and traces it.
export const element = defineElement({
  id: "platform:error-boundary",
  pcf: null,
  name: "Error boundary (platform code, not a PCF element)",
  level: "platform",
  parent: null,
  origin: "platform",
  writes: [
    { record: "1.1/failures", properties: ["failures[]"] },
  ],
  reads: [],
  external: [],
  undefinedReads: [],
})
