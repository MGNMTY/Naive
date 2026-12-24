import { E10_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SignRenewOrGiveNoticeDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10964, name: "Change fit/form/function of workspace and facilities"
// APQC PCF 8.0, element 10964, definition: "Modifying the formation of the workspace and its assets. Make necessary changes in an office space with all assets (tables, chairs, computers, admin staff, interior designing, etc.) according to requirements."
// Ours, printed from the slots below, name: "Make each change to a place already in use and the terms it is held on"
// Ours, printed from the slots below, definition: "Make each change to a place already in use and the terms it is held on, so that a place already in use and the terms it is held on is altered on purpose, and what depended on the old way still works. What is altered is stated by the lease record. Why it is made is stated by the people record. Whom and what it touches is stated by the people record and the lease record. What could go wrong is stated by the lease record. How it is undone is stated by the lease record. It is approved only by the decision rights record. That it took hold is shown by the lease record. It starts when the founder signs for the selected place, intake names a space, intake names equipment or a lease notice date falls inside 90 days. It reads the lease and people records. It is held to the decision rights record. The founder performs it. It writes the lease record. It records the sign, renew or give notice decision."
export const e10_1_3_2: Element = {
  id: "10.1.3.2", level: 4, parent: E10_1_3,
  pcf_id: 10964,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Lease, words: "a place already in use and the terms it is held on" }, {
    from_to: proposed({ record: Lease }, TEMPLATE_DRAFT),
    reason: proposed({ record: People }, TEMPLATE_DRAFT),
    touches: proposed([{ record: People }, { record: Lease }], TEMPLATE_DRAFT),
    risk: proposed({ record: Lease }, TEMPLATE_DRAFT),
    back: proposed({ record: Lease }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Lease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lease, type: "stored", place: "inside" },
    { record: SignRenewOrGiveNoticeDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
