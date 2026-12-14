// Record generator for a disclosure (EE-334): one snapshot of a document sent to an outside party. The party, the
// audience, the document kind, the channel and the sha256 of the rendered bytes are asked; the artifact is the blob
// store's file for that sha256, and every draft is drafted, because approving the bytes is a person's act and never a
// draft's field. The draft goes to the write chain for governance/disclosures/<id>.json.
import { BLOBS, blobRel } from "../../core/blobs.ts";
import { cli, drop, questions, schemaOf, slug, validate } from "./generate.ts";
import { nowIso } from "../../platform/clock.ts";
import type { Disclosure } from "../../records/types/records.d.ts";

export const record = "disclosure";

export type Answers = Partial<Pick<Disclosure, "id" | "party" | "audience" | "document_kind" | "sha256" | "rendered_at" | "channel" | "note">>;
const DERIVED = ["artifact", "status", "approved_by", "approved_at", "logged_at", "delivered_at", "delivered_by"];
export const describe = () => ({ record, ask: questions(schemaOf(record)).filter((q: { field: string }) => !DERIVED.includes(q.field)),
  derived: { id: "<party>-<document kind> unless given", artifact: `${BLOBS}/<first two hex>/<sha256>`, status: "drafted", rendered_at: "now unless given", channel: "email unless given" } });

export function draft(a: Answers) {
  if (!a.party || !a.document_kind || !a.audience || !a.sha256) return { ok: false, record, errors: ["a disclosure needs its party, its audience, its document kind and the sha256 of its bytes"] };
  if (!/^[0-9a-f]{64}$/.test(a.sha256)) return { ok: false, record, errors: ["sha256 is not a SHA-256 in lowercase hex"] };
  const id = a.id ?? slug(`${a.party}-${a.document_kind}`);
  const rec = drop({ id, party: a.party, audience: a.audience, document_kind: a.document_kind, artifact: blobRel(a.sha256),
    sha256: a.sha256, rendered_at: a.rendered_at ?? nowIso(), channel: a.channel ?? "email", status: "drafted", note: a.note }) as Disclosure;
  const v = validate(record, rec);
  return { ok: v.ok, record, route: `governance/disclosures/${id}`, draft: rec, errors: v.errors };
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli({ record, describe, draft });
