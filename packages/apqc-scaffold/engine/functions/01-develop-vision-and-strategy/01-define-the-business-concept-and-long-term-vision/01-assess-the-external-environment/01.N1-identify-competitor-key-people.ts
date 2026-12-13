import { defineElement, undef } from "../../../../model.ts"
import { activity } from "../../../../effect/activity.ts"

export const element = defineElement({
  id: "1.1.1.1.N1",
  pcf: null,
  name: "Identify competitor key people",
  level: 5,
  parent: "1.1.1.1",
  origin: "naive",
  writes: [
    { record: "1.1/person", properties: undef("P10", "the property list of this record is not known") },
  ],
  reads: [
  ],
  external: ["external-world"],
  undefinedReads: [undef("P08", "which competitor the task works on, and whether it reads the competitor identity: the doc says only that reads follow the element reach")],
})

export const { read, write, run } = activity(element)
