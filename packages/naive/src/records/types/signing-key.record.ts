// Written by packages/naive/importers/record-type-modules.ts from the data model and signing-key.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SigningKey as Record } from "./records.d.ts";

/** One public key a person or a digital worker signs its acts with (EE-313). The private key never enters the business. Once a business has an active person key, every act as a person must be signed by an active key that person holds, and the router refuses one that is not (packages/naive/src/core/identity.ts). Its status follows the signing-key kind in packages/naive/src/engine/kinds/signing-key.ts, and a key write is admitted under .naive/identity.lock. Written by naive keys. Route governance/keys/[id] */
export const SigningKey = recordType<Record>()({
  id: "signing-key",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/keys/*.json"],
  schema: "signing-key.schema.json",
});
export type SigningKey = Record;
