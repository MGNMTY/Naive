import type { CodeStep } from "../../../../../engine/program/code.ts";
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { holdsBuildEquipment } from "../../holds-build-equipment.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";
import { E4_3_1_5 } from "../../../handles.ts";
import { type Held, held, named, request } from "../../../raise.ts";

/** The older test for 4.3.1.5: whether the asset files on disk hold equipment a build depends on. No activity runs it. */
export const planForPreventiveMaintenanceRule: CodeStep = { element: "4.3.1.5", from: "supply-chain/4-3-1-schedule-production", step: "plan-for-preventive-maintenance", kind: "test", run: holdsBuildEquipment };

const CLASS = "production-equipment";

/** The day a machine is next due and the work order that says so: the latest day any finished service of it gave. */
const nextService = (f: Facts, machine: string): { readonly day: string; readonly order: string } | undefined =>
  held(f, WorkOrder).flatMap(({ id, value }) => {
    const day = value.performed?.next_due;
    return value.asset === machine && value.status === "fulfilled" && day !== undefined ? [{ day, order: id }] : [];
  }).toSorted((a, b) => b.day.localeCompare(a.day))[0];

const called = (m: Held<FixedAsset>): string => `${m.value.name} (${m.id})`;

/** One maintenance plan is wanted while no approved plan covers production equipment. Once one does, a work order is wanted for the day each machine is next due. */
export const askForPreventiveMaintenanceRule = (f: Facts): readonly Rec[] => {
  const machines = held(f, FixedAsset).filter((a) => a.value.category === CLASS && (a.value.status === "in-use" || a.value.status === "in-repair"));
  if (machines.length === 0) return [];
  const covered = held(f, MaintenancePlan).some((p) => p.value.status === "approved" && p.value.approach?.some((a) => a.asset_class === CLASS));
  if (!covered) {
    return [request({
      from: E4_3_1_5, wants: MaintenancePlan, subject: { type: MaintenancePlan, id: CLASS },
      about: `No approved maintenance plan covers these machines: ${machines.map(called).join(", ")}`,
      basis: machines.map((m) => named(FixedAsset, m.id)),
    })];
  }
  return machines.flatMap((m) => {
    const next = nextService(f, m.id);
    return next ? [request({
      from: E4_3_1_5, wants: WorkOrder, subject: { type: FixedAsset, id: `${m.id}-${next.day}` },
      about: `${called(m)} is due its next service on ${next.day}`,
      basis: [named(FixedAsset, m.id), named(WorkOrder, next.order)],
    })] : [];
  });
};
