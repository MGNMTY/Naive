import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { E4_3_3_6 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";

/** What was inspected, the verdict, and each characteristic that failed with how many units. */
const whatFailed = (id: string, { item, lot, readings, verdict }: Inspection): string => {
  const inspected = [...(lot ? [`lot ${lot}`] : []), ...(item ? [`item ${item}`] : [])].join(", ");
  const failed = (readings ?? []).flatMap((r) => r.units_failed ? [`${r.characteristic} ${r.units_failed}`] : []);
  return [
    `Inspection ${id}${inspected ? ` of ${inspected}` : ""} ended in ${verdict}`,
    ...(failed.length > 0 ? [`Units failed on each characteristic: ${failed.join(", ")}`] : []),
  ].join(". ");
};

/** Corrective action is wanted for each inspection that rejected something or sent it to be made again. */
export const performRootCauseAnalysisRule = (f: Facts): readonly Rec[] =>
  held(f, Inspection).filter((i) => i.value.verdict === "reject" || i.value.verdict === "rework").map((i) => request({
    from: E4_3_3_6, wants: CorrectiveAction, subject: { type: Inspection, id: i.id },
    about: whatFailed(i.id, i.value),
    basis: [named(Inspection, i.id), ...(i.value.lot ? [named(Lot, i.value.lot)] : [])],
  }));
