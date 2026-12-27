// A proposal, not agreed yet, and read by no generator. types: the record types Capabilities' documents need, each
// written the way record-types.json writes one. shapes: the one lifecycle main does not have. writers: the activities
// that write each type. closes: the contents of document-contents.json each type settles, held by the activity that
// writes it and named by one that only reads it. adds: optional fields for the types this function has today. reuse:
// contents a type on main holds as it stands. asks: a field another function's type would need,
// with the values it lacks when the field is there. worked_out: contents
// code reads from other records, so nothing stores them. elsewhere: contents that wait for a type another draft owns.
// waits: contents nothing can produce yet. ./new-types.ts says why each type is a record. When a person agrees them
// they move to record-types.json and this file goes.

import type { CatalogEntry, Shapes } from "../../records/record-catalog.ts";

export type Place = { readonly activity: string; readonly item: string };
export type Settles = "held" | "partly" | "named";
export type Closes = Place & { readonly field: string; readonly as: Settles };
export type Adds = {
  readonly type: string; readonly path: string; readonly why: string;
  readonly refs?: readonly { readonly field: string; readonly to: string }[];
  readonly schema: Readonly<Record<string, unknown>>; readonly closes: readonly (Place & { readonly as: Settles })[];
};
export type Proposal = {
  readonly shapes: Shapes; readonly types: readonly CatalogEntry[];
  readonly closes: Readonly<Record<string, readonly Closes[]>>;
  readonly writers: Readonly<Record<string, readonly string[]>>;
  readonly adds: readonly Adds[];
  readonly reuse: readonly (Place & { readonly type: string; readonly field: string })[];
  readonly asks: readonly (Place & { readonly type: string; readonly owner: string; readonly field: string; readonly why: string; readonly values?: readonly string[] })[];
  readonly worked_out: readonly (Place & { readonly from: string })[]; readonly waits: readonly (Place & { readonly why: string })[];
  readonly elsewhere: readonly (Place & { readonly type: string; readonly owner: string; readonly lacks?: string })[];
};

