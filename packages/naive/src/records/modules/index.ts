// Every record type that is defined by a module (master design section 13). The module is canonical: its schema file
// in packages/naive/src/records/ is written from it by scripts/record-modules.ts and is never edited by hand. A type
// that is not listed here keeps its hand-written schema until it is converted.
import type { Schema } from "effect";
import { Bet } from "./bet.ts";
import { Experiment } from "./experiment.ts";
import { IdeaProfile } from "./idea-profile.ts";
import { ReceptionFile } from "./reception.ts";
import { TargetArchitecture } from "./target-architecture.ts";

export type RecordModule = { readonly type: string; readonly file: string; readonly schema: Schema.Top };

export const MODULES: readonly RecordModule[] = [
  { type: "bet", file: "bet.schema.json", schema: Bet },
  { type: "experiment", file: "experiment.schema.json", schema: Experiment },
  { type: "idea-profile", file: "idea-profile.schema.json", schema: IdeaProfile },
  { type: "reception", file: "reception.schema.json", schema: ReceptionFile },
  { type: "target-architecture", file: "target-architecture.schema.json", schema: TargetArchitecture },
];

/** A record names no field its type does not declare, as additionalProperties false says in the exported schema. */
export const decodeOptions = { onExcessProperty: "error" } as const;
