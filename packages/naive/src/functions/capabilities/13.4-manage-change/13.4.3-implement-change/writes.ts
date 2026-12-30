// What the silent activities of 13.4.3 "Implement change" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.4.3.1": {
    leaves: "Each person the change cannot do without has said what they will do for it and on which day they said so, and somebody keeps talking to them.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "modify", one: "one entry for each person or group whose backing the change needs, not for everyone it touches",
        fields: {
          role: { asked: "What does the change need this person for: to say yes, to use it, or to bring others along?" },
          attitude: { asked: "Where do they stand today, judged by what they have done and not by what you hope?" },
          sensitivities: { asked: "What worries them about it, in their own words?" },
          attitude_needed: { computed: ["project-stakeholder-register.influence"], by: "supporter when their influence is high, and neutral for everyone else" },
          channel: { asked: "How do you usually reach them?" },
          owner: { asked: "Who do they trust, and will that person do the talking?" },
          frequency: { computed: ["project-stakeholder-register.influence"], by: "the word weekly when their influence is high, and the words at each milestone for everyone else" },
          agreed: { asked: "What have they said they will do, in a talk with them, and on what day?" },
        },
        example: {
          role: "The people who have to use the new page",
          attitude: "sceptic",
          sensitivities: ["Test value: they fear being blamed when the page shows a wrong time"],
          attitude_needed: "supporter",
          channel: "the Friday meeting",
          owner: "test-operations",
          frequency: "weekly",
          agreed: [{ what: "Book every new client on the page from February 1", on: "2026-01-02" }],
        },
        closes: [2, 3, 4, 6, 7],
      },
    ],
    reads: [
      {
        record: Project, for: "what people are asked to back and why it is needed", needed: true,
        missing: { wait: "Nobody can promise to back something that is not written down. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", problem: "Test value: one call in five is missed" },
        poor: { when: "the change is on hold", like: { status: "on-hold" }, then: { wait: "A promise asked for now would be stale when work starts again. It opens when the change is taken up." } },
        changed: { mark: "Each promise is marked when the change grows or its reason is different, because people said yes to something else." },
        taken_back: { mark: "Every promise is marked as no longer owed, and each person who gave one is told." },
      },
      {
        record: ProjectStakeholderRegister, for: "who the change touches and how far each can help or stop it", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has listed who the change touches." },
        good: { id: "test-front-desk", name: "Test front desk", interest: "Test value: fewer calls", influence: "high", project: "test-new-booking" },
        poor: { when: "nobody on the list can do much to help or stop it", like: { influence: "low" }, then: { ask: "Whose no would end this change? They are not on the list yet." } },
        changed: { propose_again: "Somebody who gains more say is talked to again. What they agreed before stays as they said it, with its date." },
        taken_back: { mark: "What that person agreed to is marked, so that somebody else is asked to do it." },
      },
    ],
    tries: [
      {
        when: "the group can help or stop it only in part", reads: { "project-stakeholder-register": { influence: "medium" } },
        leaves: [{ write: 0, is: { attitude_needed: "neutral", frequency: "at each milestone" } }],
      },
    ],
    left: [
      { contents: [1], why: "The record of the change says what follows if nothing is done, and the activity that finds the need for the change writes it there." },
      { contents: [5], why: "What each group stands to gain or lose is on its entry already, written by the activity that listed who the change touches. This activity reads it there." },
    ],
  },
  "13.4.3.2": {
    leaves: "The draft of the new way of working is finished, so that people could work by it, one measure says how well it must do, and any change to a system is asked for.",
    writes: [
      {
        record: Process, act: "modify", one: "each draft 13.4.1.7 made, finished here and still a draft. No second one is made, and the old way stays in use until people have moved over",
        fields: {
          name: { written: ["process.name", "project.name"], saying: "the work in a few words, so that staff can tell it from the old one" },
          purpose: { written: ["process.purpose", "project.purpose"], saying: "what it must achieve and for whom" },
          customers: { computed: ["process.replaces", "process.customers"], by: "the customers of the process it replaces" },
          trigger: { written: ["process.trigger", "project.deliverables"], saying: "what starts it now" },
          inputs: { written: ["process.inputs", "process.steps"], saying: "what it takes in, without anything the new steps no longer use" },
          steps: { written: ["process.steps", "project.problem", "project.deliverables", "connection.title"], saying: "the drafted steps worked back from the result, each with who does it and the system it relies on, a check where a mistake would reach the customer, and no step kept only because it was there" },
          governed_by: { computed: ["process.replaces", "process.governed_by"], by: "every rule the process it replaces must follow" },
        },
        example: {
          name: "Test booking clients online", purpose: "Test value: every client has a time without having to call", customers: ["Clients"],
          trigger: "A client opens the booking page", inputs: ["The free times"],
          steps: [{ id: "choose", do: "Choose a free time on the page", by: "the client", uses: ["test-booking-page"] }, { id: "check", do: "Look over tomorrow's times for clashes", by: "test-assistant", uses: ["test-booking-page"], control_point: true }],
          governed_by: ["legal/policies/test-client-details"],
        },
        closes: [1, 3, 4, 5, 6],
      },
      {
        record: Metric, act: "create", one: "the one measure that says whether the new process does its job. How many people use it is another question, and 13.4.2.7 measures that",
        fields: {
          id: { computed: ["process.id"], by: "the words does-its-job, then the id of the new process" },
          name: { written: ["process.name", "project.problem"], saying: "what is counted, in a few words" },
          information_need: { written: ["project.problem", "process.purpose"], saying: "whether the new way does better on what was wrong" },
          kind: { set: "indicator" },
          entity: { computed: ["process.id"], by: "the id of the new process" },
          attribute: { asked: "What one thing would show that the new way works better?" },
          unit: { asked: "Is that a number, days, a percentage or money?" },
          target: { asked: "What figure is good enough, and is more or less better?" },
          frequency: { asked: "How often would you act on it?" },
          owner: { asked: "Who reads it and answers for it?" },
        },
        example: {
          id: "does-its-job-test-booking-clients-next", name: "Test missed bookings", information_need: "Test value: do fewer clients give up before they have a time?", kind: "indicator", entity: "test-booking-clients-next",
          attribute: "clients who tried to book and did not get a time", unit: "clients", target: { value: 2, direction: "down" }, frequency: "monthly", owner: "test-operations",
        },
        closes: [8],
      },
      asks({
        from: "13.4.3.2", wants: ChangeRequest, subject: "new-way-of-working", of: { field: "process.id", id: "test-booking-clients-next" }, closes: [7], drawn: ["process.steps", "project.deliverables", "project.starts", "connection.title"], basis: ["process/test-booking-clients-next", "project/test-new-booking", "connection/test-booking-page"],
        only_when: "a step of the draft uses an outside system that is on record", due: { in_order: true, by: "rule" },
        saying: "what has to change in which system, who gets it first, what would make you stop, and how to go back to the old way",
        about: "Test value: turn on client booking on the test booking page. The founder tries it first, then five clients, then all. If two clients get the same time, turn it off and take calls again.",
      }),
    ],
    reads: [
      {
        record: Process, for: "the first draft of the new way, and the process it replaces, whose customers and rules it takes over", needed: true,
        missing: { wait: "There is no draft to finish. It opens once 13.4.1.7 has made one from the way the work is done today." },
        good: { id: "test-booking-clients-next", name: "Test booking clients", purpose: "Test value: every client has a time", owner: "test-operations", trigger: "A client calls", outputs: ["A booked time"], steps: [{ id: "choose", do: "Choose a free time on the page", by: "the client", uses: ["test-booking-page"] }], status: "draft", replaces: "test-booking-clients", change_note: "Test value: clients choose their own time and nobody has to answer the phone" },
        also: [
          { id: "test-booking-clients", name: "Test booking clients today", purpose: "Test value: every client has a time", owner: "test-operations", trigger: "A client calls", customers: ["Clients"], governed_by: ["legal/policies/test-client-details"], status: "active" },
          { id: "test-booking-visits", name: "Test booking visits today", purpose: "Test value: every visitor has a time", owner: "test-operations", trigger: "A visitor calls", customers: ["Visitors"], governed_by: ["legal/policies/test-visitor-details"], status: "active" },
        ],
        poor: { when: "the draft has no steps", like: { steps: [] }, then: { wait: "There is nothing to check or to tie to a system. It opens once 13.4.1.7 has written the first steps." } },
        changed: { mark: "The draft is marked when the way in use today gains a rule or serves somebody new, because the new way must do so too. A step a person changed in the draft is kept." },
        taken_back: { mark: "The measure and the system request are marked, because the way of working they were made for is not coming." },
      },
      {
        record: Project, for: "what the change must produce, what was wrong before, and whether it was agreed", needed: true,
        missing: { wait: "It opens once there is a change, because work is not redesigned without a reason." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", problem: "Test value: one call in five is missed", starts: "2026-02-01", deliverables: ["A booking page staff and clients use"] },
        poor: { when: "nobody has agreed to it yet", like: { status: "proposed" }, then: { wait: "Work that people rely on is not redesigned before the change is agreed." } },
        changed: { propose_again: "A new result means new steps. The draft is changed again and put to its owner, and the way in use today goes on." },
        taken_back: { mark: "The new process is marked not to be used, and whoever has the system request is told to stop." },
      },
      {
        record: Connection, for: "the outside systems in use today that a step may rely on", needed: false,
        missing: { go_on: "The steps name each system in plain words, and no system request is made, because none is on record.", leaves: [
          { write: 0, is: { steps: [{ id: "choose", do: "Choose a free time on the booking page", by: "the client" }, { id: "check", do: "Look over tomorrow's times for clashes", by: "test-assistant", control_point: true }] } },
          { write: 2, not_written: true },
        ] },
        good: { id: "test-booking-page", title: "Test booking page", cluster: "scheduling", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [], external_id: { field: "id", last_synced: null, provenance: true }, actions: [], idempotency: { key: "id", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "Test value" } }, exit: { deletion: "Test value", export: "Test value", disconnect: "Test value" }, failure: { stale: [], blocks: [], degrades: [] } },
        poor: { when: "it is failing", like: { status: "failing" }, then: { go_on: "The step that relies on it says what to do by hand, and the system request asks for it to be mended first.", leaves: [
          { write: 0, is: { steps: [{ id: "choose", do: "Choose a free time on the page, or call when the page is down", by: "the client", uses: ["test-booking-page"] }, { id: "check", do: "Look over tomorrow's times for clashes", by: "test-assistant", uses: ["test-booking-page"], control_point: true }] } },
          { write: 2, is: { about: "Test value: mend the test booking page first, because it is failing. Then turn on client booking. The founder tries it first, then five clients, then all. If two clients get the same time, turn it off and take calls again." } },
        ] } },
        changed: { mark: "The steps that use it are marked when it stops doing what they count on." },
        taken_back: { mark: "The steps that use it are marked, because they cannot be done as written." },
      },
    ],
    tries: [
      {
        when: "the draft takes over from another process, for another change", reads: { process: { id: "test-booking-visits-next", replaces: "test-booking-visits" }, project: { id: "test-new-visits" } },
        leaves: [
          { write: 0, is: { customers: ["Visitors"], governed_by: ["legal/policies/test-visitor-details"] } },
          { write: 1, is: { id: "does-its-job-test-booking-visits-next", entity: "test-booking-visits-next" } },
          { write: 2, is: { id: "wants-change-request--change-request--new-way-of-working-test-booking-visits-next", basis: ["process/test-booking-visits-next", "project/test-new-visits", "connection/test-booking-page"] } },
        ],
      },
      {
        when: "no step of the draft uses an outside system", reads: { process: { steps: [{ id: "choose", do: "Choose a free time on a page we make ourselves", by: "the client" }] } },
        leaves: [
          { write: 0, is: { steps: [{ id: "choose", do: "Choose a free time on a page we make ourselves", by: "the client" }, { id: "check", do: "Look over tomorrow's times for clashes", by: "test-assistant", control_point: true }] } },
          { write: 2, not_written: true },
        ],
      },
    ],
    left: [{ contents: [2], why: "13.4.1.7 wrote on the draft which process it replaces. This activity reads it there and does not change it." }],
  },
  "13.4.3.3": {
    leaves: "It is decided which jobs move or end and why, and when any does, the dates, the legal notice, a fair way to choose and the training are seen to before anyone's job changes.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the jobs a change moves or ends. It speaks of jobs, not of what is said to each person",
        fields: {
          id: { computed: ["project.id"], by: "the words jobs-that-change, then the change" },
          question: { set: "Which jobs move or end because of this change, and why?" },
          options: { written: ["project.deliverables", "project.problem", "people.people[].role", "team-plan.roles"], saying: "ways to do the new work, with keeping everyone in a changed job always among them" },
          answer: { asked: "Which way do you choose, and have you spoken to a lawyer if any job ends?" },
          reasons: { asked: "Why is this needed, and what else did you consider before ending a job?" },
          decided_by: { asked: "Who decides this?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "jobs-that-change-test-new-booking", question: "Which jobs move or end because of this change, and why?",
          options: ["The assistant becomes the test booking lead and looks after the page", "The assistant's job stays, with fewer hours", "The assistant's job ends"],
          answer: "The assistant becomes the test booking lead and looks after the page", reasons: [{ claim: "Test value: the page needs someone every day, and the assistant knows the clients", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [1],
      },
      {
        record: Project, act: "modify", one: "the project that is the change, with the dates people's jobs hang on",
        only_when: "a person says that a job moves or ends, and gives the dates", due: { in_order: true, by: "person" },
        fields: {
          milestones: { asked: "On which day is everyone told, when do talks end, and when does each new job start or old one stop?" },
        },
        example: {
          milestones: [{ id: "people-told", name: "Each person hears it in a talk of their own", due: "2026-01-12" }, { id: "talks-end", name: "Everyone has asked their questions and had an answer", due: "2026-01-26" }, { id: "new-jobs-start", name: "The changed job starts", due: "2026-02-16" }],
        },
        closes: [7],
      },
      asks({
        from: "13.4.3.3", wants: Obligation, subject: "jobs-that-change", of: { field: "project.id", id: "test-new-booking" }, closes: [6], drawn: ["people.people[].role", "project.starts"], basis: ["people/people", "project/test-new-booking"],
        only_when: "somebody holds a role that is not among the roles of the team plan, or there is no team plan", due: { in_order: true, by: "rule" },
        saying: "which duties to consult people, give notice or pay them the law and their contracts set here, and the last day for each, to be answered before anyone is told",
        about: "Test value: one job changes and none ends. Must the assistant agree to the new duties in writing, and how long before February 16?",
      }),
      asks({
        from: "13.4.3.3", wants: Policy, subject: "choosing-who-takes-a-new-job", closes: [3], drawn: ["people.people[].role", "team-plan.roles"], basis: ["people/people", "team-plan/team-plan"],
        only_when: "more than one person works here, so that one could be chosen over another", due: { in_order: true, by: "rule" },
        saying: "the rules for choosing who takes a new job, written before any name is considered and the same for everyone",
        about: "Test value: the person whose work moves is offered the new job first. If two want to be the test booking lead, what counts is what they can do, not how long they have been here.",
      }),
      asks({
        from: "13.4.3.3", wants: TrainingPlan, subject: "jobs-that-change", of: { field: "project.id", id: "test-new-booking" }, closes: [4], drawn: ["people.people[].skills", "people.people[].role", "team-plan.roles", "project.starts"], basis: ["people/people", "team-plan/team-plan", "project/test-new-booking"],
        only_when: "the team plan has an open role for a person, which somebody here would have to learn", due: { in_order: true, by: "rule" },
        saying: "what each person who moves must learn for the new job, by the day the change starts, with somebody to ask in the first weeks",
        about: "Test value: the assistant learns to set and block times on the page by February 1, and sits with operations for the first two weeks.",
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the record of the change, with each role it alters or ends. It names roles and never the person who holds one",
        only_when: "there is a record of the change that was not called off, and a person says that a role moves or ends", due: { in_order: true, by: "person" },
        fields: {
          roles: { asked: "Which roles does this change alter or end, and what does each become?" },
        },
        example: { roles: [{ role: "assistant", becomes: "test booking lead" }] },
        closes: [],
      },
    ],
    reads: [
      {
        record: People, for: "who works here, in which role, and what each can do", needed: true,
        missing: { wait: "It opens once the people of the business are listed, because no job may be moved without knowing whose it is." },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-assistant", name: "Test assistant", role: "assistant", skills: ["Test value: talking to clients"] }, { id: "test-operations", name: "Test operations lead", role: "operations", skills: ["Test value: running the week"] }] },
        poor: { when: "it says one person runs the whole business", like: { mode: "solo" }, then: { ask: "Does anyone else do work for you whose job this would change, paid or not?" } },
        changed: { mark: "The decision is marked when somebody joins, leaves or changes role. It may now fall on a person it was not made for." },
        taken_back: { mark: "The decision is marked and nobody is told anything until a person has checked who works here." },
      },
      {
        record: Project, for: "what the change produces, why it is needed and when it starts", needed: true,
        missing: { wait: "Jobs are not moved without a change that calls for it. It opens once there is one." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", problem: "Test value: one call in five is missed", starts: "2026-02-01", deliverables: ["A booking page staff and clients use"] },
        poor: { when: "the change is on hold", like: { status: "on-hold" }, then: { wait: "Nobody is told that their job may change while the change itself is in doubt." } },
        changed: { mark: "The decision is marked. A later start only moves the dates, but a smaller change may mean no job has to end." },
        taken_back: { mark: "The decision is marked at once, and a person speaks to everyone who was told." },
      },
      {
        record: TeamPlan, for: "the roles there will be, so that a person whose job ends can be offered one", needed: false,
        missing: { go_on: "The choices use only the jobs people hold today. No training is asked for, because no new role is known.", leaves: [
          { write: 0, is: { options: ["The assistant's job moves from the phone to looking after the page", "The assistant's job stays, with fewer hours", "The assistant's job ends"], answer: "The assistant's job moves from the phone to looking after the page" } },
          { write: 3, is: { about: "Test value: the person whose work moves is offered the changed job first. If two want it, what counts is what they can do, not how long they have been here.", basis: ["people/people"] } },
          { write: 4, not_written: true },
        ] },
        good: { venture: "test-business", roles: [{ id: "operations", name: "Test operations lead", occupant: "person", needed_by: "discovery", status: "filled" }, { id: "test-booking-lead", name: "Test booking lead", occupant: "person", needed_by: "discovery", status: "open" }] },
        poor: { when: "no role in it is for a person", like: { roles: [{ id: "test-booking-lead", name: "Test booking lead", occupant: "agent", needed_by: "discovery", status: "open" }] }, then: { ask: "Could a person do any part of this role before a job ends because of it?" } },
        changed: { mark: "The decision is marked when a role opens that somebody who is leaving could take." },
        taken_back: { mark: "The decision is marked when it moves somebody to a role that is no longer planned." },
      },
      {
        record: OrganizationalChange, for: "the record of the change itself, which holds the roles that move", needed: false,
        missing: { go_on: "The roles that move stand in the decision alone, because there is no record of the change to put them on.", leaves: [{ write: 5, not_written: true }] },
        good: { id: "test-new-booking-change", project: "test-new-booking", status: "active", future_state: "Test value: clients book on the page and the phone is quiet" },
        poor: { when: "the change was called off", like: { status: "cancelled" }, then: { go_on: "A change that was called off alters no role, so nothing is written on it.", leaves: [{ write: 5, not_written: true }] } },
        changed: { mark: "The roles on it are marked when the change grows or shrinks, because another role may now be touched." },
        taken_back: { go_on: "The decision still says which jobs move and why." },
      },
    ],
    tries: [
      {
        when: "it is another change", reads: { project: { id: "test-new-invoices" }, "organizational-change": { id: "test-new-invoices-change", project: "test-new-invoices" } },
        leaves: [
          { write: 0, is: { id: "jobs-that-change-test-new-invoices" } },
          { write: 2, is: { id: "wants-obligation--obligation--jobs-that-change-test-new-invoices", basis: ["people/people", "project/test-new-invoices"] } },
          { write: 4, is: { id: "wants-training-plan--training-plan--jobs-that-change-test-new-invoices", basis: ["people/people", "team-plan/team-plan", "project/test-new-invoices"] } },
        ],
      },
      {
        when: "one person works here, in a role the team plan keeps",
        reads: {
          people: { people: [{ id: "test-founder", name: "Test founder", role: "founder", skills: ["Test value: talking to clients"] }] },
          "team-plan": { roles: [{ id: "founder", name: "Test founder", occupant: "person", needed_by: "discovery", status: "filled" }] },
        },
        leaves: [
          { write: 0, is: { options: ["The founder keeps the job and looks after the page instead of the phone", "The founder keeps the job, with fewer hours"], answer: "The founder keeps the job and looks after the page instead of the phone" } },
          { write: 2, not_written: true }, { write: 3, not_written: true }, { write: 4, not_written: true },
        ],
      },
    ],
    left: [
      { contents: [2], why: "The record of the change says here which role becomes which. Who holds a role today is read from the posts of the org units, and one person's own move stays with the people records, so this activity holds only a part of it." },
      { contents: [5], why: "A leaver's last day, terms and help stand on their departure, which the function that looks after people owns. This activity writes none." },
      { contents: [8], why: "What each group asked and what it was told goes on its stakeholder entry, and 13.4.3.4 writes it there." },
    ],
  },
  "13.4.3.4": {
    leaves: "There is a dated figure for how many people in each group work the new way, anything they said has an answer, and any date of the change that has come is filled in.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each group each time the measure is due",
        fields: {
          id: { set: "the measure, the group and the day" },
          metric: { copied: "metric.id" },
          as_of: { set: "the day people were counted" },
          entity: { copied: "project-stakeholder-register.id" },
          value: { asked: "How many people in this group did the work the new way this week, seen and not guessed?" },
          count: { copied: "project-stakeholder-register.headcount" },
          source: { asked: "How do you know: did you watch, look at the work, or ask them?" },
        },
        example: { id: "test-people-on-the-new-way-test-front-desk-2026-01-02", metric: "test-people-on-the-new-way", as_of: "2026-01-02", entity: "test-front-desk", value: 1, count: 2, source: "Test value: looked at who booked each client this week" },
        closes: [3],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "one entry for each group that said something since the last look",
        only_when: "a person says that the group has said something since the last look", due: { in_order: true, by: "person" },
        fields: {
          feedback: { asked: "What have they said about it, on what day, and what did you do about it?" },
        },
        example: {
          feedback: [{ on: "2026-01-02", said: "Test value: the page is slow in the morning", answer: "Asked for it to be looked at, and calls are taken until then" }],
        },
        closes: [5],
      },
      {
        record: Project, act: "modify", one: "the project that is the change",
        only_when: "one of its dates has come, and nothing says yet on which day it was met", due: { in_order: true, by: "rule" },
        fields: {
          milestones: { asked: "Which of these dates has the change reached, and on what day?" },
        },
        example: {
          milestones: [{ id: "page-tried", name: "Five clients have booked on the page", due: "2025-12-31", met: "2026-01-02" }, { id: "phone-closes", name: "The phone line for bookings closes", due: "2026-04-30" }],
        },
        closes: [6],
      },
    ],
    reads: [
      {
        record: Metric, for: "what counts as working the new way, how often it is read and who answers for it, which 13.4.2.7 set", needed: true,
        missing: { wait: "Without an agreed measure each look would count something else. It opens once 13.4.2.7 has set one." },
        good: { id: "test-people-on-the-new-way", name: "Test people on the new way", information_need: "Test value: do people book clients on the page?", kind: "base", attribute: "people who did the work the new way", unit: "people", frequency: "weekly", owner: "test-operations", status: "active" },
        poor: { when: "nobody has agreed to it yet", like: { status: "proposed" }, then: { ask: "Is this the right thing to count before we start counting?" } },
        changed: { go_on: "Readings taken before stay as they were. The next one counts the new thing, and the two are not set side by side." },
        taken_back: { mark: "Its readings are marked, so nobody judges the change on them." },
      },
      {
        record: ProjectStakeholderRegister, for: "each group the change touches and how many people are in it", needed: true,
        missing: { wait: "It opens once 13.4.1.10 has said which groups there are to look at." },
        good: { id: "test-front-desk", name: "Test front desk", interest: "Test value: fewer calls", headcount: 2, project: "test-new-booking", status: "active" },
        poor: { when: "the group has broken up", like: { status: "retired" }, then: { wait: "Nobody is left there to count. It opens once its people stand in a group that is on the list." } },
        changed: { go_on: "The next reading counts the group as it then is. The earlier ones say how many there were at the time." },
        taken_back: { mark: "The readings of that group are marked, so they do not lower or raise the total." },
      },
      {
        record: Project, for: "the dates the change set itself", needed: true,
        missing: { wait: "It opens once there is a change under way to look at." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", milestones: [{ id: "page-tried", name: "Five clients have booked on the page", due: "2025-12-31" }, { id: "phone-closes", name: "The phone line for bookings closes", due: "2026-04-30" }] },
        poor: { when: "it has no dates to be on time for", like: { milestones: [] }, then: { ask: "What should be done by when, so that you can tell early if it slips?" } },
        changed: { go_on: "The next look uses the new dates. A date that was moved after it was missed is still told as missed." },
        taken_back: { mark: "The readings are marked, and no more are taken for a change that was called off." },
      },
      {
        record: MetricReading, for: "the last count of each group, so that one that stands still or slips back is asked why first", needed: false,
        missing: { go_on: "This is the first look, and every group is asked in the same way.", leaves: [] },
        good: { id: "test-people-on-the-new-way-test-front-desk-2025-12-26", metric: "test-people-on-the-new-way", as_of: "2025-12-26", entity: "test-front-desk", value: 0, count: 2, scenario: "actual" },
        poor: { when: "it is a forecast and nobody was counted", like: { scenario: "forecast" }, then: { go_on: "It is left out. A group is not said to have slipped from a number that was only hoped for.", leaves: [] } },
        changed: { go_on: "The new count is taken from what people do and not from the last one, so a corrected count changes nothing here." },
        taken_back: { go_on: "The reading before it takes its place when the next look is compared. The new count stands by itself." },
      },
    ],
    tries: [
      {
        when: "the measure and the group are others",
        reads: {
          metric: { id: "test-bookings-on-the-page" }, "project-stakeholder-register": { id: "test-back-office", headcount: 3 },
          "metric-reading": { id: "test-bookings-on-the-page-test-back-office-2025-12-26", metric: "test-bookings-on-the-page", entity: "test-back-office", count: 3 },
        },
        leaves: [{ write: 0, is: { id: "test-bookings-on-the-page-test-back-office-2026-01-02", metric: "test-bookings-on-the-page", entity: "test-back-office", count: 3 } }],
      },
      {
        when: "the date that has come was already met",
        reads: { project: { milestones: [{ id: "page-tried", name: "Five clients have booked on the page", due: "2025-12-31", met: "2025-12-30" }, { id: "phone-closes", name: "The phone line for bookings closes", due: "2026-04-30" }] } },
        leaves: [{ write: 2, not_written: true }],
      },
    ],
    left: [
      { contents: [1, 2], why: "The measure this activity reads already holds them, and 13.4.2.7 writes it. A second one here could say something else about the same thing." },
      { contents: [4], why: "It is a reading of another measure, taken by the activity that judges whether people are ready. A count says who works the new way, not whether they understand it, want it or are able to." },
      { contents: [7], why: "Each thing to put right is a step of the project, with who does it and by when, and the activities that plan and run projects write those." },
    ],
  },
  "13.4.3.5": {
    leaves: "The change has an ending on record: the day, the full cost, the result against the aim, what is still open, the first look back, and who is to hear it.",
    writes: [
      {
        record: Project, act: "modify", one: "the project that is the change, filled in when it ends",
        fields: {
          closed_on: { asked: "On which day did the change really end?" },
          cost_to_date: { asked: "What did it cost in all, counting what is still to be paid?" },
          issues: { asked: "What is still not right, who will deal with it and by when?" },
        },
        example: {
          closed_on: "2026-01-02",
          cost_to_date: { value: 2150, currency: "USD" },
          issues: [{ id: "slow-mornings", what: "Test value: the page is slow in the morning", urgency: "medium", owner: "test-operations", due: "2026-01-31" }],
        },
        closes: [1, 2, 6],
      },
      {
        record: MetricReading, act: "create", one: "one closing reading for each aim that has a measure, over all groups together",
        fields: {
          id: { computed: ["metric-reading.metric", "metric-reading.as_of"], by: "the measure, the word result and the day the reading is for" },
          metric: { copied: "metric-reading.metric" },
          as_of: { computed: ["metric-reading.as_of"], by: "the day of the latest reading of this measure" },
          value: { computed: ["metric-reading.value"], by: "the last reading of this measure for each group, added up" },
          count: { computed: ["metric-reading.count"], by: "the counts of those same readings, added up" },
          source: { set: "the readings taken while the change ran" },
          note: { written: ["project.benefits", "metric-reading.value"], saying: "what was aimed for and by when, and whether this falls short" },
        },
        example: { id: "test-people-on-the-new-way-result-2026-01-02", metric: "test-people-on-the-new-way", as_of: "2026-01-02", value: 2, count: 3, source: "the readings taken while the change ran", note: "Test value: the aim was 3 people by the end of December. One still takes bookings on paper." },
        closes: [3],
      },
      {
        record: Process, act: "modify", one: "each process the change replaced, once the new one names it and has an owner",
        only_when: "a person says that everyone has stopped working the old way", due: { in_order: true, by: "person" },
        fields: {
          status: { asked: "Has everyone stopped working the old way, so that it can be retired?" },
        },
        example: { status: "retired" },
        closes: [5],
      },
      {
        record: Postmortem, act: "create", one: "one look back at the change, whether it went well or badly. 13.4.4.2 adds what the others say and makes no second",
        fields: {
          id: { computed: ["project.id"], by: "the words looking-back-on, then the change" },
          title: { written: ["project.name"], saying: "that this looks back on the change" },
          date: { set: "the day the look back is written" },
          trigger: { set: "requested" },
          project: { copied: "project.id" },
          summary: { written: ["project.purpose", "project.status", "project.benefits", "metric-reading.value"], saying: "what was wanted, what came of it and what did not" },
          contributing_causes: { asked: "What about the way we work helped or slowed this change? No names." },
          actions: { asked: "What will we do because of that, who does it and by when?" },
          lessons: { asked: "What would you tell someone about to make the next change?" },
          status: { set: "draft" },
        },
        example: {
          id: "looking-back-on-test-new-booking", title: "Looking back on test new booking", date: "2026-01-02", trigger: "requested", project: "test-new-booking",
          summary: "Test value: two of three people book clients on the page. The third still uses paper.", contributing_causes: ["People were shown the page a month before they could use it"],
          actions: [{ action: "Sit with the person who uses paper for one morning", kind: "corrective", owner: "test-operations", due: "2026-01-16", status: "open" }],
          lessons: ["Show people the new way in the same week they start using it"], status: "draft",
        },
        closes: [7],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "one entry for each person or group that was touched, promised something or spoke for the change",
        only_when: "the involvement of the entry has no stage called After the change", due: { in_order: true, by: "rule" },
        fields: {
          involvement: { computed: ["project-stakeholder-register.engagement", "project-stakeholder-register.involvement"], by: "the stages already there, and one more called After the change: its level is inform when their engagement is inform, and consult for everyone else" },
        },
        example: { involvement: [{ stage: "After the change", level: "consult" }] },
        closes: [8],
      },
    ],
    reads: [
      {
        record: Project, for: "what was wanted, what it might cost and when it ran", needed: true,
        missing: { wait: "There is no change to report on. It opens once there is one that has run." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", starts: "2025-10-01", budget: { value: 2000, currency: "USD" }, benefits: [{ what: "Test value: everyone books clients on the page", metric: "test-people-on-the-new-way", target: 3, due: "2025-12-31" }] },
        poor: { when: "the change was stopped before the end", like: { status: "cancelled" }, then: { go_on: "The findings say that it was stopped, why, and what was spent. A change that failed teaches as much as one that worked.", leaves: [
          { write: 3, is: { summary: "Test value: the change was stopped before the end. By then two of three people booked clients on the page." } },
        ] } },
        changed: { mark: "The look back is marked when a bill or a problem turns up after the end, since its figures were final when people read them." },
        taken_back: { mark: "The closing reading and the look back are marked, because they tell of a change that is no longer on record." },
      },
      {
        record: MetricReading, for: "the readings 13.4.3.4 took of each group while the change ran", needed: true,
        missing: { wait: "Without a reading the result would be an opinion. It opens once 13.4.3.4 has taken one." },
        good: { id: "test-people-on-the-new-way-test-front-desk-2026-01-02", metric: "test-people-on-the-new-way", as_of: "2026-01-02", entity: "test-front-desk", value: 1, count: 2, scenario: "actual" },
        also: [
          { id: "test-people-on-the-new-way-test-front-desk-2025-12-26", metric: "test-people-on-the-new-way", as_of: "2025-12-26", entity: "test-front-desk", value: 0, count: 2, scenario: "actual" },
          { id: "test-people-on-the-new-way-test-back-office-2025-12-30", metric: "test-people-on-the-new-way", as_of: "2025-12-30", entity: "test-back-office", value: 1, count: 1, scenario: "actual" },
        ],
        poor: { when: "it is a forecast and nobody was counted", like: { scenario: "forecast" }, then: { wait: "What was hoped for is not a result. It opens once people have been counted." } },
        changed: { propose_again: "A corrected count gives a new closing reading beside the first, and those who heard the first are told." },
        taken_back: { mark: "The closing reading is marked, because part of what it adds up is gone." },
      },
      {
        record: Process, for: "each old way of working and whether anyone still follows it", needed: true,
        missing: { wait: "It opens once 13.4.1.6 has written down the old way, or nobody can say that it has stopped." },
        good: { id: "test-booking-clients", name: "Test booking clients", purpose: "Test value: every client has a time", owner: "test-operations", trigger: "A client calls", status: "active" },
        also: [{ id: "test-booking-clients-next", name: "Test booking clients online", purpose: "Test value: every client has a time", owner: "test-operations", trigger: "A client opens the booking page", replaces: "test-booking-clients", status: "active" }],
        poor: { when: "it was never in use", like: { status: "draft" }, then: { ask: "Which way of working did people really follow before this change?" } },
        changed: { mark: "The look back is marked when the old way is taken up again, because the change did not hold." },
        taken_back: { go_on: "An old way that was dropped from the records has no need to be retired. The findings still say it stopped." },
      },
      {
        record: ProjectStakeholderRegister, for: "who was touched by the change and how closely each took part", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has said who the change touched, because findings nobody hears change nothing." },
        good: { id: "test-front-desk", name: "Test front desk", interest: "Test value: fewer calls", engagement: "involve", project: "test-new-booking" },
        also: [{ id: "test-back-office", name: "Test back office", interest: "Test value: fewer notes to copy", engagement: "inform", involvement: [{ stage: "After the change", level: "inform" }], project: "test-new-booking" }],
        poor: { when: "everyone on the list belongs to another change", like: { project: "test-other-change" }, then: { ask: "Who gave time to this change or had to work differently because of it?" } },
        changed: { go_on: "Someone added later is told then. Nothing in the findings has to change for it." },
        taken_back: { go_on: "One reader fewer does not change what was found." },
      },
    ],
    tries: [
      {
        when: "another change is aimed at another measure, which one group was counted for",
        reads: {
          project: { id: "test-new-visits", benefits: [{ what: "Test value: everyone books visits on the page", metric: "test-visits-on-the-page", target: 2, due: "2025-12-31" }] },
          "metric-reading": { id: "test-visits-on-the-page-test-front-desk-2026-01-01", metric: "test-visits-on-the-page", as_of: "2026-01-01" },
          "project-stakeholder-register": { project: "test-new-visits" },
        },
        leaves: [
          { write: 1, is: { id: "test-visits-on-the-page-result-2026-01-01", metric: "test-visits-on-the-page", as_of: "2026-01-01", value: 1, count: 2, note: "Test value: the aim was 2 people by the end of December. One still takes bookings on paper." } },
          { write: 3, is: { id: "looking-back-on-test-new-visits", project: "test-new-visits", summary: "Test value: one of two people books visits on the page. The other still uses paper." } },
        ],
      },
      {
        when: "the group only had to be told about the change", reads: { "project-stakeholder-register": { engagement: "inform" } },
        leaves: [{ write: 4, is: { involvement: [{ stage: "After the change", level: "inform" }] } }],
      },
      {
        when: "the group already has a place after the change that was agreed with it", reads: { "project-stakeholder-register": { involvement: [{ stage: "After the change", level: "collaborate" }] } },
        leaves: [{ write: 4, not_written: true }],
      },
    ],
    left: [{ contents: [4], why: "It waits for a field that says what a change did to the systems it touched. A change to a system holds only one word for how it went." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
