// Written by packages/naive/importers/record-type-modules.ts from the data model and origin-certificate.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { OriginCertificate as Record } from "./records.d.ts";

/** One certification that goods come from the country they are said to come from, so that a lower tariff can be claimed: the goods, the trade agreement, the rule of origin they meet, who signed it and the shipments or months it covers. The papers that prove it are named and kept. */
export const OriginCertificate = recordType<Record>()({
  id: "origin-certificate",
  function: "finance",
  data: "transactional",
  route: "finance/origin-certificates",
  paths: ["instance/**/finance/origin-certificates/*.json"],
  schema: "origin-certificate.schema.json",
  sourceRole: "of-record",
});
export type OriginCertificate = Record;
