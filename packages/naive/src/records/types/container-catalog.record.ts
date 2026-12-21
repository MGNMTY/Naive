// Written by packages/naive/importers/record-type-modules.ts from the data model and container-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ContainerCatalog as Record } from "./records.d.ts";

/** The containers a public page is built from, owned by the web and digital interface designer role (EE-280): one kind per component the marketing matrix names plus the chrome, each with its landmark element, its layout from a fixed set and its slots with the message kinds each takes, and the stack every container is built with and the frameworks it may not use. layout.ts beside it proves the catalog against the matrix, places a business's approved messages into containers in sitemap order, and checks a container's source */
export const ContainerCatalog = recordType<Record>()({
  id: "container-catalog",
  function: "marketing-and-sales",
  data: "reference",
  route: null,
  paths: [],
  schema: "container-catalog.schema.json",
});
export type ContainerCatalog = Record;
