import { E13_9_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsPolicyDecision } from "../../../../shared/owed.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 11195, name: "Provide EHS support"
// APQC PCF 8.0, element 11195, definition: "Supporting employees in light of the organization's environmental, health, and safety policies and standards. Provide medical insurance, maternity leave, environmental education, training over safety, etc."
// Ours, printed from the slots below, name: "Answer each request for help with health or safety at work"
// Ours, printed from the slots below, definition: "Answer each request for help with health or safety at work, so that whoever asks for help with health or safety at work gets a fair answer in time. Who asks is stated by nothing, because no record holds a question that staff ask about safety. What is asked is stated by nothing, because no record holds a question that staff ask about safety. What entitles them to it is stated by the obligation record and the EHS policy decision. Who may answer it is stated by nothing, because nobody is named to answer these questions. By when it is answered is stated by nothing, because no time is set for an answer. The answer, and why, is stated by nothing, because no record holds the answers given. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the obligation record. It is held to the EHS policy record. The capabilities agent performs it."
export const e13_9_3_6: Element = {
  id: "13.9.3.6", level: 4, parent: E13_9_3,
  pcf_id: 11195,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Obligation, words: "help with health or safety at work" }, {
    asker: proposed({ none: "no record holds a question that staff ask about safety" }, TEMPLATE_DRAFT),
    asked: proposed({ none: "no record holds a question that staff ask about safety" }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Obligation }, { decision: EhsPolicyDecision }], TEMPLATE_DRAFT),
    answered_by: proposed({ none: "nobody is named to answer these questions" }, TEMPLATE_DRAFT),
    due: proposed({ none: "no time is set for an answer" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record holds the answers given" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design drafts answers to staff and holds them for a person, and the process lists no output that carries an answer"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
