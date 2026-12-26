// The partners the business works with now, which 3.5.5.2 sends pieces to and 3.5.5.3 reviews. Pure.
import type { Facts } from "../../../../engine/program/program.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { all, type Kept } from "../../what-a-run-reads.ts";

export const activePartners = (f: Facts): readonly Kept<Partner>[] => all(f, Partner).filter((p) => p.status === "active");
