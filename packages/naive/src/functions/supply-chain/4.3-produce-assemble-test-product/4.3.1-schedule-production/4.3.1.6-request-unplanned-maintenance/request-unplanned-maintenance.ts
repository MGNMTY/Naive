import type { CodeStep } from "../../../../../engine/program/code.ts";
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { buildEquipmentFailed } from "../build-equipment-failed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";
import { E4_3_1_6 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";

/** The older test for 4.3.1.6: whether the asset files on disk mark such equipment in repair. No activity runs it. */
export const requestUnplannedMaintenanceRule: CodeStep = { element: "4.3.1.6", from: "supply-chain/4-3-1-schedule-production", step: "request-unplanned-maintenance", kind: "test", run: buildEquipmentFailed };

/** Whether a repair of the machine is already ordered and still to be done, or this activity's request for one still waits. */
const alreadyAsked = (f: Facts, machine: string): boolean =>
  held(f, WorkOrder).some(({ value: w }) => w.asset === machine && w.kind === "corrective" && w.status !== "rejected" && w.status !== "fulfilled" && w.status !== "cancelled")
  || held(f, Request).some(({ value: r }) => r.from === E4_3_1_6 && r.status === "requested" && r.basis?.includes(named(FixedAsset, machine)));

/** A work order is wanted for each production machine that is in repair with nobody asked to repair it. */
export const askForRepairRule = (f: Facts): readonly Rec[] =>
  held(f, FixedAsset).filter((a) => a.value.category === "production-equipment" && a.value.status === "in-repair" && !alreadyAsked(f, a.id)).map((a) => request({
    from: E4_3_1_6, wants: WorkOrder, subject: { type: FixedAsset, id: `${a.id}-repair-${f.today}` },
    about: `${a.value.name} (${a.id}) is out of use`,
    basis: [named(FixedAsset, a.id)],
  }));
