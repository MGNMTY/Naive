import { defineL3 } from "../../../../model.ts"

import { element as e_1_1_1_1 } from "./01-identify-competitors.ts"
import { element as e_1_1_1_1_N1 } from "./01.N1-identify-competitor-key-people.ts"
import { element as e_1_1_1_2 } from "./02-analyze-and-evaluate-competition.ts"
import { element as e_1_1_1_3 } from "./03-identify-potential-product-or-service-alternatives.ts"
import { element as e_1_1_1_4 } from "./04-identify-economic-trends.ts"
import { element as e_1_1_1_5 } from "./05-identify-political-and-regulatory-factors.ts"
import { element as e_1_1_1_6 } from "./06-identify-environmental-factors.ts"
import { element as e_1_1_1_7 } from "./07-identify-social-and-cultural-changes.ts"
import { element as e_1_1_1_8 } from "./08-assess-new-technologies.ts"
import { element as e_1_1_1_9 } from "./09-analyze-demographics.ts"
import { element as e_1_1_1_10 } from "./10-evaluate-intellectual-property.ts"
import { element as e_projector } from "./platform-writers/signal-projector.ts"
import { element as e_error_boundary } from "./platform-writers/error-boundary.ts"
import { element as e_catalog_writer } from "./catalog-writers/catalog-writer.ts"

export const element = defineL3({
  id: "1.1.1", pcf: 10017, name: "Assess the external environment", level: 3, parent: "1.1", origin: "apqc",
  // a writer that is platform code, not an element of 1.1.1
  platformWriters: ["platform:signal-projector", "platform:error-boundary"],
  // Naive's catalog writer: writes the shared catalog; the customer's activities only read it
  catalogWriters: ["naive.catalog-writer"],
})

// the activities and the custom task, in PCF order. The reads of 1.1.1 are the union of theirs (no separate list).
export const children = [e_1_1_1_1, e_1_1_1_1_N1, e_1_1_1_2, e_1_1_1_3, e_1_1_1_4, e_1_1_1_5, e_1_1_1_6, e_1_1_1_7, e_1_1_1_8, e_1_1_1_9, e_1_1_1_10] as const
export const platformWriterDecls = [e_projector, e_error_boundary] as const
export const catalogWriterDecls = [e_catalog_writer] as const
