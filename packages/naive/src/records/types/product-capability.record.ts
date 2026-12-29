// Written by packages/naive/importers/record-type-modules.ts from the data model and product-capability.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProductCapability as Record } from "./records.d.ts";

/** One capability of a product, or a category of them (EE-224): its name, the product it belongs to, the category above it (a chain that ends under the products function), the agent role that owns it and its status (proposed, building, live or retired; only a person marks it live or retired, EE-610). An app reads it to staff a capability agent and to give a site container its owner. The feature report (naive features, EE-228) reads it with the goals and requirements it names, the bugs that name it, the support cases through those bugs, feedback and telemetry for its id, and its provenance. Route product/capabilities/[id] */
export const ProductCapability = recordType<Record>()({
  id: "product-capability",
  function: "products",
  data: "master",
  route: null,
  paths: ["instance/**/product/capabilities/*.json"],
  schema: "product-capability.schema.json",
});
export type ProductCapability = Record;
