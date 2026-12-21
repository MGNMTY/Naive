// Written by packages/naive/importers/record-type-modules.ts from the data model and bet.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Bet as Record } from "./records.d.ts";

/** One strategic claim the venture is betting on (EE-221): a requirement for strategy. Its kind says what sort of claim it is (empirical, forecast, causal, premise, selection-rule) and the claim's parts (population, measure, comparator, threshold, resolves_by) are fields, so a machine can check that the bet is verifiable without reading the sentence. A person registers it, or a pre-registration that tests it is registered, and from then on the claim never changes: a narrowed claim is a new bet that supersedes it. Only a person sets a probability or resolves one, and a forecast's prior is scored by Brier. Route strategy/bets/[id] */
export const Bet = recordType<Record>()({
  id: "bet",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/bets/*.json"],
  schema: "bet.schema.json",
});
export type Bet = Record;
