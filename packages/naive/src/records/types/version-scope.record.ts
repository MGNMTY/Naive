// Written by packages/naive/importers/record-type-modules.ts from the data model and version-scope.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VersionScope as Record } from "./records.d.ts";

/** The cut of a product's vision that one version ships (EE-264): the version as Semantic Versioning 2.0.0 writes it, the product, the part of the vision it reaches, the capabilities and requirements it includes, the ones it excludes with why and the later version each is planned for, and its status. The product vision and release planning stay apart: the vision names no version, and a version scope says which part of it this one carries. Only a person commits it, so an agent's write that commits, ships or supersedes a scope is held as a draft (versionScopeCommits in packages/naive/src/engine/version-scopes.ts). Route product/versions/[id] */
export const VersionScope = recordType<Record>()({
  id: "version-scope",
  function: "products",
  data: "master",
  route: null,
  paths: ["instance/**/product/versions/*.json"],
  schema: "version-scope.schema.json",
});
export type VersionScope = Record;
