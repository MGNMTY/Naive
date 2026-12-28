import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { E4_1_1_8 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";

/** A written procedure is wanted for each product whose bill of materials a person approved. */
export const defineStandardOperatingProceduresRule = (f: Facts): readonly Rec[] =>
  held(f, BillOfMaterials).filter((b) => b.value.status === "approved").map((b) => request({
    from: E4_1_1_8, wants: Process, subject: { type: Product, id: b.value.product },
    about: `A written procedure for making ${b.value.product}, following ${b.id}`,
    basis: [named(BillOfMaterials, b.id)],
  }));
