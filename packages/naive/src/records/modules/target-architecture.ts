// The target architecture record type (target-architecture.schema.json): what the maker means the business or one
// of its products to be (EE-266).
import { Schema } from "effect";
import { dateTime, dependentRequired, nonEmpty, pat, slug, when } from "./lib.ts";

const Slot = Schema.Union([
  Schema.Struct({
    anatomy: slug.annotateKey({ description: "A sub-matrix id of the Venture Anatomy Matrix (packages/naive/src/functions/strategy/venture-anatomy.json)" }),
    cell: Schema.optionalKey(nonEmpty.annotate({ description: "The cell within the sub-matrix, when the part fills one cell rather than the whole sub-matrix" })),
  }),
  Schema.Struct({
    product_anatomy: pat("^[a-z0-9][a-z0-9_]*$").annotate({ description: "A column of the Product Anatomy Matrix: a question id of packages/naive/src/functions/products/frameworks/product-anatomy/product-anatomy.questions.json, or spillover. The row is the target's product" }),
  }),
  Schema.Struct({
    record: pat("^foundation/(telos|goals/[a-z0-9][a-z0-9-]*|requirements/[a-z0-9][a-z0-9-]*|bets/[a-z0-9][a-z0-9-]*)$").annotate({ description: "The route of a linked telos, goal, requirement or bet. Its words stay in that record, which keeps its one writer" }),
  }),
], { mode: "oneOf" }).annotate({
  identifier: "slot",
  description: "The one place the part fills: a Venture Anatomy Matrix sub-matrix (business target), a column of the Product Anatomy Matrix row of the target's product (product target), or a linked record",
});

const Origin = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("original") }),
  Schema.Struct({
    kind: Schema.Literal("adopted"),
    block: pat("^[a-z0-9][a-z0-9-]*/[a-z0-9][a-z0-9-]*$").annotate({ description: "<catalog id>/<block id> of a block in packages/naive/library/patterns/" }),
  }),
], { mode: "oneOf" }).annotate({
  identifier: "origin",
  description: "Where the part came from: the maker's own idea, or a building block adopted from the pattern library (EE-268)",
});

const Part = Schema.Struct({
  id: slug.annotateKey({ description: "The part's id, unique in its target" }),
  slot: Slot,
  value: Schema.optionalKey(nonEmpty.annotate({ description: "What the maker means for this slot, in their words. Absent for a linked record, whose words stay in it" })),
  origin: Origin,
  accepted_by: Schema.optionalKey(nonEmpty.annotate({ description: "The person who accepted the part. Only a person sets it: the router refuses an agent's write of it, and mentura merge of a decided target decision sets it to the person who merges" })),
  accepted_at: Schema.optionalKey(dateTime.annotate({ description: "When the part was accepted" })),
  why: Schema.optionalKey(nonEmpty.annotate({ description: "Why the part is in the target, as the proposer or the maker put it" })),
}).check(dependentRequired({ accepted_by: ["accepted_at"], accepted_at: ["accepted_by"] })).annotate({ identifier: "part" });

export const TargetArchitecture = Schema.Struct({
  level: Schema.Literals(["business", "product"]).annotate({ description: "business for foundation/target/business.json, product for foundation/target/products/<product>.json" }),
  product: Schema.optionalKey(slug).annotateKey({ description: "The product the target is for (products/<product>.json). Required on a product target" }),
  parent: Schema.optionalKey(Schema.Literal("foundation/target").annotate({ description: "The business target this product target nests under (EE-266)" })),
  parts: Schema.Array(Part),
  concept_of_operations: Schema.optionalKey(Part).annotateKey({ description: "The purpose half of the target (ISO/IEC/IEEE 29148:2018): a part whose slot links the telos, foundation/telos" }),
}).annotate({
  title: "Target architecture",
  description: "What the maker means the business or one of its products to be (EE-266), the target architecture of TOGAF 10's Architecture Development Method held as an ISO/IEC/IEEE 42010 architecture description: foundation/target/business.json for the business, foundation/target/products/<product>.json for each product. Each part fills one slot: a sub-matrix (and optionally a cell) of the Venture Anatomy Matrix on the business target, a column of the product's row of the Product Anatomy Matrix on a product target, or a linked telos, goal, requirement or bet, named by its route and never copied. An agent proposes a part as a candidate on an open decision (EE-211); only a person accepts one, and the router refuses an agent's write that sets or changes a part's accepted_by or accepted_at. packages/naive/src/checks/check-target.ts checks it across files. The baseline and the gap are read by packages/naive/src/engine/gap.ts (EE-267, EE-269), and a gap whose slot the current phase gate reads holds the phase change. packages/naive/src/engine/borrowed-parts.ts (naive target recommend) recommends building blocks for an empty slot of the business target as candidates on an open decision, target-borrow-<slot>, and adopts none.",
}).check(
  when({ has: ["level"], eq: { level: "product" } }, { require: ["product", "parent"] }, "A product target names its product and the business target it nests under"),
  when({ has: ["level"], eq: { level: "business" } }, { forbid: ["product", "parent"] }, "The business target names no product and no parent"),
);
export type TargetArchitecture = typeof TargetArchitecture.Type;
