// Written by packages/naive/importers/record-type-modules.ts from the data model and telos.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Telos as Record } from "./records.d.ts";

/** The end the venture exists to reach: statement, end state, measures, owner outcome, exit criteria per phase (EE-023). Since strategy 0.5.0 a framework for thinking (packages/naive/frameworks/telos): the telos-to-goals migration splits it into canonical goals and exit criteria and archives it; the route still reads, rendered from them */
export const Telos = recordType<Record>()({
  id: "telos",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/telos.json","instance/**/purpose/telos.json"],
  schema: "telos.schema.json",
});
export type Telos = Record;
