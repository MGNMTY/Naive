// What whoever sent an act asks of the answer.

import type { KeyObject } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { receiptHolds, type Receipt } from "../ports/timeline-proofs.ts";
import { hashOf, type Envelope, type Line } from "../ports/timeline.ts";
import { openParts, sentParts } from "../reads/index.ts";

/** The question of whoever sent an envelope: the model whose key this is keeps this very act, with this outcome, at this place. */
export const provesKept = (envelope: Envelope, answer: { readonly seq: number; readonly outcome: Line["outcome"]; readonly receipt: Receipt }, key: KeyObject): boolean => {
  const { receipt, seq, outcome } = answer, { digests, parts } = sentParts(envelope.payload);
  return receipt.beside.seq === seq && receipt.signed.checkpoint.size === seq && isDeepStrictEqual(receipt.beside.outcome, outcome)
    && openParts(envelope.payloadDigest, digests, parts)._tag === "Opened"
    && hashOf({ ...receipt.beside, envelope: { ...envelope, payload: receipt.payload }, hash: "" }) === receipt.line && receiptHolds(receipt, key);
};
