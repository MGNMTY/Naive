// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-anatomy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VentureAnatomy as Record } from "./records.d.ts";

/** The Venture Anatomy Matrix (EE-157), the venture's architecture description after ISO/IEC/IEEE 42010:2022: eleven sub-matrices (models), each naming its record types, owning function, the Regulation S-K items it covers, the phase it is expected from and how it nests, and the viewpoints (Lean Canvas, Business Model Canvas, S-1 outline) that select views over them */
export const VentureAnatomy = recordType<Record>()({
  id: "venture-anatomy",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "venture-anatomy.schema.json",
});
export type VentureAnatomy = Record;
