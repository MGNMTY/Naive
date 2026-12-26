// Written by packages/naive/importers/record-type-modules.ts from the data model and competitor-signals.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CompetitorSignals as Record } from "./records.d.ts";

/** What signals say about one competitor, rendered by the signal projector from the signals salient for it. Only the projector writes it; a person corrects it by emitting a superseding signal */
export const CompetitorSignals = recordType<Record>()({
  id: "competitor-signals",
  function: "strategy",
  data: "transactional",
  route: null,
  paths: ["instance/**/competitors/*/signals.json"],
  schema: "competitor-signals.schema.json",
});
export type CompetitorSignals = Record;
