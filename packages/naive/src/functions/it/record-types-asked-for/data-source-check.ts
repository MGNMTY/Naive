import { E8_4_2_3 } from "../handles.ts";
import type { AskedFor } from "./shape.ts";

export const dataSourceCheck: AskedFor = {
  type: "data-source-check",
  fact: "On one day, one outside source of data was looked at and tested before the business relied on it, and this is what was found.",
  class: "transactional",
  why_class: "The look happened once, on one day. It is never edited, and a later look at the same source is a new record.",
  writers: [E8_4_2_3],
  lifecycle: null,
  folder: "it/data-source-checks",
  standard: "ISO/IEC 25012:2008 data quality model (accuracy, credibility, currentness)",
  required: ["source", "checked_on", "gathers"],
  fields: {
    "source": ["text", "The source, by the name it goes by, since a source the business has not joined has no record of its own"],
    "connection": [{ id: "connection" }, "The connection it comes in through, when the business has joined it already"],
    "checked_on": ["day", "The day it was looked at"],
    "gathers": ["text", "How the source gathers its facts, such as from public filings or from what its users type in"],
    "holds": ["text", "What it has, how far back its facts go and how often they are renewed"],
    "compared_with": ["text", "The other source its facts were compared with"],
    "sampled": ["number", "How many of its facts were compared"],
    "wrong": ["number", "How many of those were wrong"],
    "proves_itself": ["text", "What shows that the source is who it claims to be"],
    "unchanged": ["text", "What shows that nothing was altered on the way"],
    "personal_data": ["yes-no", "Whether details about people come in with it. It is empty when nobody could tell"],
  },
  holds: [
    { activity: E8_4_2_3, at: 0, fields: ["gathers", "holds"] },
    { activity: E8_4_2_3, at: 1, fields: ["sampled", "wrong", "compared_with"] },
    { activity: E8_4_2_3, at: 2, fields: ["proves_itself", "unchanged"] },
    { activity: E8_4_2_3, at: 4, fields: ["personal_data"] },
  ],
  computed: {
    "checked_by": "The log of where each record came from names the person or agent that wrote it.",
    "may_use": "The terms on the contract with the source say what the business may do with the data and what it may not.",
    "contract": "The contract names the source as its other side.",
    "cost": "The line for the source in the register of charges holds what it costs and how often.",
    "verdict": "Whether to take data from the source is a person's answer on a decision, and that decision names this check as what it rests on.",
    "limits": "The same answer says within what limits the data may be used.",
  },
  not_instead: {
    "connection": "It is the agreed way of working with a system the business joins: what may be read, how it is signed in to and how it ends. It has no place for a test of the data, and a source that is turned down never becomes one.",
    "raw-source": "It keeps one page or file that was fetched, with its address and the day. It says nothing about whether whoever publishes it can be trusted.",
    "research-synthesis": "It holds what the business concluded from research, in sentences. It cannot count how many facts were compared and how many were wrong, so two looks at one source cannot be set side by side.",
    "control-test": "It counts what was examined and what failed, for one of the business's own controls. An outside source is no control of the business.",
  },
  inputs: {
    missing: "When there is no second source to compare with, both counts stay empty, so that nobody takes an untested source for one with no errors.",
    poor: "When the source does not say how it gathers its facts, the check says that in those words, and its publisher is asked.",
    changed: "When the source changes how it gathers its facts or who runs it, it is looked at again and a new check is written beside the old one.",
    taken_back: "When the source withdraws facts it gave or closes, a new check says so, and the old one still shows what was known on its day.",
  },
};
