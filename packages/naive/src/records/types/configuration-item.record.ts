// Written by packages/naive/importers/record-type-modules.ts from the data model and configuration-item.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ConfigurationItem as Record } from "./records.d.ts";

/** One thing the business's systems are made of: an application, a dependency, a device, an environment, a data store or an account, with what it is, where it runs and what it rests on. The set of them is the inventory a release, an incident and a security baseline all read. */
export const ConfigurationItem = recordType<Record>()({
  id: "configuration-item",
  function: "it",
  data: "master",
  route: "it/configuration-items",
  paths: ["instance/**/it/configuration-items/*.json"],
  schema: "configuration-item.schema.json",
});
export type ConfigurationItem = Record;
