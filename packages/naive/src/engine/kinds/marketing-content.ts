// Marketing content on the one machine: the words of one item on a public page are drafted or approved, and approving
// them and taking them down are a person's. The page stores no status, because whether it is approved is what its
// `publish` field says, so the state is read from that field and never kept beside it. The rule for changed words is the
// one every record has (record-kind.ts, approved-edit.ts): words a person approved change only by a person.

import type { Actor } from "../../../../kernel/src/machine/machine.ts";
import type { Admission } from "../../platform/graph/admit.ts";
import { describeBlock, kindFrom, recordAdmission, type BlockEvent, type ResolvedBlock } from "./record-kind.ts";

type Page = Readonly<Record<string, unknown>>;

const event = (by: "anyone" | "person", why: string): BlockEvent => ({ class: "act", by, agent: "hold", why });

export const BLOCK: ResolvedBlock = {
  kind: "marketing-content", record: "marketing-content", schema: "marketing-content.schema.json",
  field: "publish", list: null, at: "state", part_id: null, says: "The words of one item on a public page", fallback: null,
  states: { drafted: { stage: "open" }, approved: { stage: "done" } },
  events: {
    draft: event("anyone", "Anyone drafts {id}; nothing drafted is on the site."),
    approve: event("person", "Only a person approves {id}, because approving puts its words before the public under the business's name."),
    "take-down": event("person", "Only a person takes {id} off the site."),
  },
  moves: [
    { from: "absent", on: "draft", to: "drafted" },
    { from: "drafted", on: "approve", to: "approved" },
    { from: "approved", on: "take-down", to: "drafted" },
  ],
};

export const marketingContent = kindFrom(BLOCK);
export const REGISTERED = describeBlock(BLOCK);

/** The page with its state in place of the fields that say it. Who approved it and when go with the approval. */
const stated = ({ publish, approved_by: _by, approved_at: _at, ...page }: Page): Page => ({ ...page, state: publish === true ? "approved" : "drafted" });

/** What the door says of one write of a page, `before` null when there is none yet. Pure. */
export const contentAdmission = (before: unknown, after: unknown, actor: Actor): Admission =>
  recordAdmission(BLOCK, REGISTERED, before === null || before === undefined ? null : stated(before as Page), stated(after as Page), actor);
