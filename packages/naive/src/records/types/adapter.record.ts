// Written by packages/naive/importers/record-type-modules.ts from the data model and adapter.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Adapter as Record } from "./records.d.ts";

/** What runs Naive on a platform or in an agent harness (Z-4): the entry files a harness adapter writes into a venture and where it loads skills, or the tests a platform adapter runs. A platform's adapter lives in the app that hosts Naive and is passed in with NAIVE_PLATFORM_ADAPTER. Verified when it passes the framework's tests (packages/naive/src/interfaces/adapters.ts verify) */
export const Adapter = recordType<Record>()({
  id: "adapter",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "adapter.schema.json",
});
export type Adapter = Record;
