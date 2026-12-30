// Written by packages/naive/importers/record-type-modules.ts from the data model and plant-alarm.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PlantAlarm as Record } from "./records.d.ts";

/** One alarm of the plant: what it warns of, the level that sets it off and why that level, its words, look and sound, what the operator does and in how long, and who switched it off and until when. Each time it goes off is a plant event. */
export const PlantAlarm = recordType<Record>()({
  id: "plant-alarm",
  function: "supply-chain",
  data: "master",
  route: "supply-chain/plant-alarms",
  paths: ["instance/**/supply-chain/plant-alarms/*.json"],
  schema: "plant-alarm.schema.json",
  sourceRole: "of-record",
});
export type PlantAlarm = Record;
