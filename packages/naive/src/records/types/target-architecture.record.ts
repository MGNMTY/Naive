// Written by packages/naive/importers/record-type-modules.ts from the data model and target-architecture.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TargetArchitecture as Record } from "./records.d.ts";

/** What the maker means the business or one product to be (EE-266), the target architecture of TOGAF 10 held as an ISO/IEC/IEEE 42010 architecture description. Each part fills one slot: a Venture Anatomy Matrix sub-matrix on the business target, a column of the product row of the Product Anatomy Matrix on a product target, or a linked telos, goal, requirement or bet named by route and never copied; its origin is original or a pattern library block adopted (EE-268). An agent proposes parts as candidates on an open decision; only a person accepts one, and the router refuses an agent write of accepted_by or accepted_at. Routes strategy/target and strategy/target/products/[id]. The baseline and the gap are read by packages/naive/src/engine/gap.ts, and a gap whose slot the current phase gate reads holds the phase change. naive target recommend (packages/naive/src/engine/borrowed-parts.ts) recommends building blocks for an empty slot of the business target as candidates on an open decision, target-borrow-<slot>, and adopts none */
export const TargetArchitecture = recordType<Record>()({
  id: "target-architecture",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/target/business.json","instance/**/strategy/target/products/*.json"],
  schema: "target-architecture.schema.json",
});
export type TargetArchitecture = Record;