export const proposal: Proposal = {
 "shapes": {
  "improvement": {
   "start": "proposed",
   "absorbing": ["kept", "reverted"],
   "rows": [
    {"event": "apply", "from": "proposed", "to": "applied", "who": "person"},
    {"event": "measure", "from": "applied", "to": "measured", "who": "code-or-person"},
    {"event": "measure", "from": "measured", "to": "measured", "who": "code-or-person"},
    {"event": "keep", "from": "measured", "to": "kept", "who": "person"},
    {"event": "revert", "from": "applied", "to": "reverted", "who": "code-or-person"},
    {"event": "revert", "from": "measured", "to": "reverted", "who": "code-or-person"}
   ],
   "stages": {"proposed": "proposed", "applied": "open", "measured": "open", "kept": "done", "reverted": "gone"},
   "why": {
    "apply": "Only a person puts {id} into the way the work is done.",
    "measure": "Naive's code or a person marks {id} measured, once the days to compare have passed. An agent's try waits for a person.",
    "keep": "Only a person decides that {id} is kept.",
    "revert": "Naive's code or a person marks {id} put back, because it made a figure worse or twice moved nothing. An agent's try waits for a person."
   }
  }
 },
 "types": [
  {
   "id": "analysis-result",
   "title": "Analysis result",
   "description": "What one analysis found on one day: the question, the data and the plan it followed, the method and whether it suited the data, the figures with their range, and the unusual values. It is never edited, and a second run is a second result. A figure that a metric defines stays on its metric reading, and is named here.",
   "folder": "capabilities/analysis-results",
   "data": "transactional",
   "lifecycle": null,
   "standard": "EPA QA/G-9R data quality assessment (2006): the method chosen, its assumptions checked and the conclusion drawn",
   "required": ["question", "done_on", "method"],
   "properties": {
    "question": {"type": "string", "minLength": 1, "description": "The one question it answers"},
    "done_on": {"type": "string", "format": "date", "description": "The day it was run"},
    "data": {"type": "array", "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "A data set id"}, "description": "The data sets it was run on"},
    "plan": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The pre-registration it followed, when one was fixed beforehand"},
    "method": {"type": "string", "minLength": 1, "description": "How the answer was worked out, in words a reader can follow"},
    "why_method": {"type": "string", "minLength": 1, "description": "Why that method suits this data"},
    "assumptions": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["assumes"],
      "additionalProperties": false,
      "properties": {
       "assumes": {"type": "string", "minLength": 1, "description": "What must be so"},
       "checked": {"type": "string", "minLength": 1, "description": "How that was checked"},
       "holds": {"type": "boolean", "description": "Whether it turned out to be so"}
      }
     },
     "description": "What the method takes for granted"
    },
    "figures": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["what"],
      "additionalProperties": false,
      "properties": {
       "what": {"type": "string", "minLength": 1, "description": "What the figure is, such as the average or the difference between two groups"},
       "group": {"type": "string", "minLength": 1, "description": "The part of the data it is for, when it is not the whole"},
       "reading": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The metric reading that holds the value, when a metric defines the figure"},
       "value": {"type": "number", "description": "The figure, left out when a metric reading holds it"},
       "unit": {"type": "string", "minLength": 1, "description": "The unit it is in, left out when a metric reading holds it"},
       "low": {"type": "number", "description": "The low end of the range it may lie in"},
       "high": {"type": "number", "description": "The high end of the range it may lie in"},
       "level": {"type": "number", "minimum": 0, "maximum": 1, "description": "How sure the range is, as a share such as 0.95"},
       "error_rate": {"type": "number", "minimum": 0, "maximum": 1, "description": "The chance of seeing such a figure when there is nothing to find, as a share"}
      }
     },
     "description": "The figures found, from which every table and graph is drawn"
    },
    "unusual": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["what", "done"],
      "additionalProperties": false,
      "properties": {
       "what": {"type": "string", "minLength": 1, "description": "What stood out"},
       "done": {"type": "string", "minLength": 1, "description": "What was done with it"},
       "without": {"type": "string", "minLength": 1, "description": "How the answer changes when it is left out"}
      }
     },
     "description": "Each value or group of values that stood out"
    }
   },
   "refs": [{"field": "data[]", "to": "data-set"}, {"field": "plan", "to": "pre-registration"}, {"field": "figures[].reading", "to": "metric-reading"}],
   "need_now": {"discovery": 0, "validation": 0.2, "beachhead": 0.3, "scale": 0.5, "platform": 0.6},
   "why": "A figure with no method, range or check behind it cannot be told from a lucky one"
  },
  {
   "id": "content-group",
   "title": "Content group",
   "description": "One group the business sorts its content into: its one agreed name, what belongs in it, the other words people use for it, and where it sits among the other groups. The group with no wider group stands for the whole set, and says what the set is for.",
   "folder": "capabilities/content-groups",
   "data": "master",
   "lifecycle": "register",
   "standard": "W3C SKOS (preferred and alternative label, definition, scope note, broader, related); ISO 25964-1:2011 thesauri for information retrieval",
   "required": ["name", "meaning"],
   "properties": {
    "name": {"type": "string", "minLength": 1, "description": "The one agreed name"},
    "meaning": {"type": "string", "minLength": 1, "description": "What the group is, or what the whole set is for when no group is wider"},
    "covers": {"type": "string", "minLength": 1, "description": "What belongs in it, and what looks as if it does and goes elsewhere"},
    "also_called": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "The other words people use for it"},
    "broader": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The wider group it is part of"},
    "related": {
     "type": "array",
     "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "A content group id"},
     "description": "The groups it goes with, where neither is part of the other"
    },
    "owner": {"type": "string", "minLength": 1, "description": "The person or role who may change it and answers for the content in it"}
   },
   "refs": [{"field": "broader", "to": "content-group"}, {"field": "related[]", "to": "content-group"}],
   "need_now": {"discovery": 0, "validation": 0.1, "beachhead": 0.2, "scale": 0.5, "platform": 0.6},
   "why": "Content is found again only when everyone sorts it into the same groups"
  },
  {
   "id": "content-review",
   "title": "Content review",
   "description": "One dated reading of one article by one reader or program: what was checked and against what, what should be put right, and the advice to use it, change it, merge it or retire it. It is never edited, and a second look is a second review. A person who says no to an article leaves one, with the reason in their own words.",
   "folder": "capabilities/content-reviews",
   "data": "transactional",
   "lifecycle": null,
   "standard": "ISO/IEC/IEEE 26513:2017 testing and reviewing of information for users",
   "required": ["article", "reviewed_on", "reviewer", "advice"],
   "properties": {
    "article": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The knowledge article that was read"},
    "reviewed_on": {"type": "string", "format": "date", "description": "The day it was read"},
    "reviewer": {"type": "string", "minLength": 1, "description": "The person, role or program that read it"},
    "read_as": {
     "enum": ["editor", "expert", "reader", "program"],
     "description": "What the reader stood for: an editor, somebody who knows the subject, one of the people it is written for, or a program"
    },
    "checks": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["what", "result"],
      "additionalProperties": false,
      "properties": {
       "what": {
        "enum": ["true", "current", "complete", "duplicate", "useful", "plain", "findable", "faithful", "brand", "accessible", "links", "rights"],
        "description": "What was checked, where findable covers its order, title and headings and faithful compares it with its original"
       },
       "against": {"type": "string", "minLength": 1, "description": "The rule or source it was held to, as type/id where it is a record"},
       "result": {"enum": ["pass", "fail", "not-checked"], "description": "How it came out"},
       "found": {"type": "string", "minLength": 1, "description": "What was seen"}
      }
     },
     "description": "Each thing checked and how it came out"
    },
    "fixes": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["what", "must"],
      "additionalProperties": false,
      "properties": {
       "what": {"type": "string", "minLength": 1, "description": "The change"},
       "must": {"type": "boolean", "description": "True when it has to be made, false when it is only suggested"}
      }
     },
     "description": "What should be put right"
    },
    "advice": {"enum": ["use", "change", "merge", "retire"], "description": "What the reader advises, which a person then decides on"},
    "reason": {"type": "string", "minLength": 1, "description": "Why, in the reader's own words"}
   },
   "refs": [{"field": "article", "to": "knowledge-article"}],
   "need_now": {"discovery": 0, "validation": 0.1, "beachhead": 0.3, "scale": 0.6, "platform": 0.7},
   "why": "A person can only stand behind content when what was checked, and against what, is on record"
  },
  {
   "id": "data-set",
   "title": "Data set",
   "description": "One set of data gathered or prepared to answer a question: what it covers, how it was gathered, the sets it was made from, each step taken on it, how large it is and where the file is. It never holds the data itself, nor anything about one person.",
   "folder": "capabilities/data-sets",
   "data": "master",
   "lifecycle": "register",
   "standard": "W3C DCAT 3 (dataset); W3C PROV-O (derivation)",
   "required": ["title", "covers"],
   "properties": {
    "title": {"type": "string", "minLength": 1, "description": "What the set is called"},
    "covers": {"type": "string", "minLength": 1, "description": "Which people, cases or things it describes"},
    "period": {
     "type": "object",
     "required": [],
     "additionalProperties": false,
     "properties": {
      "from": {"type": "string", "format": "date", "description": "The first day it describes"},
      "to": {"type": "string", "format": "date", "description": "The last day it describes"}
     },
     "description": "The time it describes"
    },
    "about_people": {
     "type": "object",
     "required": ["identified"],
     "additionalProperties": false,
     "description": "Whether it can be traced to single people. Left out while nobody can tell, and it is then handled as if it can",
     "properties": {
      "identified": {"type": "boolean", "description": "Whether somebody could work out who a row is about"},
      "allowed_by": {"type": "string", "minLength": 1, "description": "What those people agreed to, or the law that allows this use, naming nobody"}
     }
    },
    "wanted": {"type": "integer", "minimum": 0, "description": "How many rows were wanted"},
    "rows": {"type": "integer", "minimum": 0, "description": "How many rows it holds"},
    "columns": {"type": "integer", "minimum": 0, "description": "How many variables each row has"},
    "gathered": {
     "type": "object",
     "required": ["how"],
     "additionalProperties": false,
     "properties": {
      "from": {
       "type": "array",
       "items": {"type": "string", "pattern": "^[a-z0-9-]+/[a-z0-9-]+$", "description": "One of them, as type/id"},
       "description": "The records it was read from, such as connection/<id> or survey/<id>"
      },
      "how": {"type": "string", "minLength": 1, "description": "How it was gathered"},
      "by": {"type": "string", "minLength": 1, "description": "The person or role who gathered it"},
      "on": {"type": "string", "format": "date", "description": "The day it was gathered"}
     },
     "description": "How it was gathered, when it was not made from other sets"
    },
    "made_from": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["set"],
      "additionalProperties": false,
      "properties": {
       "set": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The other set"},
       "version": {"type": "string", "minLength": 1, "description": "The version of that record that was read"}
      }
     },
     "description": "The sets it was made from"
    },
    "steps": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["did"],
      "additionalProperties": false,
      "properties": {
       "did": {"type": "string", "minLength": 1, "description": "What was done"},
       "why": {"type": "string", "minLength": 1, "description": "Why it was done"},
       "rows_dropped": {"type": "integer", "minimum": 0, "description": "How many rows it took out"}
      }
     },
     "description": "Each step taken to join, clean or reshape it, in order"
    },
    "odd_values": {
     "type": "array",
     "items": {
      "type": "object",
      "required": ["kind", "treated"],
      "additionalProperties": false,
      "properties": {
       "kind": {"enum": ["missing", "doubtful", "unusual"], "description": "Which sort of value"},
       "marked": {"type": "string", "minLength": 1, "description": "How one is marked in the set"},
       "treated": {"type": "string", "minLength": 1, "description": "What was done with it"}
      }
     },
     "description": "How values that are not as they should be are handled"
    },
    "file": {
     "type": "object",
     "required": ["at"],
     "additionalProperties": false,
     "properties": {
      "at": {"type": "string", "minLength": 1, "description": "Where the file is"},
      "sha256": {"type": "string", "pattern": "^[0-9a-f]{64}$", "description": "The hash that fixes exactly which file it is"},
      "code": {"type": "string", "minLength": 1, "description": "Where the code is that made it"}
     },
     "description": "The finished file"
    }
   },
   "refs": [{"field": "made_from[].set", "to": "data-set"}],
   "need_now": {"discovery": 0, "validation": 0.2, "beachhead": 0.3, "scale": 0.5, "platform": 0.6},
   "why": "Nobody can trust or repeat an answer without knowing which data it came from and what was done to it"
  },
  {
   "id": "ehs-event",
   "title": "Safety or environmental event",
   "description": "One injury, illness, spill, near miss or unsafe condition at work: what happened, when and where, how many people were harmed and how badly, and whether the law wants it written in a log or told to an authority. People are given by id, and nothing medical is kept.",
   "folder": "capabilities/ehs-events",
   "data": "transactional",
   "lifecycle": "case",
   "standard": "ISO 45001:2018 10.2 incident, nonconformity and corrective action; 29 CFR Part 1904 recording and reporting occupational injuries and illnesses",
   "required": ["kind", "happened_on", "place", "what_happened"],
   "properties": {
    "kind": {"enum": ["injury", "illness", "spill-or-release", "near-miss", "unsafe-condition", "property-damage"], "description": "What kind of event it is"},
    "happened_on": {"type": "string", "format": "date", "description": "The day it happened, or was first noticed"},
    "time": {"type": "string", "pattern": "^([01][0-9]|2[0-3]):[0-5][0-9]$", "description": "The time of day as HH:MM, when it is known"},
    "place": {"type": "string", "minLength": 1, "description": "Where it happened, by the short name the business uses for it"},
    "what_happened": {"type": "string", "minLength": 1, "description": "What happened, told as events and conditions, naming nobody and giving no medical detail"},
    "people": {
     "type": "array",
     "description": "Who was hurt, took part or saw it",
     "items": {
      "type": "object",
      "required": ["person", "part"],
      "additionalProperties": false,
      "properties": {
       "person": {
        "type": "string",
        "minLength": 1,
        "description": "Their id in people/people.json, outside when they do not work here, or withheld when the law keeps their name private"
       },
       "part": {"enum": ["hurt", "involved", "witness"], "description": "What they were to it"},
       "doing": {"type": "string", "minLength": 1, "description": "The work they were doing at the time"}
      }
     }
    },
    "harm": {
     "type": "array",
     "description": "How many people were harmed, by how badly, naming nobody. Left out when nobody was",
     "items": {
      "type": "object",
      "required": ["level", "people"],
      "additionalProperties": false,
      "properties": {
       "level": {"enum": ["first-aid", "medical-treatment", "days-away", "permanent-harm", "death"], "description": "The worst that came of it for these people"},
       "people": {"type": "integer", "minimum": 1, "description": "How many people it came to this for"}
      }
     }
    },
    "release_reached": {"enum": ["contained", "on-site", "off-site"], "description": "How far anything spilled or released got"},
    "substance": {"type": "string", "minLength": 1, "pattern": "^[a-z0-9-]+$", "description": "The hazardous substance involved, by id"},
    "recordable": {"type": "boolean", "description": "Whether the law asks for it to be written in the injury log"},
    "report": {
     "type": "object",
     "description": "Whether an authority must be told of it, and when it was",
     "required": ["required"],
     "additionalProperties": false,
     "properties": {
      "required": {"type": "boolean", "description": "Whether the law asks for an authority to be told"},
      "obligation": {"type": "string", "minLength": 1, "pattern": "^[a-z0-9-]+$", "description": "The obligation that says so, by id. It names the authority"},
      "due_at": {"type": "string", "format": "date-time", "description": "When it must be told by, to the hour, because some limits are hours"},
      "reported_at": {"type": "string", "format": "date-time", "description": "When it was told"}
     }
    },
    "postmortem": {"type": "string", "minLength": 1, "pattern": "^[a-z0-9-]+$", "description": "The account of why it happened, by postmortem id"}
   },
   "refs": [
    {"field": "people[].person", "to": "people"},
    {"field": "substance", "to": "hazardous-substance"},
    {"field": "report.obligation", "to": "obligation"},
    {"field": "postmortem", "to": "postmortem"}
   ],
   "source_role": "of-record",
   "need_now": {"discovery": 0, "validation": 0.1, "beachhead": 0.4, "scale": 0.7, "platform": 0.7},
   "why": "The law can give hours, not weeks, to report a serious injury, and a near miss nobody wrote down can be the next injury"
  },
  {
   "id": "emergency-plan",
   "title": "Emergency plan",
   "description": "What people do at one place when a fire, a spill, a storm or an injury puts them in danger: who takes charge, the steps from the alarm to going back in, the way out, the meeting place and the help to call. There is one for each place.",
   "folder": "capabilities/emergency-plans",
   "data": "master",
   "lifecycle": "document",
   "standard": "29 CFR 1910.38 emergency action plans; ISO 45001:2018 8.2 emergency preparedness and response",
   "required": ["place", "emergencies", "in_charge", "steps"],
   "properties": {
    "place": {"type": "string", "minLength": 1, "description": "The one place it holds for, by the short name the business uses for it"},
    "emergencies": {
     "type": "array",
     "description": "The emergencies it covers",
     "items": {
      "type": "object",
      "required": ["id", "what"],
      "additionalProperties": false,
      "properties": {
       "id": {"type": "string", "minLength": 1, "pattern": "^[a-z0-9-]+$", "description": "A short name for it, unique in this plan"},
       "what": {"type": "string", "minLength": 1, "description": "What could happen, such as a fire"},
       "risk": {"type": "string", "minLength": 1, "pattern": "^[a-z0-9-]+$", "description": "The risk it was judged under, by id. How likely and how bad stand there"}
      }
     },
     "minItems": 1
    },
    "in_charge": {"type": "string", "minLength": 1, "description": "The person, by id, or the role that takes charge"},
    "stands_in": {"type": "string", "minLength": 1, "description": "The person, by id, or the role that takes charge when the first is away"},
    "areas": {
     "type": "array",
     "description": "Who takes charge of each part of the place, when it has parts",
     "items": {
      "type": "object",
      "required": ["area", "in_charge"],
      "additionalProperties": false,
      "properties": {
       "area": {"type": "string", "minLength": 1, "description": "The part of the place, such as a floor or a room"},
       "in_charge": {"type": "string", "minLength": 1, "description": "The person, by id, or the role that takes charge there"},
       "stands_in": {"type": "string", "minLength": 1, "description": "Who takes charge there when the first is away"}
      }
     }
    },
    "steps": {
     "type": "array",
     "description": "What is done, in order",
     "items": {
      "type": "object",
      "required": ["id", "part", "do"],
      "additionalProperties": false,
      "properties": {
       "id": {"type": "string", "minLength": 1, "pattern": "^[a-z0-9-]+$", "description": "A short name for the step, unique in this plan. A drill names it"},
       "part": {
        "enum": ["report", "raise-alarm", "leave", "shelter", "shut-down", "count-people", "go-back-in", "other"],
        "description": "Which part of the response it belongs to"
       },
       "do": {"type": "string", "minLength": 1, "description": "What is done, and how people who cannot see, hear or move easily are reached"},
       "who": {"type": "string", "minLength": 1, "description": "The person, by id, or the role that does it. Left out when everybody does"},
       "emergency": {
        "type": "string",
        "minLength": 1,
        "pattern": "^[a-z0-9-]+$",
        "description": "The emergency the step is for, by its short name here. Left out when it is for all of them"
       }
      }
     },
     "minItems": 1
    },
    "ways_out": {"type": "array", "description": "Each way out", "items": {"type": "string", "minLength": 1, "description": "One way out, from the room to the open air"}},
    "meeting_place": {"type": "string", "minLength": 1, "description": "Where everybody meets once they are out"},
    "outside_help": {
     "type": "array",
     "description": "Who outside is called",
     "items": {
      "type": "object",
      "required": ["who", "number"],
      "additionalProperties": false,
      "properties": {
       "who": {"type": "string", "minLength": 1, "description": "Who is called, such as fire, police, ambulance or the gas company"},
       "number": {"type": "string", "minLength": 1, "description": "The number to call"}
      }
     }
    },
    "equipment": {
     "type": "array",
     "description": "What must be at hand",
     "items": {
      "type": "object",
      "required": ["what", "where"],
      "additionalProperties": false,
      "properties": {
       "what": {"type": "string", "minLength": 1, "description": "The equipment, such as an extinguisher or a first aid kit"},
       "where": {"type": "string", "minLength": 1, "description": "Where it is kept"},
       "asset": {"type": "string", "minLength": 1, "description": "The item on the asset register, by id, when it is there. Its inspections say when it was last checked"}
      }
     }
    },
    "owner": {"type": "string", "minLength": 1, "description": "The person, by id, or the role that keeps the plan true"},
    "review_due": {"type": "string", "format": "date", "description": "The day it is next read against the place as it then is"},
    "supersedes": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The plan this one replaces, by id. The old one stays in force until a person approves this one"}
   },
   "refs": [{"field": "emergencies[].risk", "to": "risk"}, {"field": "equipment[].asset", "to": "fixed-asset"}, {"field": "supersedes", "to": "emergency-plan"}],
   "source_role": "of-record",
   "need_now": {"discovery": 0, "validation": 0.1, "beachhead": 0.4, "scale": 0.6, "platform": 0.7},
   "why": "In an emergency nobody has time to work out who is in charge, which way is out or whether everyone got there"
  },
  {
   "id": "environmental-aspect",
   "title": "Environmental aspect",
   "description": "One activity, product, place or supplier of the business that touches the environment: what it does to air, water, land and the rest, how it scores against each criterion, whether that makes it significant, and who answers for it.",
   "folder": "capabilities/environmental-aspects",
   "data": "master",
   "lifecycle": "register",
   "standard": "ISO 14001 6.1.2 environmental aspects",
   "required": ["name", "effects"],
   "properties": {
    "name": {"type": "string", "minLength": 1, "description": "The activity, product, place or supplier, and what about it touches the environment, such as heating the workshop"},
    "source": {"type": "string", "minLength": 1, "description": "The record it comes from, as a route to a process, a product, a lease, an asset or a supplier"},
    "effects": {
     "type": "array",
     "description": "What it does to the environment",
     "items": {
      "type": "object",
      "required": ["on", "what"],
      "additionalProperties": false,
      "properties": {
       "on": {"enum": ["air", "water", "land", "waste", "resources", "noise", "wildlife", "climate"], "description": "What it touches"},
       "what": {"type": "string", "minLength": 1, "description": "What it does there, good or bad. How much it amounts to is a metric reading"}
      }
     },
     "minItems": 1
    },
    "scores": {
     "type": "array",
     "description": "How it was judged, one line for each criterion",
     "items": {
      "type": "object",
      "required": ["criterion", "score"],
      "additionalProperties": false,
      "properties": {
       "criterion": {"type": "string", "minLength": 1, "description": "What it is judged by, such as how often it happens or how much harm it does"},
       "score": {"type": "integer", "minimum": 1, "maximum": 5, "description": "From 1, the least, to 5, the most"}
      }
     }
    },
    "significant": {"type": "boolean", "description": "Whether the business treats it as one that matters enough to act on"},
    "owner": {"type": "string", "minLength": 1, "description": "The person, by id, or the role that answers for the entry"},
    "review_due": {"type": "string", "format": "date", "description": "The day the entry is next read again"}
   },
   "refs": [],
   "source_role": "of-record",
   "need_now": {"discovery": 0, "validation": 0, "beachhead": 0.2, "scale": 0.4, "platform": 0.6},
   "why": "A business can lower its harm to the environment only once it knows which few of the things it does cause most of it"
  },
  {
   "id": "organizational-change",
   "title": "Organizational change",
   "description": "One change to how people work: how the work goes today and how it will go, what the change alters and leaves alone, which roles move, who speaks for it, and what helps it or holds it back. The project it points at holds its purpose, people in charge, dates and money, each group's stakeholder entry holds what the change does to that group, and the project's steps hold the work. It is completed when people work the new way, which can be long after the project ends.",
   "folder": "capabilities/changes",
   "data": "master",
   "lifecycle": "program",
   "standard": "ACMP Standard for Change Management (vision of the future state, impact, sponsorship, sustaining the change); Lewin's force field analysis for forces",
   "required": ["project"],
   "properties": {
    "project": {"type": "string", "minLength": 1, "description": "The project that carries it, which holds its purpose, sponsor, manager, dates and money"},
    "current_state": {"type": "string", "minLength": 1, "description": "How the work goes today, in the words of those who do it"},
    "future_state": {"type": "string", "minLength": 1, "description": "What is true once people work the new way, in a few sentences they can repeat"},
    "if_not": {"type": "string", "minLength": 1, "description": "What happens to the business if nothing is done"},
    "covers": {
     "type": "array",
     "description": "Each thing the change alters: a process, unit, place, policy, system or piece of equipment",
     "items": {
      "type": "object",
      "required": ["what"],
      "additionalProperties": false,
      "properties": {
       "what": {"type": "string", "minLength": 1, "description": "The record route of the thing, or its name when it has no record"},
       "how": {"type": "string", "minLength": 1, "description": "What becomes different about it"}
      }
     }
    },
    "leaves_out": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "What stays as it is, though somebody might expect it to change"},
    "roles": {
     "type": "array",
     "description": "Each role the change alters or ends, never naming the person who holds it",
     "items": {
      "type": "object",
      "required": ["role"],
      "additionalProperties": false,
      "properties": {
       "role": {"type": "string", "minLength": 1, "description": "The role as it is today, by id"},
       "becomes": {"type": "string", "minLength": 1, "description": "The role its holders move to, by id. Left out when the role ends or it is not settled yet"}
      }
     }
    },
    "approach": {"type": "string", "minLength": 1, "description": "How people are helped through it: the method followed and the principles held to"},
    "design_team": {
     "type": "object",
     "additionalProperties": false,
     "description": "What the team that designs the change may settle",
     "properties": {
      "decides": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "Each kind of choice it may make itself"},
      "asks_sponsor": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "Each kind of choice it must take to the sponsor"}
     }
    },
    "champion_role": {
     "type": "object",
     "additionalProperties": false,
     "description": "The part champions play in this change, the same for all of them",
     "properties": {
      "aim": {"type": "string", "minLength": 1, "description": "What the champions together are there to achieve"},
      "chosen_for": {"type": "string", "minLength": 1, "description": "What makes a good champion here, and how they are chosen"},
      "does": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "Each thing a champion is asked to do"},
      "may_not_decide": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "Each thing a champion does not decide"}
     }
    },
    "champions": {
     "type": "array",
     "description": "The people who speak for the change among their own colleagues",
     "items": {
      "type": "object",
      "required": ["person"],
      "additionalProperties": false,
      "properties": {
       "person": {"type": "string", "minLength": 1, "description": "Their id in people/people.json"},
       "covers": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "The stakeholder entries of the groups they speak for, by id"},
       "leads": {"type": "string", "minLength": 1, "description": "Who leads the new way in that area, by people id, when it is not the champion"},
       "hours_a_month": {"type": "number", "minimum": 0, "description": "The working hours a month set aside for it"},
       "agreed_on": {"type": "string", "format": "date", "description": "The day they and their manager both agreed"},
       "stand_in": {"type": "string", "minLength": 1, "description": "Who takes over if they leave, by people id"}
      }
     }
    },
    "forces": {
     "type": "array",
     "description": "Each thing that is true now and helps the change or holds it back. What may yet happen is a risk",
     "items": {
      "type": "object",
      "required": ["what", "side"],
      "additionalProperties": false,
      "properties": {
       "what": {"type": "string", "minLength": 1, "description": "The thing in plain words, naming no person"},
       "side": {"enum": ["helps", "holds-back"], "description": "Whether it helps the change or holds it back"},
       "comes_from": {"enum": ["people", "money", "time", "tools", "rules"], "description": "Where it comes from"},
       "strength": {"enum": ["weak", "medium", "strong"], "description": "How strong it is today"},
       "strength_needed": {"enum": ["weak", "medium", "strong"], "description": "How strong it has to be for the change to hold"},
       "ease": {"enum": ["easy", "medium", "hard"], "description": "How easily it can be moved"},
       "rank": {"type": "integer", "minimum": 1, "description": "Its place in the order they are worked on, 1 first"},
       "steps": {"type": "array", "items": {"type": "string", "minLength": 1}, "description": "The project steps that strengthen it or lower it, by id"}
      }
     }
    },
    "next_review": {"type": "string", "format": "date", "description": "The day the forces and the state of the change are next looked at"}
   },
   "refs": [
    {"field": "project", "to": "project"},
    {"field": "roles[].role", "to": "role"},
    {"field": "roles[].becomes", "to": "role"},
    {"field": "champions[].person", "to": "people"},
    {"field": "champions[].covers[]", "to": "project-stakeholder-register"},
    {"field": "champions[].leads", "to": "people"},
    {"field": "champions[].stand_in", "to": "people"},
    {"field": "forces[].steps[]", "to": "project-step"}
   ],
   "need_now": {"discovery": 0.0, "validation": 0.1, "beachhead": 0.3, "scale": 0.5, "platform": 0.6},
   "why": "A project can end on time while people go on working the old way, so the change itself is on record until the new way holds"
  },
  {
   "id": "performance-assessment",
   "title": "Performance assessment",
   "description": "One person's dated judgement of how well one thing did: a process, a project, a program, an area of work, a measure or a fix. It says what it was held against, what explains the result, what follows from it and what to keep, change or stop. It points at the readings it rests on and holds no figure of its own. A later judgement is a new record.",
   "folder": "capabilities/performance-assessments",
   "data": "transactional",
   "lifecycle": null,
   "standard": "ISO 9004:2018 clause 10 (analysis and evaluation of an organization's performance)",
   "required": ["subject", "assessed_on", "assessed_by", "judgement"],
   "properties": {
    "subject": {"type": "string", "minLength": 1, "description": "What was judged, in plain words"},
    "record": {"type": "string", "pattern": "^[a-z0-9-]+/[a-z0-9-]+$", "description": "The record it is about, as type/id, when there is one"},
    "period_start": {"type": "string", "format": "date", "description": "The first day of the period judged"},
    "period_end": {"type": "string", "format": "date", "description": "The last day of the period judged"},
    "assessed_on": {"type": "string", "format": "date", "description": "The day the judgement was made"},
    "assessed_by": {"type": "string", "minLength": 1, "description": "The person or role who made it"},
    "against": {"type": "string", "minLength": 1, "description": "What it was held against: a target, an earlier period, a standard or a comparison"},
    "judgement": {"enum": ["met", "partly-met", "not-met", "unclear"], "description": "How well it did, or unclear when the facts do not settle it"},
    "summary": {"type": "string", "minLength": 1, "description": "How it stands in a few lines: what is strong and where it falls short"},
    "readings": {
     "type": "array",
     "description": "The metric readings it rests on",
     "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "A metric reading, by its id"}
    },
    "facts": {
     "type": "array",
     "description": "The other records it rests on",
     "items": {"type": "string", "pattern": "^[a-z0-9-]+/[a-z0-9-]+$", "description": "A record, as type/id"}
    },
    "answers": {
     "type": "array",
     "description": "Each question that was asked to reach it",
     "items": {
      "type": "object",
      "required": ["question", "answer"],
      "additionalProperties": false,
      "properties": {
       "question": {"type": "string", "minLength": 1, "description": "The question"},
       "answer": {"type": "string", "minLength": 1, "description": "The answer"},
       "shown_by": {"type": "string", "minLength": 1, "description": "What shows that the answer is right"}
      }
     }
    },
    "causes": {
     "type": "array",
     "description": "What explains the result, events outside the business included",
     "items": {
      "type": "object",
      "required": ["cause", "shown_by"],
      "additionalProperties": false,
      "properties": {
       "explains": {"type": "string", "minLength": 1, "description": "Which problem or miss it explains, when there is more than one"},
       "cause": {"type": "string", "minLength": 1, "description": "The cause, as a condition and never a person"},
       "shown_by": {"type": "string", "minLength": 1, "description": "What shows it, or how it was found"}
      }
     }
    },
    "leads_to": {"type": "string", "minLength": 1, "description": "What follows for the goal or the larger work if nothing changes"},
    "advice": {
     "type": "array",
     "description": "What to keep, change or stop, for a person to decide on",
     "items": {
      "type": "object",
      "required": ["do", "what"],
      "additionalProperties": false,
      "properties": {
       "do": {"enum": ["keep", "change", "stop"], "description": "What is advised"},
       "what": {"type": "string", "minLength": 1, "description": "What it is about, and what should be different"},
       "why": {"type": "string", "minLength": 1, "description": "The reason for it"},
       "matters": {"enum": ["low", "medium", "high"], "description": "How much it matters"}
      }
     }
    }
   },
   "refs": [{"field": "readings[]", "to": "metric-reading"}],
   "source_role": "of-record",
   "need_now": {"discovery": 0, "validation": 0.1, "beachhead": 0.3, "scale": 0.6, "platform": 0.7},
   "why": "A figure says that something fell, and only a judgement with its cause on record says what to do about it"
  },
  {
   "id": "process-improvement",
   "title": "Process improvement",
   "description": "One improvement of one process, from the first sight of the chance to the proof: what is not good enough, what is done differently, each small trial of it, the metric that shows whether it worked, and why it was kept or put back. A project carries the work when it is too big for daily work.",
   "folder": "capabilities/process-improvements",
   "data": "transactional",
   "lifecycle": "improvement",
   "standard": "ISO 9001:2015 clauses 10.1 and 10.3 (improvement); the plan, do, study, act cycle",
   "required": ["title", "process", "problem"],
   "properties": {
    "title": {"type": "string", "minLength": 1, "description": "The improvement in a few words"},
    "process": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The process it improves"},
    "problem": {"type": "string", "minLength": 1, "description": "What is not good enough today and what it costs, in figures where there are any"},
    "found_on": {"type": "string", "format": "date", "description": "The day the chance was seen"},
    "seen_by": {"type": "string", "minLength": 1, "description": "The person or role who saw it"},
    "seen_in": {
     "type": "array",
     "description": "The records that showed it, such as a metric reading, a benchmark or a finding",
     "items": {"type": "string", "pattern": "^[a-z0-9-]+/[a-z0-9-]+$", "description": "A record, as type/id"}
    },
    "cause": {"type": "string", "minLength": 1, "description": "Why the work goes as it does, as a condition and never a person"},
    "change": {"type": "string", "minLength": 1, "description": "What is done differently"},
    "brings": {"type": "string", "minLength": 1, "description": "What it is expected to bring, said as a guess"},
    "takes": {"type": "string", "minLength": 1, "description": "The time, money and people it would take"},
    "rank": {"type": "integer", "minimum": 1, "description": "Its place among the improvements that wait, 1 first, as a person set it"},
    "owner": {"type": "string", "minLength": 1, "description": "The one person or role who answers for it"},
    "due": {"type": "string", "format": "date", "description": "The day the change should be in the work"},
    "decision": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The decision that chose it, put it off or dropped it"},
    "project": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The project that carries the work, when one does"},
    "trials": {
     "type": "array",
     "description": "Each time it was tried small first, in order",
     "items": {
      "type": "object",
      "required": ["question"],
      "additionalProperties": false,
      "properties": {
       "question": {"type": "string", "minLength": 1, "description": "The question this trial answers"},
       "expects": {"type": "string", "minLength": 1, "description": "What is expected to happen"},
       "steps": {"type": "array", "description": "What is done in the trial, in order", "items": {"type": "string", "minLength": 1, "description": "One thing that is done"}},
       "by": {"type": "string", "minLength": 1, "description": "The person or role who tries it"},
       "where": {"type": "string", "minLength": 1, "description": "On which part of the work, and with whom"},
       "from": {"type": "string", "format": "date", "description": "The first day of the trial"},
       "until": {"type": "string", "format": "date", "description": "The last day of the trial"},
       "found": {"type": "string", "minLength": 1, "description": "What happened, beside what was expected"},
       "next": {"enum": ["keep", "alter", "drop"], "description": "What a person chose to do after it"}
      }
     }
    },
    "changed_on": {"type": "string", "format": "date", "description": "The day the change took effect in the work"},
    "metric": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The metric that shows whether it worked"},
    "judge_on": {"type": "string", "format": "date", "description": "The day the result is judged"},
    "verdict": {"type": "string", "minLength": 1, "description": "What it achieved, and why it is kept or put back"}
   },
   "refs": [{"field": "process", "to": "process"}, {"field": "decision", "to": "decision-record"}, {"field": "project", "to": "project"}, {"field": "metric", "to": "metric"}],
   "source_role": "of-record",
   "need_now": {"discovery": 0, "validation": 0.2, "beachhead": 0.5, "scale": 0.8, "platform": 0.9},
   "why": "A change that nobody checks may have made the work worse, so each one names what it was meant to better and what showed that it did"
  },
  {
   "id": "project-step",
   "title": "Project step",
   "description": "One piece of work of one project: what is done, who does it, when it is due, which steps come first and what it needs. The project holds the purpose, the money and the few dates that say where it stands. The plan of a project is drawn from its steps.",
   "folder": "capabilities/project-steps",
   "data": "transactional",
   "lifecycle": "program",
   "standard": "ISO 21502:2020 project management guidance; ISO 21511:2018 work breakdown structures (work package)",
   "required": ["project", "what"],
   "properties": {
    "project": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The project it is part of"},
    "what": {"type": "string", "minLength": 1, "description": "What is done, as something a person can start"},
    "by": {"type": "string", "minLength": 1, "description": "The person or role who does it"},
    "skill": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The skill it takes"},
    "starts": {"type": "string", "format": "date", "description": "The day it is planned to start"},
    "due": {"type": "string", "format": "date", "description": "The day it is due"},
    "after": {"type": "array", "description": "The steps that must be done first", "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "A step, by its id"}},
    "milestone": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The milestone of the project it leads to, by the id it has there"},
    "group": {"type": "string", "minLength": 1, "description": "The group of people it is for, when it is for one"},
    "output": {"type": "string", "minLength": 1, "description": "What it leaves behind once it is done"},
    "done_on": {"type": "string", "format": "date", "description": "The day the work was really done"},
    "needs": {
     "type": "array",
     "description": "What it takes beside the people who do it",
     "items": {
      "type": "object",
      "required": ["kind", "what"],
      "additionalProperties": false,
      "properties": {
       "kind": {"enum": ["money", "people", "material", "equipment", "information"], "description": "The kind of thing needed"},
       "what": {"type": "string", "minLength": 1, "description": "What is needed, and how much"},
       "from": {"type": "string", "format": "date", "description": "The day it is needed from"},
       "until": {"type": "string", "format": "date", "description": "The day it is needed until"},
       "provided_by": {"type": "string", "minLength": 1, "description": "The person, team or supplier who provides it"},
       "missing": {"type": "boolean", "description": "True while the business does not have it"}
      }
     }
    },
    "protects": {"type": "string", "minLength": 1, "description": "What it keeps safe or running while the work goes on"}
   },
   "refs": [{"field": "project", "to": "project"}, {"field": "skill", "to": "skill"}, {"field": "after[]", "to": "project-step"}],
   "source_role": "of-record",
   "need_now": {"discovery": 0.0, "validation": 0.3, "beachhead": 0.5, "scale": 0.6, "platform": 0.7},
   "why": "Once more than one person works on a project, each needs to see what is theirs, by when, and what they are waiting for"
  },
  {
   "id": "quality-characteristic",
   "title": "Quality characteristic",
   "description": "One trait of one product or process that must stay within limits: the need it answers, the lowest and highest value that is still good, the metric that shows it, the sample that is checked and the controls that keep it there. The figure aimed at is the target of that metric.",
   "folder": "capabilities/quality-characteristics",
   "data": "master",
   "lifecycle": "register",
   "standard": "ISO 9000:2015 quality characteristic; ISO 10005:2018 quality plans, which are drawn from these records",
   "required": ["trait", "of"],
   "properties": {
    "trait": {"type": "string", "minLength": 1, "description": "The trait, in the customer's terms"},
    "of": {"type": "string", "pattern": "^(product|process)/[a-z0-9-]+$", "description": "The product or process that must have it, as type/id"},
    "need": {"type": "string", "minLength": 1, "description": "The need it answers, in the words of whoever has it"},
    "requirement": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The requirement that need became"},
    "metric": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The metric that shows it, which also holds its unit and the figure aimed at"},
    "lowest": {"type": "number", "description": "The lowest value that is still good, in the unit of its metric"},
    "highest": {"type": "number", "description": "The highest value that is still good, in the unit of its metric"},
    "accepted_when": {"type": "string", "minLength": 1, "description": "What must be true for it to pass, when it is not a figure"},
    "sample": {
     "type": "object",
     "required": [],
     "additionalProperties": false,
     "properties": {
      "size": {"type": "integer", "minimum": 1, "description": "How many are checked each time"},
      "how": {"type": "string", "minLength": 1, "description": "How they are picked, so that each one had its chance"},
      "every": {"type": "string", "minLength": 1, "description": "How often a sample is taken, such as once a shift or every fiftieth order"}
     },
     "description": "What is checked, when not everything is"
    },
    "controls": {"type": "array", "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "A control id"}, "description": "The controls that keep it within its limits"}
   },
   "refs": [{"field": "requirement", "to": "requirement"}, {"field": "metric", "to": "metric"}, {"field": "controls[]", "to": "control"}],
   "need_now": {"discovery": 0, "validation": 0.1, "beachhead": 0.5, "scale": 0.7, "platform": 0.8},
   "why": "Good enough has to be written down before the work is checked, or every check is somebody's opinion on the day"
  },
  {
   "id": "sustainability-topic",
   "title": "Sustainability topic",
   "description": "One subject on which the business answers for what it does to people or the environment, such as energy, waste, noise or pay at its suppliers: whether it is material and why, and the duties, policies, practices and projects that fall under it.",
   "folder": "capabilities/sustainability-topics",
   "data": "master",
   "lifecycle": "register",
   "standard": "GRI 3: Material Topics 2021",
   "required": ["name"],
   "properties": {
    "name": {"type": "string", "minLength": 1, "description": "The subject, in a word or two"},
    "effect": {"type": "string", "minLength": 1, "description": "What the business does to people or the environment on this subject, good and bad"},
    "material": {"type": "boolean", "description": "Whether the effect is large enough that the business must manage it and tell others about it"},
    "reason": {"type": "string", "minLength": 1, "description": "Why it is, or is not"},
    "obligations": {"type": "array", "description": "The duties that fall under it", "items": {"type": "string", "minLength": 1, "description": "An obligation id"}, "uniqueItems": true},
    "policies": {
     "type": "array",
     "description": "The policies that say what the business promises on it",
     "items": {"type": "string", "minLength": 1, "description": "A policy id"},
     "uniqueItems": true
    },
    "processes": {
     "type": "array",
     "description": "The practices that keep those promises",
     "items": {"type": "string", "minLength": 1, "description": "A process id"},
     "uniqueItems": true
    },
    "projects": {
     "type": "array",
     "description": "The work planned or under way on it",
     "items": {"type": "string", "minLength": 1, "description": "A project id"},
     "uniqueItems": true
    }
   },
   "refs": [
    {"field": "obligations[]", "to": "obligation"},
    {"field": "policies[]", "to": "policy"},
    {"field": "processes[]", "to": "process"},
    {"field": "projects[]", "to": "project"}
   ],
   "source_role": "of-record",
   "need_now": {"discovery": 0, "validation": 0, "beachhead": 0.1, "scale": 0.4, "platform": 0.6},
   "why": "A business cannot manage or report on every subject, so it must be able to show which it chose and why"
  }
 ],
 "writers": {
  "analysis-result": ["13.8.6"],
  "content-group": ["13.6.2.2"],
  "content-review": ["13.6.4.5", "13.6.5.4", "13.6.5.5", "13.6.5.6", "13.6.5.7", "13.6.5.8", "13.6.6.1", "13.6.7.1"],
  "data-set": ["13.8.4", "13.8.5"],
  "ehs-event": ["13.9.2.4"],
  "emergency-plan": ["13.9.3.3"],
  "environmental-aspect": ["13.9.1.1"],
  "organizational-change": [
   "13.4.1.3",
   "13.4.1.4",
   "13.4.1.5",
   "13.4.1.7",
   "13.4.1.9",
   "13.4.1.11",
   "13.4.1.13",
   "13.4.1.14",
   "13.4.2.2",
   "13.4.2.5",
   "13.4.3.3",
   "13.5.1.8",
   "13.5.3.3",
   "13.6.1.6",
   "13.7.2.5"
  ],
  "performance-assessment": [
   "13.1.3.2",
   "13.2.1.3",
   "13.2.2.4",
   "13.2.3.4",
   "13.2.3.5",
   "13.3.2.2",
   "13.3.4.5",
   "13.4.1.6",
   "13.5.2.1",
   "13.5.2.2",
   "13.7.2.1",
   "13.7.2.4",
   "13.7.3.5",
   "13.7.3.6",
   "13.8.11"
  ],
  "process-improvement": ["13.1.5.1", "13.1.5.4", "13.4.4.3", "13.5.3.3", "13.5.4.1", "13.7.2.4"],
  "project-step": ["13.2.3.3", "13.2.3.4", "13.5.4.1", "13.10.1.5", "13.10.2.2"],
  "quality-characteristic": ["13.3.1.1", "13.3.1.3"],
  "sustainability-topic": ["13.10.1.1", "13.9.2.1"]
 },
 "closes": {
  "analysis-result": [
   {"activity": "13.8.6", "item": "The basic description of the data, in figures and in plots", "field": "figures", "as": "held"},
   {"activity": "13.8.6", "item": "The method chosen, why it suits the data, and how each assumption behind it was checked", "field": "assumptions", "as": "held"},
   {"activity": "13.8.6", "item": "The result with its size, its range of uncertainty and its error rate", "field": "figures[].error_rate", "as": "held"},
   {"activity": "13.8.6", "item": "The unusual values found, what was done with each and how the result changes without them", "field": "unusual", "as": "held"},
   {"activity": "13.8.10", "item": "How the answer was reached, in words the reader can follow", "field": "method", "as": "named"},
   {"activity": "13.8.10", "item": "The few graphs and tables that show the main findings", "field": "figures", "as": "named"}
  ],
  "content-group": [
   {"activity": "13.5.3.4", "item": "Who puts it in place and who answers for the content in each area", "field": "owner", "as": "named"},
   {"activity": "13.6.2.2", "item": "Which category sits under which", "field": "broader", "as": "held"},
   {"activity": "13.6.2.2", "item": "The other words people use for the same thing", "field": "also_called", "as": "held"},
   {"activity": "13.6.2.2", "item": "Terms that are related without one sitting under the other", "field": "related", "as": "held"},
   {"activity": "13.6.2.2", "item": "What the taxonomy is for and the subjects it covers", "field": "covers", "as": "held"},
   {"activity": "13.6.2.2", "item": "Who keeps it and when it last changed", "field": "owner", "as": "held"}
  ],
  "content-review": [
   {"activity": "13.6.4.5", "item": "A judgment on each piece: current, accurate, not a duplicate, and its quality score", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.4.5", "item": "What to do with each piece: keep, edit, merge or remove, and why", "field": "advice", "as": "held"},
   {"activity": "13.6.4.5", "item": "Who reviewed it and who answers for the content", "field": "reviewer", "as": "held"},
   {"activity": "13.6.5.4", "item": "Whether it is accurate, current and good enough to use", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.5", "item": "Whether the facts, names and dates were checked and hold up", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.5", "item": "Whether the purpose is clear and useful to the reader", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.5", "item": "Whether the wording is plain and follows our style and terms", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.5", "item": "Whether the order, title and headings let a reader find the answer", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.6", "item": "Who checked it against the original and whether it passed", "field": "checks[].against", "as": "held"},
   {"activity": "13.6.5.7", "item": "Whether the logo is used correctly", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.7", "item": "Whether the colours, typefaces and pictures follow the brand", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.7", "item": "Whether the words follow our voice and do not contradict our main messages", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.7", "item": "Whether the contact details and next step are there", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.7", "item": "The changes that must be made and those only suggested", "field": "fixes[].must", "as": "held"},
   {"activity": "13.6.5.8", "item": "Whether headings, lists and tables are built as such and not only made to look it", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.8", "item": "Whether every link works and says where it goes", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.8", "item": "Whether text stands out from its background and colour never carries the meaning alone", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.5.8", "item": "The overall result, who checked it and when", "field": "advice", "as": "held"},
   {"activity": "13.6.6.1", "item": "The answer to each check: accurate, up to date, plain to read, properly laid out", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.6.1", "item": "What a trial reader made of it, and what was changed as a result", "field": "read_as", "as": "held"},
   {"activity": "13.6.7.1", "item": "The finding on each test: current, accurate, not a duplicate, and an overall grade", "field": "checks[].result", "as": "held"},
   {"activity": "13.6.7.1", "item": "Who reviewed it", "field": "reviewer", "as": "held"}
  ],
  "data-set": [
   {"activity": "13.8.4", "item": "Whether it is about identified people, and what they agreed to or the law allows", "field": "about_people", "as": "held"},
   {"activity": "13.8.4", "item": "Which people or cases and which period each set covers, and how many were wanted and received", "field": "covers", "as": "held"},
   {"activity": "13.8.4", "item": "How each set was gathered, by whom and on what day", "field": "gathered", "as": "held"},
   {"activity": "13.8.4", "item": "How the sources were joined, which duplicates came out and what was put into one format", "field": "steps", "as": "held"},
   {"activity": "13.8.5", "item": "Which collected sets it was made from, and at which version", "field": "made_from[].version", "as": "held"},
   {"activity": "13.8.5", "item": "Each step taken to clean and reshape it, in order, with the reason", "field": "steps[].why", "as": "held"},
   {"activity": "13.8.5", "item": "How many rows and variables it holds, and how many rows were dropped and why", "field": "steps[].rows_dropped", "as": "held"},
   {"activity": "13.8.5", "item": "How a missing, doubtful or unusual value is marked and treated", "field": "odd_values", "as": "held"},
   {"activity": "13.8.5", "item": "Where the finished file is, with its version and the code that made it", "field": "file", "as": "held"}
  ],
  "ehs-event": [
   {"activity": "13.9.2.4", "item": "What happened, when and where, near misses included", "field": "what_happened", "as": "held"},
   {"activity": "13.9.2.4", "item": "Who was hurt, the job they were doing, the injury and the treatment given", "field": "people[].doing", "as": "partly"},
   {"activity": "13.9.2.4", "item": "Whether the law makes it recordable or reportable, and when it was reported", "field": "report.reported_at", "as": "held"}
  ],
  "emergency-plan": [
   {"activity": "13.9.3.3", "item": "The emergencies it covers, from an assessment of what could happen at the workplace", "field": "emergencies[].what", "as": "held"},
   {"activity": "13.9.3.3", "item": "Who is in charge and who stands in, for the whole plan and for each area", "field": "areas[].in_charge", "as": "held"},
   {
    "activity": "13.9.3.3",
    "item": "The steps: report it, raise the alarm, leave or shelter, shut down safely, count people, go back in",
    "field": "steps[].do",
    "as": "held"
   },
   {"activity": "13.9.3.3", "item": "Who to call outside, such as fire, police, ambulance and utilities, with the number", "field": "outside_help[].number", "as": "held"},
   {"activity": "13.9.3.3", "item": "The way out and the meeting place at each site", "field": "meeting_place", "as": "held"},
   {"activity": "13.9.3.3", "item": "The equipment that must be at hand, where it is kept and when it was last checked", "field": "equipment[].where", "as": "partly"}
  ],
  "environmental-aspect": [
   {"activity": "13.9.1.1", "item": "Each activity, product, site or supplier that touches the environment, and what it does there", "field": "name", "as": "held"},
   {"activity": "13.9.1.1", "item": "What each one does to air, water, land, waste, resources, noise or wildlife", "field": "effects[].what", "as": "held"},
   {"activity": "13.9.1.1", "item": "Its score against each criterion and whether it counts as significant", "field": "scores[].score", "as": "held"},
   {"activity": "13.9.1.1", "item": "Who answers for the entry and when it is reviewed next", "field": "review_due", "as": "held"}
  ],
  "organizational-change": [
   {"activity": "13.4.1.3", "item": "What the champions are there to achieve for this change", "field": "champion_role.aim", "as": "held"},
   {"activity": "13.4.1.3", "item": "What makes a good champion here, and how they are chosen", "field": "champion_role.chosen_for", "as": "held"},
   {"activity": "13.4.1.3", "item": "The champion for each team or group touched, by name", "field": "champions[].covers[]", "as": "held"},
   {"activity": "13.4.1.3", "item": "What a champion does, and what they do not decide", "field": "champion_role.may_not_decide[]", "as": "held"},
   {"activity": "13.4.1.3", "item": "The hours set aside for it, agreed with their manager", "field": "champions[].hours_a_month", "as": "held"},
   {"activity": "13.4.1.4", "item": "What the team may change and what it must leave alone", "field": "covers[]", "as": "named"},
   {"activity": "13.4.1.4", "item": "Which decisions it may take itself and which go to the sponsor", "field": "design_team.asks_sponsor[]", "as": "held"},
   {"activity": "13.4.1.5", "item": "What is in and what is out: the processes, teams and places it reaches", "field": "covers[]", "as": "held"},
   {"activity": "13.4.1.5", "item": "The approach for helping people through it: the methods, tools and principles that will be used", "field": "approach", "as": "held"},
   {"activity": "13.4.1.7", "item": "What the business looks like once the change is in, in a few sentences people can repeat", "field": "future_state", "as": "held"},
   {
    "activity": "13.4.1.9",
    "item": "What the scores mean for this change: the habits that will help it and the ones that will get in its way",
    "field": "forces[]",
    "as": "held"
   },
   {"activity": "13.4.1.9", "item": "What leaders and teams will do about it, and when it is looked at again", "field": "next_review", "as": "partly"},
   {"activity": "13.4.1.11", "item": "The systems and equipment it touches", "field": "covers[].what", "as": "held"},
   {
    "activity": "13.4.1.13",
    "item": "Each barrier in plain words, and whether it comes from people, money, systems or rules",
    "field": "forces[].comes_from",
    "as": "held"
   },
   {"activity": "13.4.1.13", "item": "How much each barrier matters, how easy it is to move and which comes first", "field": "forces[].rank", "as": "held"},
   {"activity": "13.4.1.13", "item": "What will be done to lower each one, by whom and by when", "field": "forces[].steps[]", "as": "partly"},
   {"activity": "13.4.1.13", "item": "When the barriers are looked at again", "field": "next_review", "as": "held"},
   {"activity": "13.4.1.14", "item": "Each thing that helps it along: a person, a tool, money, time or a rule", "field": "forces[].what", "as": "held"},
   {"activity": "13.4.1.14", "item": "How strong each one is today, and how strong it needs to be", "field": "forces[].strength_needed", "as": "held"},
   {
    "activity": "13.4.1.14",
    "item": "What will be done to strengthen each one, including how those who join the work up are rewarded, by whom and by when",
    "field": "forces[].steps[]",
    "as": "partly"
   },
   {"activity": "13.4.2.2", "item": "The situation today, the situation wanted and the type of change", "field": "future_state", "as": "partly"},
   {"activity": "13.4.2.2", "item": "What is in scope and out of scope, and how much of the business it touches", "field": "covers[]", "as": "named"},
   {"activity": "13.4.2.5", "item": "Each champion by name and the team or area they speak for", "field": "champions[].person", "as": "held"},
   {"activity": "13.4.2.5", "item": "What each champion is asked to do", "field": "champion_role.does[]", "as": "held"},
   {"activity": "13.4.2.5", "item": "How much time a month each gives to it", "field": "champions[].hours_a_month", "as": "held"},
   {"activity": "13.4.3.1", "item": "Why the business is changing now and what happens if it does not", "field": "if_not", "as": "named"},
   {"activity": "13.4.3.3", "item": "Each affected role, who holds it now and which role they move to", "field": "roles[].becomes", "as": "partly"},
   {"activity": "13.5.1.8", "item": "How knowledge is kept today and how it should be kept afterwards", "field": "current_state", "as": "held"},
   {"activity": "13.5.1.8", "item": "Each policy, procedure and role that changes, and how", "field": "covers[].how", "as": "held"},
   {"activity": "13.5.3.3", "item": "Who champions the new way and who leads it in each area", "field": "champions[].leads", "as": "held"},
   {"activity": "13.6.1.6", "item": "What is changing, why, and the result wanted", "field": "future_state", "as": "held"},
   {"activity": "13.7.2.5", "item": "The problem, why it needs action now, and what happens if nothing is done", "field": "if_not", "as": "partly"},
   {"activity": "13.7.2.5", "item": "What will be different and what will stay the same", "field": "leaves_out[]", "as": "held"}
  ],
  "performance-assessment": [
   {"activity": "13.1.3.2", "item": "The problems seen in it today, with their causes", "field": "causes[].explains", "as": "held"},
   {"activity": "13.2.1.3", "item": "Why projects are off plan and what is recommended to put them right", "field": "causes[].cause", "as": "held"},
   {"activity": "13.2.2.4", "item": "The period covered and how the program stands, in a few lines", "field": "summary", "as": "held"},
   {"activity": "13.2.3.4", "item": "The period covered and how the project stands, in a line or two", "field": "summary", "as": "held"},
   {"activity": "13.2.3.5", "item": "Why they moved and what that does to the project and to its program", "field": "leads_to", "as": "held"},
   {"activity": "13.3.2.2", "item": "The overall judgement on what was tested", "field": "judgement", "as": "held"},
   {"activity": "13.3.2.2", "item": "The improvements recommended", "field": "advice[].what", "as": "held"},
   {"activity": "13.3.4.5", "item": "The judgement on whether the quality system as a whole is good enough", "field": "judgement", "as": "held"},
   {"activity": "13.4.1.6", "item": "The causes behind it, each with the evidence for it", "field": "causes[].shown_by", "as": "held"},
   {"activity": "13.5.2.1", "item": "What was assessed, by whom and when", "field": "subject", "as": "held"},
   {"activity": "13.5.2.1", "item": "The answer to each question, with the evidence for it", "field": "answers[].answer", "as": "held"},
   {"activity": "13.5.2.1", "item": "Which knowledge efforts to keep, change or stop, and why", "field": "advice[].do", "as": "held"},
   {"activity": "13.5.2.2", "item": "What is being judged and the standard it is held against", "field": "against", "as": "held"},
   {"activity": "13.5.2.2", "item": "The overall judgement", "field": "judgement", "as": "held"},
   {"activity": "13.7.2.1", "item": "Each area of work assessed", "field": "subject", "as": "held"},
   {"activity": "13.7.2.1", "item": "What is strong and what should improve, with the evidence", "field": "summary", "as": "held"},
   {"activity": "13.7.2.1", "item": "How much each point matters: high, medium or low", "field": "advice[].matters", "as": "held"},
   {"activity": "13.7.2.1", "item": "Who made the judgment", "field": "assessed_by", "as": "held"},
   {
    "activity": "13.7.2.4",
    "item": "Why the gap exists: a choice the business made, the process, the tools or how it is organized",
    "field": "causes[].cause",
    "as": "held"
   },
   {"activity": "13.7.3.5", "item": "What is likely to be driving the movement", "field": "causes[].cause", "as": "held"},
   {"activity": "13.7.3.5", "item": "What the trend means for reaching the goal in time", "field": "leads_to", "as": "held"},
   {"activity": "13.7.3.6", "item": "What stood in the way of the goal", "field": "causes[].cause", "as": "held"},
   {"activity": "13.7.3.6", "item": "Where performance could be improved", "field": "advice[].what", "as": "held"},
   {"activity": "13.7.3.6", "item": "Whether the fixes already under way are working, and whether each goes on, changes or stops", "field": "advice[].do", "as": "held"},
   {"activity": "13.7.3.7", "item": "What explains each large miss or overshoot", "field": "causes[].cause", "as": "named"},
   {"activity": "13.7.3.8", "item": "The cause the plan goes after", "field": "causes[].cause", "as": "named"},
   {"activity": "13.8.11", "item": "The shortcoming in exact terms, how large it is and the result that shows it", "field": "summary", "as": "held"}
  ],
  "process-improvement": [
   {"activity": "13.1.4.3", "item": "What will be done to improve, by whom and by when", "field": "change", "as": "named"},
   {"activity": "13.1.5.1", "item": "Each issue or idea for improvement, with the day it was found and where it came from", "field": "found_on", "as": "held"},
   {"activity": "13.1.5.1", "item": "What it is worth against the effort it takes, which gives its rank", "field": "rank", "as": "held"},
   {"activity": "13.1.5.1", "item": "What a later review found it had achieved", "field": "verdict", "as": "held"},
   {"activity": "13.1.5.4", "item": "The question the trial answers and what is expected to happen", "field": "trials[].question", "as": "held"},
   {"activity": "13.1.5.4", "item": "The change to be tried, step by step", "field": "trials[].steps[]", "as": "held"},
   {"activity": "13.1.5.4", "item": "Who tries it, when, and on how small a part of the work", "field": "trials[].where", "as": "held"},
   {"activity": "13.1.5.4", "item": "What happened, set against what was expected", "field": "trials[].found", "as": "held"},
   {"activity": "13.1.5.4", "item": "Whether the change is kept, altered and tried again, or dropped", "field": "trials[].next", "as": "held"},
   {"activity": "13.4.4.3", "item": "What signalled the shortfall and which process it is in", "field": "seen_in[]", "as": "held"},
   {"activity": "13.4.4.3", "item": "What is wrong, in figures where possible, and what it costs", "field": "problem", "as": "held"},
   {"activity": "13.4.4.3", "item": "How anyone will tell that it worked", "field": "metric", "as": "held"},
   {"activity": "13.5.3.3", "item": "Which ways are tried first, with whom, before they spread to everyone", "field": "trials[].where", "as": "held"},
   {"activity": "13.5.3.3", "item": "What the trial showed and the choice to spread, alter or drop it", "field": "trials[].next", "as": "held"},
   {"activity": "13.5.4.1", "item": "The sign that set it off and the way of working it points to", "field": "seen_in[]", "as": "held"},
   {"activity": "13.5.4.1", "item": "The problem or the chance to do better, with figures", "field": "problem", "as": "held"},
   {"activity": "13.5.4.1", "item": "The cause behind it", "field": "cause", "as": "held"},
   {"activity": "13.5.4.1", "item": "What changes in the way of working, and what it becomes", "field": "change", "as": "held"},
   {"activity": "13.5.4.1", "item": "The one person who answers for the improvement", "field": "owner", "as": "held"},
   {"activity": "13.5.4.1", "item": "How success will be judged, and by when", "field": "judge_on", "as": "held"},
   {"activity": "13.7.2.4", "item": "The improvements suggested, in order of priority", "field": "rank", "as": "held"}
  ],
  "project-step": [
   {"activity": "13.2.3.3", "item": "The tasks that lead to each milestone, with who does them and when", "field": "milestone", "as": "held"},
   {"activity": "13.2.3.3", "item": "How the result is put to use and who runs it afterwards", "field": "what", "as": "held"},
   {"activity": "13.2.3.4", "item": "The work done since the last report and the work planned next", "field": "done_on", "as": "held"},
   {"activity": "13.3.1.2", "item": "The date each preventive activity must be in place", "field": "due", "as": "named"},
   {"activity": "13.4.1.2", "item": "The weakest areas and what will be done about each before the change starts, with who and by when", "field": "what", "as": "named"},
   {"activity": "13.4.1.7", "item": "What it takes to get there in money, people and tools", "field": "needs[].what", "as": "named"},
   {"activity": "13.4.1.12", "item": "Who does each piece and who signs it off", "field": "by", "as": "named"},
   {"activity": "13.4.1.12", "item": "What each manager must do to bring their own people through it, and how that is checked", "field": "what", "as": "named"},
   {"activity": "13.4.1.15", "item": "The people needed and the hours each gives", "field": "needs[].what", "as": "named"},
   {"activity": "13.4.1.15", "item": "The things, tools and information needed, and by when", "field": "needs[].from", "as": "named"},
   {"activity": "13.4.1.15", "item": "The programmes that will settle the change in, such as launch talks, drop-in help and reminders", "field": "what", "as": "named"},
   {
    "activity": "13.4.2.2",
    "item": "The dated actions that carry people through, each with its purpose, the group it is for and who does it",
    "field": "due",
    "as": "named"
   },
   {"activity": "13.4.3.4", "item": "What will be adjusted because of the readings, by whom and when", "field": "due", "as": "named"},
   {"activity": "13.5.3.3", "item": "Each action in order, with what it produces and the one party responsible for it", "field": "output", "as": "named"},
   {"activity": "13.5.4.1", "item": "Each task with who does it and by when", "field": "what", "as": "held"},
   {"activity": "13.10.1.5", "item": "The actions that will reach it, each with a date", "field": "due", "as": "held"},
   {"activity": "13.10.1.5", "item": "The person responsible for each action", "field": "by", "as": "held"},
   {"activity": "13.10.2.2", "item": "The coaching sessions, advice and other help to be given, each with a date", "field": "what", "as": "held"},
   {"activity": "13.10.2.2", "item": "The materials needed and who provides them", "field": "needs[].provided_by", "as": "held"}
  ],
  "quality-characteristic": [
   {"activity": "13.3.1.1", "item": "The requirement that need becomes, traced back to the need", "field": "requirement", "as": "held"},
   {"activity": "13.3.1.1", "item": "The product or process that has to meet it", "field": "of", "as": "held"},
   {"activity": "13.3.1.1", "item": "The target and the lowest and highest values a customer will accept", "field": "lowest", "as": "held"},
   {"activity": "13.3.1.3", "item": "The target and the limits a reading must stay within", "field": "lowest", "as": "held"},
   {"activity": "13.3.1.3", "item": "The sampling plan: how many are checked, how they are picked and how often", "field": "sample", "as": "held"},
   {"activity": "13.3.1.5", "item": "The requirements and critical characteristics the work must meet", "field": "trait", "as": "named"}
  ],
  "sustainability-topic": [
   {"activity": "13.9.2.1", "item": "The subject it falls under, such as air, noise, waste, water or dangerous goods", "field": "obligations[]", "as": "held"},
   {"activity": "13.10.1.1", "item": "The environmental, social or conduct subject it bears on", "field": "obligations[]", "as": "held"},
   {"activity": "13.10.2.3", "item": "The policies, practices and planned work on each sustainability subject", "field": "policies[]", "as": "named"}
  ]
 },
 "adds": [
  {
   "type": "project-stakeholder-register",
   "path": "impact",
   "schema": {"enum": ["low", "medium", "high"], "description": "How hard the change hits them, on one scale for every entry"},
   "why": "influence says how much they can do to the change, and nothing says how much it does to them. The entry is already one group in one project, so the rating is a fact about it.",
   "closes": [
    {"activity": "13.4.1.1", "item": "How hard the change hits each one, rated on one scale", "as": "held"},
    {"activity": "13.4.1.11", "item": "How big the effect is on each group: high, medium or low", "as": "held"}
   ]
  },
  {
   "type": "project-stakeholder-register",
   "path": "unit",
   "schema": {"type": "string", "minLength": 1, "description": "The org unit the group is, by id, when it is one"},
   "why": "An entry can point at a person or an outside party but not at a unit of the business. It should be a reference to org-unit.",
   "closes": [{"activity": "13.4.1.10", "item": "Each group whose work the change touches, by name and unit", "as": "held"}]
  },
  {
   "type": "project-stakeholder-register",
   "path": "work_changes",
   "schema": {
    "type": "array",
    "description": "Each part of their work the change touches",
    "items": {
     "type": "object",
     "required": ["part"],
     "additionalProperties": false,
     "properties": {
      "part": {"type": "string", "minLength": 1, "description": "The step, tool or duty it touches"},
      "now": {"type": "string", "minLength": 1, "description": "How it is done today"},
      "then": {"type": "string", "minLength": 1, "description": "How it will be done"},
      "stays": {"type": "string", "minLength": 1, "description": "What about it stays the same"}
     }
    }
   },
   "why": "interest says what they gain or lose, never which part of their work moves.",
   "closes": [
    {"activity": "13.4.1.10", "item": "Which part of their work is touched: steps, tools or job", "as": "held"},
    {"activity": "13.4.1.11", "item": "For each group and each part of its work, how it is now, how it will be and what stays the same", "as": "held"}
   ]
  },
  {
   "type": "project",
   "path": "scope",
   "schema": {
    "type": "object",
    "additionalProperties": false,
    "description": "What the project covers and what it leaves out",
    "properties": {
     "in": {
      "type": "array",
      "description": "What it covers, such as a process, a group, a period or a place",
      "items": {"type": "string", "minLength": 1, "description": "One thing that is in"}
     },
     "out": {"type": "array", "description": "What it leaves out", "items": {"type": "string", "minLength": 1, "description": "One thing that is out"}},
     "limits": {
      "type": "array",
      "description": "Each limit it must keep beside money, hours and dates",
      "items": {"type": "string", "minLength": 1, "description": "One limit, such as a rule or a signed agreement it must keep to"}
     },
     "changed_by": {"type": "string", "minLength": 1, "description": "The person or role who may add something or take something out"}
    }
   },
   "why": "What is in and out is a fact about the project itself. deliverables says only what it will produce.",
   "closes": [
    {"activity": "13.1.5.3", "item": "Which process, where it starts and stops, and what is out of scope", "as": "held"},
    {"activity": "13.2.2.1", "item": "What is in scope and what is not", "as": "held"},
    {"activity": "13.2.3.1", "item": "What is in scope and what is not", "as": "held"},
    {"activity": "13.8.1", "item": "The people or cases, the period and the breakdown the answer must cover", "as": "held"},
    {"activity": "13.8.2", "item": "What it will cover and what it leaves out", "as": "held"}
   ]
  },
  {
   "type": "project",
   "path": "touches",
   "schema": {
    "type": "object",
    "additionalProperties": false,
    "description": "What is running today that it will disturb",
    "properties": {
     "systems": {"type": "array", "description": "The systems, devices and data stores", "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "One of them, by its configuration-item id"}},
     "connections": {"type": "array", "description": "The connections to systems outside", "items": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "One of them, by its connection id"}}
    }
   },
   "refs": [{"field": "touches.systems[]", "to": "configuration-item"}, {"field": "touches.connections[]", "to": "connection"}],
   "why": "IT asked for it, to see before a project starts which systems it disturbs (8.2.3.4). scope.in is in words and dependencies names other work, so neither can be followed to a system. It settles none of this function's own contents.",
   "closes": []
  },
  {
   "type": "project",
   "path": "assumes",
   "schema": {
    "type": "array",
    "description": "What it takes for granted, so that a wrong guess can be seen",
    "items": {"type": "string", "minLength": 1, "description": "One thing that is taken as true"}
   },
   "why": "No record holds what a project takes for granted. Its limits are budget, hours_allowed, ends and the new scope.limits.",
   "closes": [
    {"activity": "13.2.3.1", "item": "What is taken as true and the limits the work must stay inside", "as": "held"},
    {"activity": "13.4.1.5", "item": "What is taken for granted and the limits it must stay inside", "as": "held"},
    {"activity": "13.5.1.6", "item": "What is taken for granted, such as staff being trained in time", "as": "held"},
    {"activity": "13.5.3.2", "item": "What the plan takes for granted and what limits it", "as": "named"},
    {"activity": "13.5.3.4", "item": "What the work takes for granted", "as": "named"}
   ]
  },
  {
   "type": "project",
   "path": "roles",
   "schema": {
    "type": "array",
    "description": "Who works on it beside the sponsor and the manager",
    "items": {
     "type": "object",
     "required": ["role", "answers_for"],
     "additionalProperties": false,
     "properties": {
      "role": {"type": "string", "minLength": 1, "description": "The part they play, such as the one who checks the work"},
      "person": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The one who holds it, by their id in people/people.json"},
      "answers_for": {"type": "string", "minLength": 1, "description": "What they answer for"}
     }
    }
   },
   "refs": [{"field": "roles[].person", "to": "people"}],
   "why": "sponsor and manager name only two of the people on it, and team-plan is about the seats of the whole business.",
   "closes": [
    {"activity": "13.1.5.3", "item": "Who sponsors it, who runs it and who is on the team", "as": "held"},
    {"activity": "13.2.3.3", "item": "Who works on it and what each one answers for", "as": "held"},
    {"activity": "13.4.1.4", "item": "Its members and what each answers for", "as": "held"},
    {"activity": "13.4.2.2", "item": "Who sponsors it, who runs it and who is on the team with which part", "as": "held"},
    {"activity": "13.8.2", "item": "Who asked for it, who does the work and who checks and signs it off", "as": "held"}
   ]
  },
  {
   "type": "project-stakeholder-register",
   "path": "told",
   "schema": {
    "type": "array",
    "description": "What they have been told, and when",
    "items": {
     "type": "object",
     "required": ["what", "on"],
     "additionalProperties": false,
     "properties": {
      "what": {"type": "string", "minLength": 1, "description": "What they were told"},
      "on": {"type": "string", "format": "date", "description": "The day they were told"}
     }
    }
   },
   "why": "The entry already holds the channel, how often and what they answered. It has no place for the day they were told.",
   "closes": [{"activity": "13.5.4.1", "item": "Who has to be told about the change and when they were", "as": "named"}]
  },
  {
   "type": "metric",
   "path": "levels",
   "schema": {
    "type": "array",
    "description": "What each level means, lowest first, when it is read on a scale of steps",
    "items": {
     "type": "object",
     "required": ["level", "name", "proof"],
     "additionalProperties": false,
     "properties": {
      "level": {"type": "integer", "minimum": 0, "description": "The value a reading takes at this level"},
      "name": {"type": "string", "minLength": 1, "description": "What the level is called"},
      "looks_like": {"type": "string", "minLength": 1, "description": "What it looks like in this business"},
      "proof": {"type": "string", "minLength": 1, "description": "What must be true for the level to be reached"}
     }
    }
   },
   "why": "The levels are how a reading of this one measure is judged, so they belong with its decision criteria (ISO/IEC 15939). A changed scale is a new metric, as for any definition.",
   "closes": [
    {"activity": "13.3.4.6", "item": "How well quality is practised today, on a scale that can be read again", "as": "named"},
    {"activity": "13.5.2.1", "item": "The five levels, and what must be true in each area to reach one", "as": "named"}
   ]
  },
  {
   "type": "benchmark-comparison",
   "path": "better_practices",
   "schema": {
    "type": "array",
    "description": "What the better performers do that the business does not",
    "items": {
     "type": "object",
     "required": ["what", "source"],
     "additionalProperties": false,
     "properties": {
      "what": {"type": "string", "minLength": 1, "description": "What they do, in our own words"},
      "source": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The reference that says so"}
     }
    }
   },
   "refs": [{"field": "better_practices[].source", "to": "reference"}],
   "why": "The comparison already names the peers and the gap. What the better ones do is one more fact about the same comparison.",
   "closes": [{"activity": "13.7.2.4", "item": "What the better performers do that the business does not", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "example",
   "schema": {"type": "string", "minLength": 1, "description": "Where a filled in or worked example is kept"},
   "why": "A template in use is an article with an owner and a review date. Only the filled example has no place.",
   "closes": [{"activity": "13.1.1.2", "item": "A filled example of each template", "as": "named"}]
  },
  {
   "type": "knowledge-article",
   "path": "readers",
   "schema": {"type": "string", "minLength": 1, "description": "Who it is written for, and what they need or know that others do not"},
   "why": "The audience field says who may read it, not whom it was written for.",
   "closes": [
    {"activity": "13.6.4.5", "item": "Who each piece is for and how much it is used", "as": "named"},
    {"activity": "13.6.5.1", "item": "Who it is for", "as": "held"},
    {"activity": "13.6.5.6", "item": "The new readers and what is different about them", "as": "held"}
   ]
  },
  {
   "type": "knowledge-article",
   "path": "language",
   "schema": {"type": "string", "pattern": "^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$", "description": "The language it is written in, as a BCP 47 tag such as en or es-MX"},
   "why": "Nothing on an article says its language.",
   "closes": [{"activity": "13.6.5.6", "item": "The language it is written in", "as": "held"}, {"activity": "13.6.5.8", "item": "The language the text is marked as", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "made_from",
   "schema": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The knowledge article it was adapted from"},
   "why": "The related list names an article this one reuses, updates or adds to, not the original it must stay true to.",
   "closes": [{"activity": "13.6.5.6", "item": "The original it is adapted from", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "must_keep",
   "schema": {"type": "string", "minLength": 1, "description": "The message every article adapted from this one must keep"},
   "why": "Without it nobody can check an adaptation against its original.",
   "closes": [{"activity": "13.6.5.6", "item": "The core message that every version must keep", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "differences",
   "schema": {
    "type": "array",
    "items": {
     "type": "object",
     "required": ["part", "why"],
     "additionalProperties": false,
     "properties": {
      "part": {"type": "string", "minLength": 1, "description": "The part of the original"},
      "instead": {"type": "string", "minLength": 1, "description": "What stands in its place, left out when nothing does"},
      "why": {"type": "string", "minLength": 1, "description": "Why it did not carry over"}
     }
    },
    "description": "Each part of the original that did not carry over"
   },
   "why": "It compares two articles, so the history of one article cannot show it.",
   "closes": [{"activity": "13.6.5.6", "item": "Each part that did not carry over, why, and what replaced it", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "governed_by",
   "schema": {
    "type": "array",
    "items": {"type": "string", "pattern": "^(obligation|contract|policy)/[a-z0-9-]+$", "description": "One of them, as type/id"},
    "description": "The laws, contracts and policies it must meet"
   },
   "why": "No field names a duty the article is under. A process has a field of the same name and sense.",
   "closes": [{"activity": "13.6.5.2", "item": "Which laws, contracts or policies it has to meet", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "claims",
   "schema": {
    "type": "array",
    "items": {
     "type": "object",
     "required": ["claim", "source"],
     "additionalProperties": false,
     "properties": {
      "claim": {"type": "string", "minLength": 1, "description": "The claim"},
      "source": {"type": "string", "minLength": 1, "description": "What shows it: a record as type/id, or the address of a published source"}
     }
    },
    "description": "What it states as fact, and what shows each"
   },
   "why": "The cases and the expert are the only ground an article can name today.",
   "closes": [{"activity": "13.6.6.1", "item": "The evidence the content rests on", "as": "held"}]
  },
  {
   "type": "knowledge-article",
   "path": "uses",
   "schema": {
    "type": "array",
    "items": {
     "type": "object",
     "required": ["what", "ground"],
     "additionalProperties": false,
     "properties": {
      "what": {"type": "string", "minLength": 1, "description": "What is used, and whose it is"},
      "source": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The raw source it was taken from, when there is one"},
      "ground": {
       "enum": ["open-license", "permission", "public-domain", "quotation"],
       "description": "Why it may be used: a license open to all, permission given to the business, no right in force, or a right to quote"
      },
      "contract": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The contract that gives the permission, when there is one"},
      "until": {"type": "string", "format": "date", "description": "The last day it may be used, when no contract says it"},
      "credit": {"type": "string", "minLength": 1, "description": "The exact credit line that must appear"}
     }
    },
    "description": "The words and pictures of others in it"
   },
   "why": "The register of public files covers only files the business ships, and names no article.",
   "closes": [
    {"activity": "13.6.5.4", "item": "Which of our articles use it", "as": "held"},
    {"activity": "13.6.5.4", "item": "Whether we may use it, and on what ground", "as": "held"},
    {"activity": "13.6.5.4", "item": "The credit line that must appear", "as": "held"}
   ]
  },
  {
   "type": "metric",
   "path": "bet",
   "schema": {"type": "string", "pattern": "^[a-z0-9-]+$", "description": "The bet it was worked out to test, when there is one"},
   "why": "The metric already holds the question and the calculation. Only the hypothesis a calculation stands for is missing. 13.8.7 would write the metric.",
   "closes": [{"activity": "13.8.7", "item": "The question the model must answer and the hypothesis it represents", "as": "named"}]
  }
 ],
 "reuse": [
  {"activity": "13.1.1.2", "item": "Each template in use and what it is for", "type": "knowledge-article", "field": "issue"},
  {"activity": "13.1.1.2", "item": "Who keeps each template and when it is next checked", "type": "knowledge-article", "field": "review_due"},
  {"activity": "13.3.1.4", "item": "What is measured or judged, and the tool or method under study", "type": "metric-reading", "field": "entity"},
  {"activity": "13.3.2.1", "item": "What was tested", "type": "metric-reading", "field": "entity"},
  {"activity": "13.3.4.1", "item": "The approach chosen to reach that quality and the main problem it must overcome", "type": "decision-record", "field": "answer"},
  {"activity": "13.3.4.1", "item": "The products, work and sites the quality effort covers", "type": "policy", "field": "scope"},
  {"activity": "13.3.4.1", "item": "The standards and techniques the work is held to", "type": "policy", "field": "rules[].basis"},
  {"activity": "13.3.4.2", "item": "The products, work and sites the quality system covers, with anything left out and why", "type": "policy", "field": "scope"},
  {
   "activity": "13.4.1.2",
   "item": "The statements people score for each area (messages, sponsor, people affected, team and time, training) and who answered",
   "type": "survey",
   "field": "questions[].text"
  },
  {"activity": "13.4.1.2", "item": "The scale, and the score below which an area is not ready", "type": "metric", "field": "bands.breach"},
  {"activity": "13.4.1.9", "item": "What people were asked, who was asked and how many answered", "type": "survey", "field": "questions[].text"},
  {"activity": "13.4.3.1", "item": "The case for the change put in each one's own terms", "type": "project-stakeholder-register", "field": "interest"},
  {"activity": "13.4.3.3", "item": "What staff asked and the answer each got", "type": "project-stakeholder-register", "field": "feedback[].answer"},
  {"activity": "13.4.3.4", "item": "Whether each group understands, wants and is able to work the new way", "type": "metric-reading", "field": "value"},
  {"activity": "13.5.1.8", "item": "What will be done if support does not come", "type": "risk", "field": "treatment_plan"},
  {
   "activity": "13.5.3.4",
   "item": "Each thing it must do, grouped by users, searching, content, administration and security",
   "type": "requirement",
   "field": "statement"
  },
  {"activity": "13.5.4.3", "item": "How much use the system must carry and how well it must answer", "type": "service-level", "field": "targets[].target"},
  {"activity": "13.6.1.5", "item": "What the business needs from its content tools, and who is asking", "type": "service-request", "field": "description"},
  {"activity": "13.7.3.8", "item": "What each action should change and when that should show", "type": "decision-record", "field": "outcomes[].projected"},
  {"activity": "13.7.3.8", "item": "How the business will know it worked", "type": "decision-record", "field": "outcomes[].measure"},
  {"activity": "13.8.7", "item": "The calculation the model makes, what it assumes and where it stops being reliable", "type": "metric", "field": "limitations"},
  {"activity": "13.8.11", "item": "The measure that will show it worked, and by when", "type": "decision-record", "field": "outcomes[].measure"},
  {"activity": "13.9.3.1", "item": "What injuries and incidents cost in the period, direct and indirect", "type": "metric-reading", "field": "components[].value"},
  {"activity": "13.9.3.4", "item": "Regular checks of the places that store or use hazardous materials, and what they found", "type": "control-test", "field": "result"},
  {"activity": "13.9.3.6", "item": "Who is asking, when, and what they need or have noticed", "type": "service-request", "field": "requested_by"},
  {"activity": "13.9.3.6", "item": "How urgent it is and the date an answer is due", "type": "service-request", "field": "needed_by"},
  {"activity": "13.9.3.6", "item": "The answer, what was done and the day it was done", "type": "service-request", "field": "fulfilment"}
 ],
 "asks": [
  {
   "activity": "13.9.3.3",
   "item": "The drills held and what each one showed",
   "type": "exercise",
   "owner": "risk-and-compliance",
   "field": "emergency_plan",
   "why": "An exercise holds the day, what each step showed and what it raised, but its plan is required and can only be a continuity plan. It needs the emergency plan practised, with one of the two required."
  },
  {
   "activity": "13.9.3.5",
   "item": "The law or hazard that calls for each topic",
   "type": "training-plan",
   "owner": "human-capital",
   "field": "needs[].required_by",
   "why": "A need can name only the goal it blocks. It needs the obligation, risk or hazardous substance that calls for the topic."
  },
  {
   "activity": "13.9.3.5",
   "item": "When it is due: on hire, when a hazard changes, every year or every three years",
   "type": "training-plan",
   "owner": "human-capital",
   "field": "needs[].repeats",
   "why": "An action has one start day. A need has to say when it falls due: on hire, when a hazard changes, every year or every three years. The next day is then worked out from training-record.completed_on."
  },
  {
   "activity": "13.9.3.6",
   "item": "What kind of help it is: a hazard to put right, equipment, training, leave or cover",
   "type": "service-request",
   "owner": "it",
   "field": "kind",
   "why": "Its values are for what IT provides, with equipment among them. It needs hazard, training, leave and cover, and its description has to take in help that is not from IT.",
   "values": ["hazard", "training", "leave", "cover"]
  },
  {
   "activity": "13.9.3.6",
   "item": "The law or policy that entitles them to it",
   "type": "service-request",
   "owner": "it",
   "field": "entitled_by",
   "why": "Nothing on it names the obligation or policy that gives the person a right to what they ask for."
  },
  {
   "activity": "13.10.2.1",
   "item": "What is taught to everyone, and what is taught only for certain jobs",
   "type": "training-plan",
   "owner": "human-capital",
   "field": "needs[].role",
   "why": "A need names people one by one, so it cannot say that a topic is for everyone or for one job. The same field is already owed for 13.9.3.5 content 1."
  },
  {
   "activity": "13.10.2.1",
   "item": "How often each course is repeated",
   "type": "training-plan",
   "owner": "human-capital",
   "field": "needs[].repeats",
   "why": "The plan's start and end bound one period and nothing says how often a course comes back. It is the same field as for 13.9.3.5 content 3."
  }
 ],
 "worked_out": [
  {
   "activity": "13.3.1.5",
   "item": "What the plan covers, the period it holds for and the requirements, controls and checks it brings together",
   "from": "The plan is drawn from every active quality-characteristic of the product, with the requirement, the metric and the controls each names. It holds from decision-record.decided_at of the agreement until the next one."
  },
  {
   "activity": "13.5.1.8",
   "item": "Who sponsors the change, who leads it and who is on the team",
   "from": "project.sponsor and project.manager name who stands behind the change and who leads it. The team is every person named in by on a project-step of that project."
  },
  {
   "activity": "13.6.5.2",
   "item": "How each article and each version of it is identified",
   "from": "knowledge-article.id names the article, and the store numbers and keeps every version of it."
  },
  {
   "activity": "13.6.5.2",
   "item": "The record of each change: what, when, by whom and why",
   "from": "The store keeps every version of the article with who wrote it and when. The difference between two versions is what changed, and the content-review before it says why."
  },
  {
   "activity": "13.6.5.5",
   "item": "What was changed and why",
   "from": "The difference between two stored versions of the article is what changed. content-review.fixes and content-review.reason of the reading before it say why."
  },
  {
   "activity": "13.6.6.1",
   "item": "Whether it is new or a revision, and what the revision changed",
   "from": "An article with no approved version in its history is new, and any other is a revision. The difference from the last approved version is what the revision changed."
  },
  {
   "activity": "13.7.3.8",
   "item": "The gap in performance the plan closes",
   "from": "metric-reading.value for the period set beside metric.target.value, with metric.target.direction saying which way is short"
  },
  {
   "activity": "13.9.2.4",
   "item": "The calendar of safety duties and events, with who runs each and what it costs",
   "from": "obligation (title, due_date, recurrence, owner, fee), exercise (scheduled_for), training-plan (actions[].starts, actions[].provider, actions[].cost) and control (owner, tested_every), for health, safety and environment, put in order of date"
  },
  {
   "activity": "13.9.3.2",
   "item": "The injuries and illnesses behind the figures, by how serious they were",
   "from": "ehs-event: the events whose kind is injury or illness and whose happened_on falls in the period, with harm[].people added up for each harm[].level"
  },
  {
   "activity": "13.9.3.3",
   "item": "When it was last reviewed",
   "from": "The store's history of the emergency plan: the last day a person approved it or moved review_due on. Each review sets the next day, so a review that changes nothing else still leaves a dated change"
  },
  {
   "activity": "13.9.3.6",
   "item": "Who must answer it",
   "from": "service-request.service names the service asked, such as help with health and safety, and service.owner is the person or role who must answer"
  },
  {
   "activity": "13.10.2.3",
   "item": "Accidents and deaths from work in the period",
   "from": "ehs-event: the events with harm whose happened_on falls in the period, counted, and harm[].people added up where harm[].level is death"
  }
 ],
 "elsewhere": [
  {"activity": "13.3.4.6", "item": "How good quality work is noticed and rewarded", "type": "people-program", "owner": "shared"},
  {"activity": "13.4.1.3", "item": "How champions are thanked, and who takes over when one leaves", "type": "people-program", "owner": "shared"},
  {"activity": "13.4.1.12", "item": "What follows when people do their part and when they do not", "type": "people-program", "owner": "shared", "lacks": "nothing for the reward. What follows when a person does not do their part is a rule or a matter for their manager, and no reward"},
  {"activity": "13.4.2.6", "item": "What the rewards are meant to bring about", "type": "people-program", "owner": "shared"},
  {"activity": "13.4.2.6", "item": "Who can earn one and who cannot", "type": "people-program", "owner": "shared"},
  {"activity": "13.4.2.6", "item": "What somebody must do to earn one", "type": "people-program", "owner": "shared"},
  {"activity": "13.4.2.6", "item": "What is given, money or otherwise, and what each is worth", "type": "people-program", "owner": "shared", "lacks": "what each thing given is worth"},
  {"activity": "13.4.2.6", "item": "How often and when rewards are given", "type": "people-program", "owner": "shared", "lacks": "how often or when each thing is given"},
  {"activity": "13.3.4.4", "item": "The lower and upper limits each process must stay within", "type": "process-baseline", "owner": "strategy"},
  {
   "activity": "13.4.2.4",
   "item": "The key messages: what is happening, why, what is known now and what will be told later",
   "type": "employee-communication",
   "owner": "shared"
  },
  {"activity": "13.4.2.4", "item": "The schedule: each message with its date, its channel and its audience", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.4.2.4", "item": "Who writes each message and in whose name it goes out", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.4.2.4", "item": "How each message is checked to have been understood", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.4.2.8", "item": "What the holder answers for, as results and not tasks", "type": "job-description", "owner": "human-capital"},
  {"activity": "13.4.2.8", "item": "What is different from how the work was held before", "type": "job-description", "owner": "human-capital"},
  {"activity": "13.4.2.9", "item": "What each new role costs in pay", "type": "job-requisition", "owner": "human-capital"},
  {"activity": "13.4.3.3", "item": "For each person who leaves: the last day, the terms and the help they get", "type": "departure", "owner": "human-capital"},
  {"activity": "13.5.1.1", "item": "The special roles set up for knowledge and what each answers for", "type": "job-description", "owner": "human-capital"},
  {"activity": "13.5.1.2", "item": "Each role in the core group and what it answers for", "type": "job-description", "owner": "human-capital"},
  {
   "activity": "13.5.1.2",
   "item": "Each role in the operating units, and in supporting functions such as IT, and what it answers for",
   "type": "job-description",
   "owner": "human-capital"
  },
  {"activity": "13.5.1.6", "item": "The need behind the request and how the requirements were gathered", "type": "it-customer-need", "owner": "it"},
  {"activity": "13.5.1.7", "item": "The message for each audience, and the form, channel and date it goes out in", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.5.1.8", "item": "What each group is told, through which channel, how often and by whom", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.5.3.2", "item": "Each role that keeps knowledge going and what its holder answers for", "type": "job-description", "owner": "human-capital"},
  {"activity": "13.5.3.3", "item": "What staff are told about its purpose, their part and the dates", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.5.3.4", "item": "Where each requirement came from", "type": "it-customer-need", "owner": "it", "lacks": "a requirement that comes from a law or a rule and from no group. One that comes from a goal names it in requirement.derives_from"},
  {"activity": "13.5.4.2", "item": "The two or three messages each audience should remember", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.5.4.2", "item": "When, by which channel and in whose name each message goes out", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.5.4.2", "item": "Who prepares each piece, by when, and how far along it is", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.6.1.2", "item": "What each role does with content: create, review, publish, look after", "type": "job-description", "owner": "human-capital"},
  {"activity": "13.6.1.6", "item": "Each message, who hears it, by which channel and who sends it", "type": "employee-communication", "owner": "shared"},
  {"activity": "13.6.6.3", "item": "How often it is backed up and where the copy is", "type": "it-calendar-entry", "owner": "it"},
  {"activity": "13.8.2", "item": "The data it needs, where each set comes from and whether it can be had", "type": "data-source-check", "owner": "it"},
  {"activity": "13.9.3.4", "item": "Which pollutants and wastes there are and which processes make or use them", "type": "waste-stream", "owner": "assets"},
  {"activity": "13.9.3.4", "item": "What is already done to avoid, reuse, recycle or treat it", "type": "waste-stream", "owner": "assets"}
 ],
 "waits": [
  {
   "activity": "13.6.1.8",
   "item": "What people searched for, how often, and whether they found an answer",
   "why": "Nothing in the business keeps what people search for. Usage events hold the name of a capability and no words, and a support case holds only a question that reached a person. It waits for a connected search tool, whose counts would then be metric readings."
  }
 ]
};
