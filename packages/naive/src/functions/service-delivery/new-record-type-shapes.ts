// The shapes of the record types new-record-types.ts asks for, each entry in the form record-types.json takes. NOT AGREED
// YET: only new-record-types-test.ts reads this. Once a person agrees a type, its entry moves into record-types.json and
// leaves here. It is a module and not a JSON file, because every JSON file beside the code is held to be a record.

export interface Shape {
  readonly id: string;
  readonly data: string;
  readonly lifecycle: string;
  readonly required: readonly string[];
  readonly properties: Readonly<Record<string, unknown>>;
  readonly refs: readonly { readonly field: string; readonly to: string }[];
  readonly [more: string]: unknown;
}

export const SHAPES: readonly Shape[] = [
  {
    "id": "service-system",
    "title": "Service delivery system",
    "description": "What one service offer is delivered on: the tools, assets, places, suppliers and people it needs, who owns each part, whether each part is in place, and how much it can carry. A person puts it live after it was tried, and a run is only made on a live one. A new plan for an offer that is already served is a second record beside the live one, so customers are served while it is made ready.",
    "folder": "service-delivery/service-systems",
    "data": "master",
    "lifecycle": "system",
    "still_open": { "planned": ["considered"] },
    "source_role": "of-record",
    "standard": "ISO/IEC 20000-1:2018 service management system",
    "required": ["name", "offer", "parts"],
    "properties": {
      "name": { "type": "string", "description": "What people call it", "minLength": 1 },
      "offer": { "type": "string", "description": "The service offer id it delivers" },
      "parts": {
        "type": "array",
        "description": "What the offer cannot be delivered without, one line per part",
        "items": {
          "type": "object",
          "required": ["id", "needed_for", "kind"],
          "additionalProperties": false,
          "properties": {
            "id": { "type": "string", "pattern": "^[a-z0-9-]+$" },
            "needed_for": { "type": "array", "minItems": 1, "items": {"type": "string", "minLength": 1}, "description": "What the offer promises that this part is there for, each in the offer's own words" },
            "kind": { "enum": ["connection", "fixed-asset", "lease", "supplier", "role", "other"], "description": "What sort of part it is" },
            "connection": { "type": "string", "description": "The connection id, when it is a tool or an account" },
            "fixed_asset": { "type": "string", "description": "The fixed asset id, when the business owns it" },
            "lease": { "type": "string", "description": "The lease id, when it is rented" },
            "supplier": { "type": "string", "description": "The supplier id, when someone outside provides it" },
            "role": { "type": "string", "description": "The role that must be filled, when it is a person's work" },
            "other": { "type": "string", "description": "What it is, in plain words, when no record holds it yet" },
            "owner": { "type": "string", "description": "The person or role who answers for it, when it is not whoever answers for the whole system" },
            "ready_by": { "type": "string", "description": "When it must be in place", "format": "date" },
            "check": {
              "type": "object",
              "description": "The last look at whether it is in place and can be reached",
              "required": ["passed", "on"],
              "additionalProperties": false,
              "properties": {
                "passed": { "type": "boolean" },
                "on": { "type": "string", "description": "The day it was checked", "format": "date" },
                "evidence": { "type": "string", "description": "What was checked and what was seen, or the evidence record id" }
              }
            }
          }
        },
        "minItems": 1
      },
      "considered": {
        "type": "array",
        "items": { "type": "string", "minLength": 1 },
        "description": "What the business had in use when the parts were last chosen, as type/id. Code writes it, so something new is looked at once"
      },
      "capacity": {
        "type": "object",
        "description": "The most it can carry as planned. The demand it is held against is computed and never written here",
        "required": ["amount", "unit", "per"],
        "additionalProperties": false,
        "properties": {
          "amount": { "type": "number", "minimum": 0 },
          "unit": { "type": "string", "description": "What is counted, such as visits, sessions or jobs", "minLength": 1 },
          "per": { "enum": ["day", "week", "month"], "description": "The period it is counted over" },
          "limited_by": { "type": "string", "description": "The id of the part that is reached first" }
        }
      },
      "turned_down": { "type": "string", "minLength": 1, "description": "Why a person last turned the plan down, in their words" },
      "changed": { "type": "string", "minLength": 1, "description": "Why the plan was last written again and what is no longer in it, in plain words. Code writes it, and the person asked to agree reads it" },
      "gap": { "type": "string", "description": "What is known to be missing or too small, in plain words, when the plan does not cover the demand" },
      "trial": {
        "type": "object",
        "description": "The last run of the offer's own procedure on a test case, before customers depend on it",
        "required": ["on", "tried", "passed"],
        "additionalProperties": false,
        "properties": {
          "on": { "type": "string", "description": "The day it was tried", "format": "date" },
          "passed": { "type": "boolean" },
          "evidence": { "type": "string", "description": "What was seen, or the evidence record id" },
          "failed_part": { "type": "string", "description": "The id of the part that failed, when one did" },
          "tried": { "type": "string", "minLength": 1, "description": "The test case it was tried on: what was asked of the service, and what should come out" }
        }
      },
      "held_because": { "type": "string", "description": "What failed or is missing, while it is held" },
      "live_since": { "type": "string", "description": "The day a person put it live", "format": "date" },
      "replaces": { "type": "string", "description": "The service system id this one takes over from" },
      "owner": { "type": "string", "description": "The person or role who answers for the whole system" }
    },
    "refs": [
      { "field": "offer", "to": "service-offer" },
      { "field": "parts[].connection", "to": "connection" },
      { "field": "parts[].fixed_asset", "to": "fixed-asset" },
      { "field": "parts[].lease", "to": "lease" },
      { "field": "parts[].supplier", "to": "supplier" },
      { "field": "replaces", "to": "service-system" }
    ],
    "need_now": { "discovery": 0.0, "validation": 0.1, "beachhead": 0.5, "scale": 0.8, "platform": 0.8 },
    "why": "A sold service fails on the part nobody owned, so the parts are listed and tried before the first paying customer depends on them"
  },
  {
    "id": "service-run",
    "title": "Service run",
    "description": "One delivery of a service that is delivered again and again, such as a visit, a session or a job: when it is due, for which customer, on which service system, who did it, what stopped it, and why it fell short when it did. Work delivered once, with its own deliverables, is a service engagement.",
    "folder": "service-delivery/service-runs",
    "data": "transactional",
    "lifecycle": "service-run",
    "source_role": "of-record",
    "standard": "ISO/IEC 20000-1:2018 service level management; ISO 8601-1:2019 dates and times",
    "required": ["offer", "system", "customer", "due"],
    "properties": {
      "offer": { "type": "string", "description": "The service offer id it delivers" },
      "system": { "type": "string", "description": "The service system id it runs on" },
      "customer": { "type": "string", "description": "The customer id it is for" },
      "sales_order": { "type": "string", "description": "The sales order id it was sold under" },
      "due": { "type": "string", "description": "When it should start", "format": "date-time" },
      "due_end": { "type": "string", "description": "When it should be over", "format": "date-time" },
      "moved": {
        "type": "array",
        "description": "Each time it was given another time before it began",
        "items": {
          "type": "object",
          "required": ["from", "on", "asked_by"],
          "additionalProperties": false,
          "properties": {
            "from": { "type": "string", "description": "When it was due before", "format": "date-time" },
            "on": { "type": "string", "description": "The day it was moved", "format": "date" },
            "asked_by": { "enum": ["customer", "business", "supplier"], "description": "Who asked for the move" },
            "why": { "type": "string", "description": "Why it was moved" }
          }
        }
      },
      "place": { "type": "string", "description": "Where it is delivered, when that is not the customer's usual place" },
      "performers": { "type": "array", "description": "Who did it, by their id in people/people.json", "items": {"type": "string"} },
      "supplier": { "type": "string", "description": "The supplier id, when someone outside did it" },
      "started_at": { "type": "string", "description": "When it really began", "format": "date-time" },
      "ended_at": { "type": "string", "description": "When it was really over", "format": "date-time" },
      "interruptions": {
        "type": "array",
        "description": "Each time it was stopped part way",
        "items": {
          "type": "object",
          "required": ["at", "what"],
          "additionalProperties": false,
          "properties": {
            "at": { "type": "string", "description": "When it stopped", "format": "date-time" },
            "until": { "type": "string", "description": "When it went on, if it did", "format": "date-time" },
            "what": { "type": "string", "description": "What stopped it", "minLength": 1 }
          }
        }
      },
      "shortfall": {
        "type": "object",
        "description": "How it fell short of what was promised, written when it was missed, stopped or below a service level",
        "required": ["what", "caused_by"],
        "additionalProperties": false,
        "properties": {
          "what": { "type": "string", "description": "What the customer did not get", "minLength": 1 },
          "caused_by": { "enum": ["business", "customer", "supplier", "other"], "description": "Who the cause lies with. A customer who was not there is not owed a remedy" },
          "cause": { "type": "string", "description": "Why it happened, as far as it is known" },
          "service_level": { "type": "string", "description": "The service level id it fell short of" },
          "target": { "type": "string", "description": "The id of the target inside that service level" }
        }
      },
      "evidence": { "type": "string", "description": "What shows it was delivered, or the evidence record id" },
      "note": { "type": "string", "description": "Anything the next performer should know, with nothing private about the customer" },
      "steps_done": {
        "type": "array",
        "description": "The steps of the service's own procedure that were carried out on this run",
        "items": {
          "type": "object",
          "required": ["step", "done"],
          "additionalProperties": false,
          "properties": {
            "step": { "type": "string", "minLength": 1, "description": "The step, by its id in the process the offer follows, or in plain words" },
            "done": { "type": "boolean" },
            "note": { "type": "string", "minLength": 1, "description": "Why it was left out or done another way" }
          }
        }
      },
      "confirmed_by": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The party id of who said, for the customer, that they received it" },
      "confirmed_on": { "type": "string", "format": "date", "description": "The day they said so" }
    },
    "refs": [
      { "field": "offer", "to": "service-offer" },
      { "field": "system", "to": "service-system" },
      { "field": "customer", "to": "customer" },
      { "field": "sales_order", "to": "sales-order" },
      { "field": "supplier", "to": "supplier" },
      { "field": "shortfall.service_level", "to": "service-level" },
      { "field": "confirmed_by", "to": "party" }
    ],
    "need_now": { "discovery": 0.0, "validation": 0.1, "beachhead": 0.5, "scale": 0.9, "platform": 0.8 },
    "why": "Without a record of each visit or session, a missed one is only known when the customer complains, and no service level can be worked out"
  },
  {
    "id": "customer-requirement",
    "title": "Customer requirement",
    "description": "One thing a customer asks the business to meet, in clear words the customer agreed to: what is to be delivered and what is not, by when, what it must be like, whether it is a must or a wish, how it will be judged, the terms on it and what is still open. Approving it says the business has checked that it can meet it.",
    "folder": "business/customer-requirements",
    "data": "transactional",
    "lifecycle": "document",
    "person_events": ["revise"],
    "standard": "ISO 9001:2015 8.2.2 and 8.2.3 (settle what the customer requires, what they did not say and what the law asks, and check it can be met before promising it); ISO/IEC/IEEE 29148:2018 (each need is recorded with its source); APQC PCF 8.0 3.5.3.2, 5.4.1.2 and 5.4.2.1",
    "source_role": "of-record",
    "required": ["statement", "party", "strength", "origin"],
    "properties": {
      "statement": { "type": "string", "description": "What the customer needs, in one clear sentence", "minLength": 1 },
      "voice": { "type": "string", "description": "Who speaks for those who have the need, by party record id", "pattern": "^[a-z0-9-]+$" },
      "opportunity": { "type": "string", "description": "The opportunity id, when it is asked in a bid", "pattern": "^[a-z0-9-]+$" },
      "engagement": { "type": "string", "description": "The service engagement id, when work is under way", "pattern": "^[a-z0-9-]+$" },
      "kind": { "enum": ["what-it-does", "how-well", "with-what", "rule"], "description": "What sort of need it is: what the result must do, how well, with what means, or which rule it must follow" },
      "strength": { "enum": ["must", "wish"], "description": "Whether it has to be met or would be liked" },
      "origin": { "enum": ["stated", "unsaid", "law"], "description": "Whether the customer said it, left it unsaid though the use needs it, or the law asks it" },
      "source": {
        "type": "object",
        "required": ["from"],
        "additionalProperties": false,
        "description": "Where the need and its figures come from",
        "properties": {
          "from": { "type": "string", "description": "Who said it, or which document and place in it", "minLength": 1 },
          "interaction": { "type": "string", "description": "The interaction id in which it was said", "pattern": "^[a-z0-9-]+$" },
          "document": { "type": "string", "description": "The artifact id of the customer's paper", "pattern": "^[a-z0-9-]+$" },
          "number": { "type": "string", "minLength": 1, "description": "The number the need has in the customer's own paper, such as 4.2.1" },
          "on": { "type": "string", "description": "The day it was said or received", "format": "date" }
        }
      },
      "delivers": {
        "type": "object",
        "required": ["includes"],
        "additionalProperties": false,
        "description": "What is to be delivered to meet it",
        "properties": {
          "type": { "enum": ["goods", "service", "both"], "description": "What is delivered" },
          "includes": {
            "type": "array",
            "description": "What is to be delivered, and how much of it",
            "items": {
              "type": "object",
              "required": ["what"],
              "additionalProperties": false,
              "properties": {
                "what": { "type": "string", "minLength": 1, "description": "One thing to be delivered" },
                "quantity": { "type": "number", "minimum": 0 },
                "unit": { "type": "string", "minLength": 1, "description": "What the quantity counts, such as sessions or pages" }
              }
            }
          },
          "leaves_out": { "type": "array", "description": "What is not to be delivered", "items": {"type": "string", "description": "One thing left out", "minLength": 1} }
        }
      },
      "qualities": {
        "type": "array",
        "description": "What it must be like",
        "items": {
          "type": "object",
          "required": ["what"],
          "additionalProperties": false,
          "properties": {
            "what": { "type": "string", "description": "One quality, such as size, speed or finish", "minLength": 1 },
            "figure": { "type": "number", "description": "The figure to meet, where there is one" },
            "unit": { "type": "string", "description": "What the figure counts", "minLength": 1 },
            "line": { "enum": ["at-least", "at-most", "exactly"], "description": "On which side of the figure it must be" }
          }
        }
      },
      "due": { "type": "string", "description": "The day by which it is needed", "format": "date" },
      "steps": {
        "type": "array",
        "description": "What is needed on the way there",
        "items": {
          "type": "object",
          "required": ["what", "due"],
          "additionalProperties": false,
          "properties": { "what": {"type": "string", "description": "One step or part", "minLength": 1}, "due": {"type": "string", "description": "The day by which it is needed", "format": "date"} }
        }
      },
      "met_when": { "type": "string", "description": "What would show both sides that it is met", "minLength": 1 },
      "judged_by": {
        "type": "object",
        "required": ["how"],
        "additionalProperties": false,
        "description": "How the customer weighs this need when they judge the bids",
        "properties": {
          "how": { "type": "string", "description": "What they will look at", "minLength": 1 },
          "weight_percent": { "type": "number", "description": "Its share of the judgment, when the customer gave one", "minimum": 0, "maximum": 100 }
        }
      },
      "terms": { "type": "array", "description": "The terms, conditions and special needs that come with it", "items": {"type": "string", "description": "One term", "minLength": 1} },
      "questions": {
        "type": "array",
        "description": "What was unclear, and what the customer answered",
        "items": {
          "type": "object",
          "required": ["question"],
          "additionalProperties": false,
          "properties": {
            "question": { "type": "string", "description": "What was asked", "minLength": 1 },
            "asked_on": { "type": "string", "description": "The day it was asked", "format": "date" },
            "answer": { "type": "string", "description": "What the customer answered; without one it is still open", "minLength": 1 },
            "answered_on": { "type": "string", "description": "The day they answered", "format": "date" },
            "interaction": { "type": "string", "description": "The interaction id of the answer", "pattern": "^[a-z0-9-]+$" }
          }
        }
      },
      "rewordings": {
        "type": "array",
        "description": "How the wording changed since it was first asked",
        "items": {
          "type": "object",
          "required": ["was", "on"],
          "additionalProperties": false,
          "properties": {
            "was": { "type": "string", "description": "The wording before", "minLength": 1 },
            "on": { "type": "string", "description": "The day it was changed", "format": "date" },
            "why": { "type": "string", "description": "What was made clearer or settled", "minLength": 1 }
          }
        }
      },
      "agreed": {
        "type": "object",
        "required": ["on"],
        "additionalProperties": false,
        "description": "That the customer agrees with this wording",
        "properties": {
          "on": { "type": "string", "description": "The day they agreed", "format": "date" },
          "by": { "type": "string", "description": "Who agreed, by party record id", "pattern": "^[a-z0-9-]+$" },
          "interaction": { "type": "string", "description": "The interaction id in which they agreed", "pattern": "^[a-z0-9-]+$" }
        }
      },
      "replaces": { "type": "string", "description": "The customer requirement id this one takes the place of; that one is then superseded", "pattern": "^[a-z0-9-]+$" },
      "party": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The party id of the customer whose need it is, before or after they buy" },
      "starts": { "type": "string", "format": "date", "description": "The day the customer wants the work to begin" },
      "budget": {
        "type": "object",
        "required": ["value", "currency"],
        "additionalProperties": false,
        "description": "What the customer can spend on it, when they said",
        "properties": { "value": {"type": "number", "minimum": 0}, "currency": {"type": "string", "pattern": "^[A-Z]{3}$"} }
      },
      "worth": {
        "type": "object",
        "required": ["statement"],
        "additionalProperties": false,
        "description": "What the need costs the customer today, or what meeting it is worth to them",
        "properties": {
          "statement": { "type": "string", "minLength": 1, "description": "In the customer's own words" },
          "amount": {
            "type": "object",
            "required": ["value", "currency"],
            "additionalProperties": false,
            "description": "The sum, when there is one",
            "properties": { "value": {"type": "number", "minimum": 0}, "currency": {"type": "string", "pattern": "^[A-Z]{3}$"} }
          }
        }
      },
      "objective": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The id of the objective on the service engagement that this need serves" }
    },
    "refs": [
      { "field": "voice", "to": "party" },
      { "field": "opportunity", "to": "opportunity" },
      { "field": "engagement", "to": "service-engagement" },
      { "field": "source.interaction", "to": "interaction" },
      { "field": "source.document", "to": "artifact" },
      { "field": "questions[].interaction", "to": "interaction" },
      { "field": "agreed.by", "to": "party" },
      { "field": "agreed.interaction", "to": "interaction" },
      { "field": "replaces", "to": "customer-requirement" },
      { "field": "party", "to": "party" }
    ],
    "need_now": { "discovery": 0.1, "validation": 0.3, "beachhead": 0.6, "scale": 0.7, "platform": 0.7 },
    "why": "Before a business promises one customer something made for them, both sides must mean the same thing by it and know how it will be judged"
  },
  {
    "id": "service-solution",
    "title": "Service solution",
    "description": "One version of the solution worked out for one customer, or for the business's own staff when the customer is inside: what it must work within, what it does and does not do, its parts and how far each has come, the steps, cost, people and time it takes, and what fell short and is to be changed. A new version replaces the old one.",
    "folder": "business/service-solutions",
    "data": "transactional",
    "lifecycle": "document",
    "person_events": ["submit", "revise"],
    "standard": "ISO/IEC 20000-1:2018 (a new or changed service is planned and designed from its requirements); ISO/IEC/IEEE 29148:2018 (the setting a solution works in and its limits); ISO 9001:2015 6.2.2, 8.3.6 and 10 (a plan, a change to a design, and correcting what fell short); APQC PCF 8.0 3.5.3.7, 5.4.2, 8.5.4.1.2 and 8.5.5.1.2",
    "source_role": "of-record",
    "required": ["title", "version", "does"],
    "properties": {
      "title": { "type": "string", "description": "What the solution is called", "minLength": 1 },
      "version": { "type": "integer", "description": "Which version this is, counted from 1", "minimum": 1 },
      "replaces": { "type": "string", "description": "The service solution id of the version it replaces", "pattern": "^[a-z0-9-]+$" },
      "opportunity": { "type": "string", "description": "The opportunity id, when it is worked out for a bid", "pattern": "^[a-z0-9-]+$" },
      "engagement": { "type": "string", "description": "The service engagement id it is delivered in", "pattern": "^[a-z0-9-]+$" },
      "meets": {
        "type": "array",
        "description": "Which needs it answers",
        "items": {
          "type": "object",
          "required": ["requirement"],
          "additionalProperties": false,
          "properties": {
            "requirement": { "type": "string", "description": "The customer requirement id", "pattern": "^[a-z0-9-]+$" },
            "how": { "type": "string", "description": "What in the solution answers it", "minLength": 1 },
            "deliverable": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The id of the deliverable on the service engagement that answers the need" },
            "met": { "enum": ["yes", "partly", "no"], "description": "Whether the solution as designed meets the need. A need with no answer has not been judged" }
          }
        }
      },
      "today": { "type": "string", "description": "Where things stand now, and why that is not good enough", "minLength": 1 },
      "setting": {
        "type": "array",
        "description": "What it must work within",
        "items": {
          "type": "object",
          "required": ["kind", "what"],
          "additionalProperties": false,
          "properties": {
            "kind": { "enum": ["place", "people", "system", "rule"], "description": "What sort of thing it is" },
            "what": { "type": "string", "description": "The place, people, system or rule, and what it asks of the solution", "minLength": 1 },
            "obligation": { "type": "string", "description": "The obligation id, when it is a legal rule", "pattern": "^[a-z0-9-]+$" },
            "passes": { "type": "string", "minLength": 1, "description": "What passes between it and the solution, when it is a system of the customer's" }
          }
        }
      },
      "does": { "type": "array", "description": "What the solution does, and the work, places and people it covers", "items": {"type": "string", "description": "One thing it does", "minLength": 1} },
      "does_not": { "type": "array", "description": "What it does not do or leaves out", "items": {"type": "string", "description": "One thing left out", "minLength": 1} },
      "parts": {
        "type": "array",
        "description": "What it is made of",
        "items": {
          "type": "object",
          "required": ["id", "name", "got"],
          "additionalProperties": false,
          "properties": {
            "id": { "type": "string", "description": "A short name for the part", "pattern": "^[a-z0-9-]+$" },
            "name": { "type": "string", "description": "What the part is", "minLength": 1 },
            "kind": { "enum": ["process", "software", "equipment", "document", "people", "other"], "description": "What sort of part it is" },
            "got": { "enum": ["built", "bought", "in-hand"], "description": "Whether it is made, bought or already there" },
            "joins": { "type": "string", "description": "How it fits with the other parts, and what passes between them", "minLength": 1 },
            "needed_by": { "type": "string", "description": "The day by which it is needed", "format": "date" },
            "started_on": { "type": "string", "format": "date", "description": "The day work on it began, once it has" },
            "ready_on": { "type": "string", "format": "date", "description": "The day it was ready, once it is" },
            "process": { "type": "string", "description": "The process id that says how the work runs, when the part is a process", "pattern": "^[a-z0-9-]+$" },
            "configuration_item": { "type": "string", "description": "The configuration item id, once an IT part exists", "pattern": "^[a-z0-9-]+$" },
            "does": { "type": "string", "minLength": 1, "description": "What this part does" },
            "deliverable": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The id of the deliverable on the service engagement that it belongs to" },
            "why": { "type": "string", "minLength": 1, "description": "Why it is made, bought or taken from what is in hand" },
            "requisition": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The requisition id that asks for it, when it is bought. The order and its price are reached through it" },
            "handoff": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The handoff id of the work that makes it, when it is made" }
          }
        }
      },
      "approach": {
        "type": "object", "required": ["how", "suits"], "additionalProperties": false,
        "description": "The way the work will be done",
        "properties": { "how": { "type": "string", "minLength": 1, "description": "The way, in a few sentences" }, "suits": { "type": "string", "minLength": 1, "description": "Why it suits this customer's job" } }
      },
      "hands_over": {
        "type": "array",
        "description": "What the customer receives. Once there is an engagement, each becomes a deliverable on it",
        "items": {
          "type": "object", "required": ["id", "what", "approves"], "additionalProperties": false,
          "properties": {
            "id": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "A short name for it" },
            "what": { "type": "string", "minLength": 1, "description": "What they receive" },
            "approves": { "type": "boolean", "description": "Whether the customer has to approve it" }
          }
        }
      },
      "steps": {
        "type": "array",
        "description": "How it is put in place, or how the old gives way to the new",
        "items": {
          "type": "object",
          "required": ["id", "what"],
          "additionalProperties": false,
          "properties": {
            "id": { "type": "string", "description": "A short name for the step", "pattern": "^[a-z0-9-]+$" },
            "what": { "type": "string", "description": "What is done", "minLength": 1 },
            "role": { "type": "string", "description": "The role id that does it", "pattern": "^[a-z0-9-]+$" },
            "person": { "type": "string", "description": "Who does it, by people record id", "pattern": "^[a-z0-9-]+$" },
            "skill": { "type": "string", "description": "The skill id it takes", "pattern": "^[a-z0-9-]+$" },
            "due": { "type": "string", "description": "By when", "format": "date" },
            "after": { "type": "array", "description": "The steps that must be finished first", "items": {"type": "string", "description": "A step id of this solution", "pattern": "^[a-z0-9-]+$"} },
            "done_on": { "type": "string", "description": "The day it was done", "format": "date" },
            "days": { "type": "number", "minimum": 0, "description": "How many days it takes" },
            "deliverable": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The id of the deliverable on the service engagement that the step belongs to" }
          }
        }
      },
      "takes": {
        "type": "object",
        "required": [],
        "additionalProperties": false,
        "description": "What it takes",
        "properties": {
          "cost": {
            "type": "object",
            "required": ["value", "currency"],
            "additionalProperties": false,
            "description": "What it is expected to cost",
            "properties": { "value": {"type": "number"}, "currency": {"type": "string", "pattern": "^[A-Z]{3}$"} }
          },
          "people": {
            "type": "array",
            "description": "The people it takes",
            "items": {
              "type": "object",
              "required": ["role", "count"],
              "additionalProperties": false,
              "properties": {
                "role": { "type": "string", "description": "The role id", "pattern": "^[a-z0-9-]+$" },
                "count": { "type": "number", "description": "How many people", "minimum": 0 },
                "days": { "type": "number", "description": "How many days of work from them all", "minimum": 0 },
                "skill": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The skill id the work takes" },
                "hours": { "type": "number", "minimum": 0, "description": "How many hours of work from them all" },
                "spread": {
                  "type": "array",
                  "description": "The hours by week or by month, in order",
                  "items": {
                    "type": "object", "required": ["starts", "per", "hours"], "additionalProperties": false,
                    "properties": { "starts": { "type": "string", "format": "date", "description": "The first day of the week or month" }, "per": { "enum": ["week", "month"] }, "hours": { "type": "number", "minimum": 0 } }
                  }
                }
              }
            }
          },
          "tools": { "type": "array", "description": "The tools and systems it uses", "items": {"type": "string", "description": "One tool or system", "minLength": 1} },
          "suppliers": { "type": "array", "description": "The suppliers it relies on", "items": {"type": "string", "description": "A supplier id", "pattern": "^[a-z0-9-]+$"} },
          "days": { "type": "integer", "description": "How many days it takes from start to finish", "minimum": 0 },
          "agreed": {
            "type": "array",
            "description": "Who agreed that these people and this time can be promised",
            "items": {
              "type": "object", "required": ["by", "on"], "additionalProperties": false,
              "properties": { "by": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The people record id of who agreed" }, "on": { "type": "string", "format": "date" } }
            }
          }
        }
      },
      "assumptions": {
        "type": "array",
        "description": "What it takes for granted, the staffing included",
        "items": {
          "type": "object",
          "required": ["what"],
          "additionalProperties": false,
          "properties": {
            "what": { "type": "string", "description": "What is assumed", "minLength": 1 },
            "sign": { "type": "string", "description": "What would show that it is no longer true", "minLength": 1 },
            "owner": { "type": "string", "description": "Who changes the plan then, by people record id", "pattern": "^[a-z0-9-]+$" },
            "if_wrong": { "type": "string", "minLength": 1, "description": "What changes if it proves wrong" },
            "objective": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The id of the objective on the service engagement that rests on it" }
          }
        }
      },
      "previews": {
        "type": "array",
        "description": "What lets people see it before they have it",
        "items": {
          "type": "object",
          "required": ["kind", "what"],
          "additionalProperties": false,
          "properties": {
            "kind": { "enum": ["name", "sample", "written-promise", "demonstration"], "description": "What sort of preview it is" },
            "what": { "type": "string", "description": "What they are shown", "minLength": 1 },
            "artifact": { "type": "string", "description": "The artifact id of what they are shown", "pattern": "^[a-z0-9-]+$" }
          }
        }
      },
      "shortfalls": {
        "type": "array",
        "description": "What falls short in it, and what should be different",
        "items": {
          "type": "object",
          "required": ["id", "short"],
          "additionalProperties": false,
          "properties": {
            "id": { "type": "string", "description": "A short name for it", "pattern": "^[a-z0-9-]+$" },
            "short": { "type": "string", "description": "What falls short, or what a new choice asks", "minLength": 1 },
            "evidence": { "type": "string", "description": "The evidence id that shows it", "pattern": "^[a-z0-9-]+$" },
            "touches": { "enum": ["people", "skills", "policy", "technology", "market", "solution"], "description": "Which part of the business or the solution must change" },
            "from": { "type": "string", "description": "How it is now", "minLength": 1 },
            "to": { "type": "string", "description": "How it should be", "minLength": 1 },
            "rank": { "type": "integer", "description": "Its place in the order, 1 being first", "minimum": 1 },
            "why_then": { "type": "string", "description": "Why it comes at that place", "minLength": 1 },
            "owner": { "type": "string", "description": "Who takes it on, by people record id", "pattern": "^[a-z0-9-]+$" },
            "decision": { "type": "string", "description": "The decision record id of the person who agreed to the change", "pattern": "^[a-z0-9-]+$" },
            "answer": { "type": "string", "minLength": 1, "description": "What was done about it" },
            "closed_on": { "type": "string", "format": "date", "description": "The day it was settled" }
          }
        }
      },
      "party": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The party id of the customer it is for; left out when it serves the business's own staff" },
      "scenarios": {
        "type": "array",
        "description": "How it works in use, one short walk-through each",
        "items": {
          "type": "object",
          "required": ["id", "when", "goes"],
          "additionalProperties": false,
          "properties": {
            "id": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "A short name for it" },
            "when": { "enum": ["normal", "failure"], "description": "Whether it is an ordinary day or one on which something fails" },
            "goes": { "type": "string", "minLength": 1, "description": "What happens, from the first act to the end" }
          }
        }
      },
      "rests_on": {
        "type": "array",
        "description": "What the judgment that it meets the needs rests on",
        "items": {
          "type": "object",
          "required": ["kind", "shows"],
          "additionalProperties": false,
          "properties": {
            "kind": { "enum": ["calculation", "prototype", "trial", "experience"] },
            "shows": { "type": "string", "minLength": 1, "description": "What it showed" },
            "artifact": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$", "description": "The artifact id of the calculation, the prototype or the result" }
          }
        }
      }
    },
    "refs": [
      { "field": "replaces", "to": "service-solution" },
      { "field": "opportunity", "to": "opportunity" },
      { "field": "engagement", "to": "service-engagement" },
      { "field": "meets[].requirement", "to": "customer-requirement" },
      { "field": "setting[].obligation", "to": "obligation" },
      { "field": "parts[].process", "to": "process" },
      { "field": "parts[].configuration_item", "to": "configuration-item" },
      { "field": "steps[].role", "to": "role" },
      { "field": "steps[].person", "to": "people" },
      { "field": "steps[].skill", "to": "skill" },
      { "field": "takes.people[].role", "to": "role" },
      { "field": "takes.agreed[].by", "to": "people" },
      { "field": "takes.suppliers[]", "to": "supplier" },
      { "field": "assumptions[].owner", "to": "people" },
      { "field": "previews[].artifact", "to": "artifact" },
      { "field": "shortfalls[].evidence", "to": "evidence" },
      { "field": "shortfalls[].owner", "to": "people" },
      { "field": "shortfalls[].decision", "to": "decision-record" },
      { "field": "party", "to": "party" },
      { "field": "parts[].requisition", "to": "requisition" },
      { "field": "parts[].handoff", "to": "handoff" },
      { "field": "rests_on[].artifact", "to": "artifact" },
      { "field": "takes.people[].skill", "to": "skill" }
    ],
    "need_now": { "discovery": 0, "validation": 0.2, "beachhead": 0.5, "scale": 0.6, "platform": 0.7 },
    "why": "When each customer gets something worked out for them, the people who price, build and check it need one agreed account of what it is and what it takes"
  }
];
