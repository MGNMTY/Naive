// Written by packages/naive/importers/record-type-modules.ts from the data model and employee-certificate.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmployeeCertificate as Record } from "./records.d.ts";

/** One certificate one person holds, given by the business or by an outside body: what it says they can do, what it rests on, who decided and signed it, the day it was issued and when it runs out, and how others can check it is real. Each renewal, suspension and appeal is a dated entry, so what it allows today can be read from it. A person puts it in force and retires it. */
export const EmployeeCertificate = recordType<Record>()({
  id: "employee-certificate",
  function: "human-capital",
  data: "transactional",
  route: "people/certificates",
  paths: ["instance/**/people/certificates/*.json"],
  schema: "employee-certificate.schema.json",
  sourceRole: "of-record",
});
export type EmployeeCertificate = Record;
