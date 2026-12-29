// The record types drafted for Assets on December 23, and one shared draft that Supply Chain left to Assets, each held to today's rule: a record is a fact the business asserts.
// A document, a section of one or a figure worked out from other records is not, and gets no type.
// THIS IS A SPECIFICATION. Torian agreed it on 2026-12-26. needed-types-test.ts holds
// each one to it. needed-types-catalog.ts writes every type out in full, in
// the form record-types.json takes: each field, what it takes, what is demanded, the references and the lifecycle.

/** One content of the register. `part` says that the type holds only some of it. */
export type Closes = { readonly activity: string; readonly item: string; readonly fields: readonly string[]; readonly part?: true };
export type Needed = {
  readonly type: string;
  /** Master data is kept and corrected. Transactional data is written once for each event or job. */
  readonly class: "master" | "transactional";
  /** The fact one record of it asserts. */
  readonly fact: string;
  /** What the record must not repeat, and the record that holds it. */
  readonly leavesOut: string;
  /** The activities that write it. */
  readonly writers: readonly string[];
  readonly required: readonly string[];
  /** The lifecycle it moves on, or null for a fact written once and never moved. */
  readonly lifecycle: string | null;
  /** What the draft lacks and the type must have. */
  readonly adds?: { readonly fields: readonly string[]; readonly why: string };
  /** A value a field must take that the draft does not list. */
  readonly takes?: Readonly<Record<string, string>>;
  /** The register contents it closes. A content is held where its activity writes the type, and read from it elsewhere. */
  readonly closes: readonly Closes[];
  /** What another function's documents need from it. */
  readonly serves?: readonly Closes[];
  /** Another function's activities that write it too, so its definition names no writer and the door takes their write. */
  readonly openTo?: readonly string[];
};

export const NEEDED: readonly Needed[] = [
  {
    type: "construction-plan", class: "transactional", fact: "what one build must do, what it takes, its pieces of work and what counts as finished",
    leavesOut: "the designs compared and the one chosen (decision-record, which the plan names), the budget (project.budget), the project's own dates (project.milestones) and the risks (risk.related)",
    writers: ["10.2.2.1", "10.2.2.2", "10.2.2.4", "10.2.2.5", "10.2.3.1"], required: ["name", "builds", "site"], lifecycle: "program",
    adds: { fields: ["resources[].maker"], why: "the maker of a component has no field in the draft" },
    closes: [
      { activity: "10.1.2.5", item: "What the work covers and what it leaves out", fields: ["builds", "left_out"] },
      { activity: "10.1.2.5", item: "Each change agreed after the work began, with its cost, its time and who agreed", fields: ["changes"] },
      { activity: "10.2.2.1", item: "How the work is split into packages or stages", fields: ["builders[].part", "tasks[].name"] },
      { activity: "10.2.2.2", item: "What must be true for each stage to count as finished", fields: ["milestones[].accepted_when"] },
      { activity: "10.2.2.3", item: "The plans and documents handed in with it", fields: ["permissions[].papers"] },
      { activity: "10.2.2.4", item: "What the owner needs the finished thing to do, line by line", fields: ["needs[].need", "needs[].figure"] },
      { activity: "10.2.2.4", item: "Each main component chosen, its maker and the reason", fields: ["resources[].what", "resources[].maker", "resources[].supplier", "resources[].also_looked_at[].why_not"] },
      { activity: "10.2.2.5", item: "Each piece of work, when it runs, where on the site and who does it", fields: ["tasks[].name", "tasks[].starts", "tasks[].ends", "tasks[].builder", "resources[].uses[].where"] },
      { activity: "10.2.2.5", item: "How many people each piece of work needs a day", fields: ["resources[].kind", "resources[].amount", "resources[].uses[].task"] },
      { activity: "10.2.2.5", item: "What each piece of work costs", fields: ["resources[].cost", "resources[].uses[].task"], part: true },
      { activity: "10.2.2.5", item: "What the business supplies itself and what the builder brings", fields: ["resources[].source", "resources[].builder"] },
      { activity: "10.2.3.1", item: "Each piece of work with its planned start and finish", fields: ["tasks[].starts", "tasks[].ends"] },
      { activity: "10.2.3.1", item: "The order of the work and what must finish before each piece can start", fields: ["tasks[].waits_for"] },
      { activity: "10.2.3.1", item: "Limits on when and how the work may be done, such as rooms that stay open", fields: ["disruptions[].what", "disruptions[].stays_open", "tasks[].weather_limits"] },
      { activity: "10.2.3.2", item: "The labour needed by trade, how many people and how many hours", fields: ["resources[].kind", "resources[].what", "resources[].amount"] },
      { activity: "10.2.3.2", item: "The equipment needed, how many of each and how many hours", fields: ["resources[].kind", "resources[].what", "resources[].amount"] },
      { activity: "10.2.3.2", item: "Whether getting them moves the finish date", fields: ["resources[].lead_time_days", "tasks[].starts"] },
      { activity: "10.2.4.1", item: "How complete the work is", fields: ["tasks[].amount", "milestones[].signed_off_on"] },
      { activity: "10.2.4.1", item: "The work due before the next report", fields: ["tasks[].starts", "tasks[].ends"] },
      { activity: "10.2.4.2", item: "Which part of the work was checked and against which drawing or specification", fields: ["checks[].after", "checks[].asks"] },
      { activity: "10.2.2.1", item: "What the build must achieve", fields: ["builds", "needs[].who", "needs[].need", "needs[].figure"] },
      { activity: "10.2.2.1", item: "The way chosen, and why", fields: ["way_of_building", "builders[].contract_form"], part: true },
      { activity: "10.2.2.1", item: "The budget and the key dates", fields: ["milestones[].name", "milestones[].due", "resources[].cost"], part: true },
      { activity: "10.2.2.2", item: "The dates the build is measured against, kept as first agreed", fields: ["milestones[].due", "tasks[].starts", "tasks[].ends"], part: true },
      { activity: "10.2.2.2", item: "The measures of performance and their targets", fields: ["watching[].what", "watching[].how", "watching[].every"], part: true },
      { activity: "10.2.2.2", item: "Each change asked for and whether it was approved", fields: ["changes"], part: true },
      { activity: "10.2.2.4", item: "The options looked at, the compromises made and why this design was chosen", fields: ["decision"], part: true },
      { activity: "10.2.2.5", item: "The materials and equipment needed, how much and by when", fields: ["resources[].kind", "resources[].what", "resources[].amount", "resources[].uses[].from"] },
      { activity: "10.2.2.5", item: "The things that take longest to arrive, and how long", fields: ["resources[].what", "resources[].lead_time_days"] },
      { activity: "10.2.3.1", item: "The key dates: start, ready to use and finished", fields: ["milestones[].name", "milestones[].due", "milestones[].signed_off_on"] },
      { activity: "10.2.3.1", item: "Items with a long lead time, with the date each is ordered and delivered", fields: ["resources[].what", "resources[].lead_time_days", "resources[].uses[].from"], part: true },
      { activity: "10.2.3.1", item: "The inspections and tests the work has to stop for", fields: ["checks[].after", "checks[].before", "checks[].how", "checks[].by"] },
      { activity: "10.2.3.1", item: "Who has committed to do each piece of work", fields: ["tasks[].builder", "tasks[].agreed_on"] },
      { activity: "10.2.4.4", item: "Who is responsible for safety on the site and who supervises", fields: [] },
    ],
  },
  {
    type: "maintenance-procedure", class: "master", fact: "how one upkeep job is done on one kind of equipment, how long it takes and what makes it safe",
    leavesOut: "what a business does again and again across its functions (process)",
    writers: ["10.3.1.7"], required: ["name", "covers", "steps"], lifecycle: "document",
    closes: [
      { activity: "10.3.1.4", item: "The job each item needs, with a reference to its written procedure", fields: ["covers", "steps"] },
      { activity: "10.3.1.4", item: "How many times a year each job is done", fields: ["due[].every", "due[].unit"] },
      { activity: "10.3.1.6", item: "The hours each job will take", fields: ["time.work_hours"] },
      { activity: "10.3.1.6", item: "The skill or licence each job calls for", fields: ["people.skills", "people.licensed_supplier_only"] },
      { activity: "10.3.1.7", item: "Which job on which kind of asset the plan is for", fields: ["covers.kind", "covers.category"] },
      { activity: "10.3.1.7", item: "The hazards of the job and the precautions, such as cutting the power and locking it off", fields: ["steps[].careful", "shut_off.sources", "protection"] },
      { activity: "10.3.1.7", item: "How long the job should take", fields: ["time.work_hours", "time.stopped_hours"] },
      { activity: "10.3.2.1", item: "The hours each job is expected to take", fields: ["time.work_hours"] },
      { activity: "10.3.2.2", item: "The special tools and test equipment to have ready", fields: ["tools[].name", "tools[].asset"] },
      { activity: "10.3.2.5", item: "The protective equipment to wear", fields: ["protection"] },
      { activity: "10.3.2.5", item: "The training a person must have before doing it", fields: ["people.skills"] },
      { activity: "10.3.3.1", item: "The checks to make, the same list each time", fields: ["steps[].do", "back_to_work[].check"] },
      { activity: "10.3.3.2", item: "The upkeep tasks, grouped by how often each is done", fields: ["steps[].do", "due[].every", "due[].unit"] },
      { activity: "10.3.3.2", item: "How each task is done", fields: ["steps[].do", "steps[].good_when"] },
      { activity: "10.3.1.7", item: "The steps, in order, in enough detail to follow", fields: ["steps[].do", "steps[].good_when"] },
      { activity: "10.3.1.7", item: "The tools, parts and materials to have ready", fields: ["tools[].name", "parts[].name", "parts[].quantity", "parts[].unit"] },
      { activity: "10.3.1.7", item: "The check that proves the item works before it goes back into use", fields: ["back_to_work[].check", "back_to_work[].passes_when", "back_to_work[].by"] },
      { activity: "10.3.1.7", item: "Who wrote the procedure and answers for it", fields: ["owner"], part: true },
    ],
  },
  {
    type: "waste-stream", class: "master", fact: "one kind of waste the business makes, what is in it and how it was judged",
    leavesOut: "the load that was shipped (waste-manifest) and the material before it was waste (hazardous-substance)",
    writers: ["10.4.11.3", "10.4.11.5", "10.4.11.6"], required: ["name", "comes_from"], lifecycle: "register",
    adds: { fields: ["judged.class"], why: "universal waste, used oil and medical waste are one value in the draft, so a form that asks which cannot be filled" },
    closes: [
      { activity: "10.4.7", item: "What is handed over, described well enough to handle it, with its waste code", fields: ["name", "contains", "codes[].code"] },
      { activity: "10.4.11.3", item: "How its waste is collected, labelled and disposed of", fields: ["holding.container", "holding.label", "ways[].way"] },
      { activity: "10.4.11.5", item: "The date it started to accumulate as waste", fields: ["containers[].since"] },
      { activity: "10.4.11.6", item: "The waste and the process that made it", fields: ["comes_from.work"] },
      { activity: "10.4.11.6", item: "How much of it the business makes in a month", fields: ["made[].month", "made[].size"] },
      { activity: "10.4.11.6", item: "What it is made of, with the share of each part", fields: ["contains[].what", "contains[].percent"] },
      { activity: "10.4.11.6", item: "The hazardous characteristics and listed codes that apply", fields: ["codes[].list", "codes[].code"] },
      { activity: "10.4.11.6", item: "The final determination: hazardous, universal waste, used oil, medical or not hazardous", fields: ["judged.result"] },
      { activity: "10.4.11.8", item: "What each waste is and the process it came from", fields: ["name", "comes_from.work"] },
      { activity: "10.4.11.8", item: "How much of each waste was made in the year", fields: ["made[].month", "made[].size"] },
      { activity: "10.4.11.5", item: "What each waste is, by its chemical name", fields: ["name", "contains[].what", "contains[].substance"] },
      { activity: "10.4.11.5", item: "The date it must be gone by", fields: ["calls[].go_by", "containers[].since", "limits[].longest_days"] },
      { activity: "10.4.11.5", item: "How much is on site, set against the limit", fields: ["containers[].holds", "containers[].measured_on", "limits[].most"] },
      { activity: "10.4.11.5", item: "What the check of the containers found, and what was put right", fields: ["calls[].container", "calls[].why"], part: true },
      { activity: "10.4.11.5", item: "Who made the check, and on what day", fields: ["watch.person", "calls[].said_by", "calls[].said_on"], part: true },
      { activity: "10.4.11.5", item: "When the next check is due", fields: ["watch.every"], part: true },
      { activity: "10.4.11.6", item: "What the determination rests on: the sheet, knowledge of the process or a test", fields: ["judged.known_by", "judged.because", "judged.document"] },
      { activity: "10.4.11.6", item: "The disposal route and processing chosen, and what else was open", fields: ["ways[].way", "ways[].needs_first", "ways[].route", "decision"], part: true },
      { activity: "10.4.11.6", item: "Who decided, and when", fields: ["judged.person", "judged.judged_on"] },
    ],
  },
  {
    type: "asset-condition", class: "transactional", fact: "what one look at one asset found on one day",
    leavesOut: "a pass or fail against a standard (inspection) and the work that follows (work-order)",
    writers: ["10.2.4.3", "10.3.3.1", "10.3.3.3"], required: ["looked_on", "reason", "found"], lifecycle: null,
    adds: { fields: ["found", "where", "with"], why: "a physical count has to say that a thing was not there, or where it was and who had it. Soundness is no longer demanded, because nobody can judge a thing that was not found" },
    takes: { "reason": "count" },
    closes: [
      { activity: "10.2.4.3", item: "Whether it is new or used and its condition", fields: ["looked_on", "works", "soundness", "use.run_total"], part: true },
      { activity: "10.3.1.2", item: "The condition of each asset when it was last looked at", fields: ["looked_on", "works", "signs"] },
      { activity: "10.3.2.4", item: "What condition it is in after the work", fields: ["looked_on", "works", "work_order"] },
      { activity: "10.3.3.1", item: "Which item was serviced, the date and the reading on its counter", fields: ["use.run_total", "work_order"] },
      { activity: "10.3.3.1", item: "The result of each check: fine, adjusted or needs repair, with any reading taken", fields: ["signs[].measured", "signs[].normal"] },
      { activity: "10.3.3.3", item: "The item, the date and the reading on its counter", fields: ["use.run_total", "work_order"] },
      { activity: "10.4.1.1", item: "What shape it is in now", fields: ["looked_on", "works", "soundness"] },
    ],
    serves: [
      { activity: "9.3.3.8", item: "For each one, whether it was seen, where, when and by whom", fields: ["found", "where", "with", "looked_on", "looked_by"] },
      { activity: "9.3.3.8", item: "The state each one was in", fields: ["works", "soundness"] },
    ],
    openTo: ["9.3.3.8"],
  },
  {
    type: "part-disposition", class: "transactional", fact: "one part taken out of one asset, what was settled for it and who has it",
    leavesOut: "the asset itself (fixed-asset.disposal)",
    writers: ["10.4.5", "10.4.6", "10.4.7"], required: ["asset", "name"], lifecycle: "case",
    closes: [
      { activity: "10.4.5", item: "The hazardous parts that must come out first, such as the battery", fields: ["taken_out.place_in_order", "substances"] },
      { activity: "10.4.5", item: "What came out: each part or material, with its weight", fields: ["name", "count", "made_of", "proofs[].weight"] },
      { activity: "10.4.5", item: "Where each part or material goes next: reuse, sale, recycling or hazardous waste", fields: ["settled.fate"] },
      { activity: "10.4.6", item: "Each part, described and numbered so it can be told from others like it", fields: ["name", "marking"] },
      { activity: "10.4.6", item: "What was decided for the part, and why", fields: ["settled.fate", "settled.reason"] },
      { activity: "10.4.6", item: "The date the part left", fields: ["hands[].since", "destination.reached_on"] },
      { activity: "10.4.7", item: "That reuse was considered before recycling", fields: ["settled.reason"] },
      { activity: "10.4.5", item: "The steps, in the order the parts come out", fields: ["taken_out.place_in_order", "taken_out.how"], part: true },
      { activity: "10.4.5", item: "How each hazardous part is to be handled", fields: ["taken_out.how", "kept.container", "kept.apart_from"], part: true },
      { activity: "10.4.6", item: "The asset the part came from, by its serial number", fields: ["asset"], part: true },
      { activity: "10.4.6", item: "The name and address of whoever took it", fields: ["destination.party", "hands[].party"], part: true },
      { activity: "10.4.7", item: "What is handed over, described well enough to handle it, with its waste code", fields: ["name", "made_of", "substances", "waste_stream"], part: true },
      { activity: "10.4.7", item: "How much is handed over, by number or weight", fields: ["count", "proofs[].weight"] },
      { activity: "10.4.7", item: "How the load is packed", fields: ["kept.container"], part: true },
      { activity: "10.4.7", item: "Who takes it, and the permit or registration they hold", fields: ["destination.party"], part: true },
      { activity: "10.4.7", item: "Where and when it was handed over", fields: ["hands[].since", "hands[].party", "hands[].place", "destination.reached_on"] },
    ],
  },
  {
    type: "site-closure", class: "transactional", fact: "what was found, shut off, put right and accepted when the business left one place",
    leavesOut: "each job (work-order), each hazardous load (waste-manifest) and the money (cost of the work orders)",
    writers: ["10.4.10.1", "10.4.10.2", "10.4.10.4"], required: ["name", "kind", "reason"], lifecycle: "program",
    closes: [
      { activity: "10.4.10.1", item: "The method and the order of the work, with how long each stage takes", fields: ["steps[].what", "steps[].kind", "steps[].due"] },
      { activity: "10.4.10.1", item: "Which services reach the site, and proof that each is cut off", fields: ["lines[].kind", "lines[].shut_off_on", "lines[].proven_dead_by"] },
      { activity: "10.4.10.1", item: "How people are kept out, during the work and after it", fields: ["kept_out[].means", "kept_out[].until"] },
      { activity: "10.4.10.2", item: "Each lease term that says how the place must be left, quoted with its clause number", fields: ["bring_back_to[].state", "bring_back_to[].set_by"], part: true },
      { activity: "10.4.10.4", item: "The day the lease ends and the day the landlord took the place back", fields: ["accepted[].accepted_on", "handover.seen_on"] },
      { activity: "10.4.10.4", item: "The condition the place was left in", fields: ["tests[].measured", "tests[].found", "handover.still_wrong", "accepted[].conditions"] },
      { activity: "10.4.10.1", item: "Which hazardous materials are there, and where", fields: ["findings[].kind", "findings[].what", "findings[].where", "findings[].substance"] },
      { activity: "10.4.10.1", item: "Where the debris goes", fields: ["debris[].what", "debris[].size", "debris[].lies_at", "debris[].gone_on", "debris[].manifest"], part: true },
      { activity: "10.4.10.1", item: "The notice or permit the authority must have before work starts", fields: ["told[].who", "told[].about", "told[].due", "told[].told_on", "told[].document", "steps[].permit"] },
      { activity: "10.4.10.4", item: "What was cleared out, and what stays with the place and for whom", fields: ["stays"], part: true },
    ],
  },
  {
    type: "site-diary", class: "transactional", fact: "what happened on one building site on one day",
    leavesOut: "an accident (Capabilities' drafted ehs-event)",
    writers: ["10.2.3.3"], required: ["construction_plan", "day", "kept_by"], lifecycle: null,
    adds: { fields: ["on_site[].machines", "instructions"], why: "the draft has no field for the machines on site and their hours, nor for an instruction given to the contractor" },
    closes: [
      { activity: "10.2.3.3", item: "What was done each day, where and by whom", fields: ["built[].what", "on_site[].builder"] },
      { activity: "10.2.3.3", item: "The people and equipment on site and the hours each worked", fields: ["on_site[].count", "on_site[].hours"] },
      { activity: "10.2.3.3", item: "The weather and the time lost, with the cause", fields: ["weather", "stops[].why"] },
      { activity: "10.2.3.3", item: "Instructions given to the contractor and requests answered", fields: ["instructions[].to", "instructions[].said", "found[].request"], part: true },
      { activity: "10.2.3.3", item: "Who wrote the report and on what day", fields: ["kept_by", "day"] },
    ],
  },
  {
    type: "job-readiness", class: "transactional", fact: "whether one job could start on one day, and what it still waited for",
    leavesOut: "the job (work-order)",
    writers: ["10.3.2.2"], required: ["job", "looked_at", "looked_by"], lifecycle: null,
    closes: [
      { activity: "10.3.1.5", item: "Which jobs are put off, and what each one waits for", fields: ["needs[].on_the_spot", "needs[].expected_on", "start.why"] },
      { activity: "10.3.1.6", item: "The parts, materials and tools each job needs, and whether they are in hand", fields: ["needs[].what", "needs[].amount", "needs[].on_the_spot"] },
      { activity: "10.3.1.6", item: "What is carried over because hours or parts ran short", fields: ["needs[].expected_on", "start.why"] },
      { activity: "10.3.2.2", item: "Which trades the job needs, how many people and how many hours of each", fields: ["needs[].kind", "needs[].what", "needs[].amount"] },
      { activity: "10.3.2.2", item: "The parts and materials needed, how many, and whether they are in hand", fields: ["needs[].what", "needs[].amount", "needs[].on_the_spot"] },
      { activity: "10.3.2.2", item: "The special tools and test equipment to have ready", fields: ["needs[].kind", "needs[].what", "needs[].on_the_spot", "equipment[].found"], part: true },
      { activity: "10.3.2.2", item: "What has been ordered and the day it arrives", fields: ["needs[].what", "needs[].purchase_order", "needs[].expected_on"] },
      { activity: "10.3.2.2", item: "Proof that whoever does it is trained or licensed for it", fields: ["people[].who", "people[].training_records", "people[].shown[].what", "people[].shown[].valid_until", "people[].able"] },
    ],
  },
  {
    type: "safe-work-permit", class: "transactional", fact: "the leave given inside the business to start one dangerous job, and to whom",
    leavesOut: "what an authority allows (permit)",
    writers: ["10.3.2.5", "10.4.5"], required: ["work_order", "kinds", "place"], lifecycle: "request",
    closes: [
      { activity: "10.3.2.5", item: "Each step of the job, what could go wrong in it and who it would hurt", fields: ["dangers[].danger", "procedure"], part: true },
      { activity: "10.3.2.5", item: "What makes each step safe, including cutting and locking off the power first", fields: ["dangers[].guarded_by", "shut_offs"] },
      { activity: "10.3.2.5", item: "A dated name for each person who has read it and understood it", fields: ["crew[].person", "crew[].told_at"], part: true },
      { activity: "10.4.5", item: "The tools and the protective equipment the job needs", fields: ["tools[].name"] },
      { activity: "10.3.2.5", item: "The protective equipment to wear", fields: ["tools[].name", "tools[].sound"], part: true },
      { activity: "10.3.2.5", item: "The training a person must have before doing it", fields: ["crew[].training", "crew[].proof"], part: true },
    ],
  },
  {
    type: "take-back-route", class: "master", fact: "one way old things are taken back, what it takes and what it costs",
    leavesOut: "who runs it (party, supplier). The draft called it reference data; the business keeps this row itself, so it is master data",
    writers: ["10.4.4"], required: ["name", "run_by"], lifecycle: "register",
    closes: [
      { activity: "10.4.4", item: "Where items go back, and whether it is a permanent site, a one-off event or a mail-back programme", fields: ["place", "ways_in"], part: true },
      { activity: "10.4.4", item: "The days and hours each route is open", fields: ["open[].day", "open[].from", "open[].until"] },
      { activity: "10.4.4", item: "Which items each route accepts", fields: ["accepts[].what", "accepts[].state"] },
      { activity: "10.4.4", item: "What it costs to hand an item in", fields: ["accepts[].charges"] },
      { activity: "10.4.4", item: "Who runs each take-back route", fields: ["run_by.who", "run_by.party"] },
    ],
  },
  {
    type: "asset-booking", class: "transactional", fact: "one stretch of time in which one machine or place is set aside for one use",
    leavesOut: "the hours of people (shift-schedule)",
    writers: ["10.3.2.1"], required: ["use", "from", "to"], lifecycle: "request",
    closes: [
      { activity: "10.3.1.4", item: "When the daily work can spare the machine, and which gives way when both need it", fields: ["from", "to", "clashes[].gave_way"] },
      { activity: "10.3.2.1", item: "When the item or the place is free for the work", fields: ["work_order", "from", "to"] },
    ],
  },
  {
    type: "workplace-layout", class: "master", fact: "how one place of work is laid out: which area is for what, what stands in it and how people and things move through it",
    leavesOut: "the rent and the address (lease), the design chosen and why (decision-record), and what a build costs",
    writers: ["10.1.2.1"], required: ["name", "site", "areas"], lifecycle: "document",
    adds: { fields: ["keep[].areas", "keep[].relation", "supplies[].kind", "supplies[].amount", "allowances[].for", "allowances[].share"], why: "the draft cannot say that two areas must be close together or kept apart, how much power, water, drainage or data the building gives, or how much floor is left for aisles and growth" },
    closes: [
      { activity: "10.1.1.1", item: "The places held today and what each is used for", fields: ["areas[].use", "lease"] },
      { activity: "10.1.2.1", item: "Every room, workstation and storage area needed, with how many and how big, now and later", fields: ["areas[].use", "areas[].size", "areas[].seats", "growth.people"] },
      { activity: "10.1.2.1", item: "Which people and rooms must be close together and which must be kept apart", fields: ["keep[].areas", "keep[].relation"] },
      { activity: "10.1.2.1", item: "The equipment the space must house and what each item needs from the building", fields: ["fitted[].what", "fitted[].kind", "fitted[].asset"], part: true },
      { activity: "10.1.3.2", item: "Which space changes and what it is used for today", fields: ["areas[].use", "lease"] },
      { activity: "10.2.3.4", item: "The services the change needs: power, water, data or gas", fields: ["fitted[].kind", "fitted[].asset"] },
      { activity: "10.1.2.1", item: "Who will work there, now and as the team grows", fields: ["areas[].seats", "areas[].unit", "growth.people"], part: true },
      { activity: "10.1.2.1", item: "What the building must provide: light, air, access and security", fields: ["supplies[].kind", "supplies[].amount", "access[].what"], part: true },
      { activity: "10.1.2.1", item: "Parking and vehicle needs", fields: ["areas[].use", "areas[].size", "flows[].who", "flows[].way"], part: true },
    ],
    serves: [
      { activity: "4.1.1.9", item: "The floor area set aside for each use, such as receiving, making, storing, shipping and offices", fields: ["areas[].use", "areas[].size"] },
      { activity: "4.1.1.9", item: "The path that materials and people take between the areas", fields: ["flows[].who", "flows[].through"] },
      { activity: "4.1.1.9", item: "The power, water, drainage and data the building can supply", fields: ["supplies[].kind", "supplies[].amount"] },
      { activity: "4.1.5.3", item: "Allowance for receiving, staging, aisles and expected growth", fields: ["allowances[].for", "allowances[].share"] },
      { activity: "4.3.1.1", item: "Where each station stands and the path material takes between them", fields: ["fitted[].what", "fitted[].area", "flows[].through"] },
    ],
    openTo: ["4.1.1.9"],
  },
  {
    type: "site-survey", class: "transactional", fact: "what one study of one place found before the business committed to it",
    leavesOut: "the rent and the score of the place (property-option)",
    writers: ["10.1.2.3"], required: ["site", "reason", "looks"], lifecycle: null,
    closes: [
      { activity: "10.2.4.4", item: "What the contractor must know about the place: shut-off points, asbestos and access limits", fields: ["hidden[].what", "hidden[].place", "hidden[].before_work"] },
      { activity: "10.1.2.3", item: "The hazards and zoning limits of each place", fields: ["hidden[].what", "hidden[].place", "hidden[].result", "past_uses[].concern", "uses[].allowed", "uses[].rule"], part: true },
    ],
  },
  {
    type: "cost-estimate", class: "transactional", fact: "what one piece of work is expected to cost, line by line, on one day's prices, and how far it could run over",
    leavesOut: "the purchase itself (maintenance-plan.capital_lines), the price of taking one place (property-option) and what was really spent (project.cost_to_date)",
    writers: ["10.1.2.2", "10.2.2.2"], required: ["work", "lines"], lifecycle: "document",
    adds: { fields: ["lines[].lasts_months", "risk"], why: "the draft cannot say how long a thing will last, nor that the work it prices is the remedy for a risk, which Risk and Compliance needs for the cost of a repair" },
    closes: [
      { activity: "10.1.1.3", item: "What it costs to buy or build, line by line", fields: ["lines[].part_of_life", "lines[].what", "lines[].amount", "property_option"] },
      { activity: "10.1.2.2", item: "What each cost figure rests on", fields: ["lines[].basis", "lines[].source"] },
      { activity: "10.1.2.2", item: "How each place would be paid for", fields: ["funding[].source", "funding[].amount"] },
      { activity: "10.1.3.2", item: "What it is expected to cost and which budget pays", fields: ["lines[].amount", "budget"] },
      { activity: "10.2.1.1", item: "Where the cost estimate comes from", fields: ["lines[].basis", "lines[].quote"] },
      { activity: "10.2.1.1", item: "What it will add to or take off the running costs each year", fields: ["lines[].part_of_life", "lines[].paid", "lines[].amount"] },
      { activity: "10.2.1.1", item: "How long it is expected to last", fields: ["lines[].lasts_months"] },
      { activity: "10.2.1.3", item: "What the money will be spent on: land, building work, equipment, fees and contingency", fields: ["lines[].part_of_life", "lines[].amount", "reserve"] },
      { activity: "10.2.1.3", item: "How much comes from each source: the lender, the business's own money and anyone else", fields: ["funding[].source", "funding[].amount"] },
      { activity: "10.2.2.2", item: "What the build is now expected to cost when finished", fields: ["priced_on", "lines[].amount", "range.high"] },
      { activity: "10.1.2.2", item: "What the budget allows for a place", fields: ["budget", "budget_category", "finding.holds"], part: true },
    ],
  },
];

/** Drafted types that get no type, and where their contents go. */
export const NO_TYPE: readonly { readonly type: string; readonly why: "it is a document" | "other types hold it" | "it becomes fields of another type"; readonly instead: string }[] = [
  { type: "property-strategy", why: "it is a document", instead: "Each need is a requirement, the choice between an own place, a shared one or none is a decision-record, the market is a market-study, and how well today's place serves is a property-option for staying. One fact has no field: the day the position is looked at again, which belongs on the decision." },
  { type: "site-safety-plan", why: "it is a document", instead: "Who may enter is an access-grant, each safeguard and who answers for it is a control, each danger is a risk and each rule is a policy. Risk and Compliance owns the last three, so Assets asks for them." },
  { type: "site-watch", why: "other types hold it", instead: "The duty is an obligation, each figure a metric-reading and each look at a fence a control-test. One fact has no field: what ends the duty, which belongs on Risk and Compliance's obligation." },
  { type: "waste-outcome", why: "it becomes fields of another type", instead: "What became of a load belongs on the line of the waste-manifest it went under, as one field for the treatment and its code. Assets owns that type." },
  { type: "asset-book-record", why: "it becomes fields of another type", instead: "Finance's draft. The day an asset was put to use, its moves, its worth and how its cost is spread are facts of the asset, so they become fields of fixed-asset, as Finance and Assets both propose. Depreciation and the value in the books stay worked out." },
  { type: "capital-plan", why: "other types hold it", instead: "The maintenance plan already lists each large thing to buy, with its cost, the day it is needed and how it is paid for. It lacked who guarantees a loan and which orders pay for a line, and gains both." },
];

/** What fixed-asset gains, so that Finance's drafted asset-book-record is not needed. Assets stays the only writer, and Finance asks with a request. */
export const FIXED_ASSET_GAINS: { readonly fields: Readonly<Record<string, string>>; readonly closes: readonly Closes[] } = {
  fields: {
    in_use_on: "The day it was put to use, which can be months after it was bought",
    "moves[].on": "The day it was moved",
    "moves[].from": "The place it left",
    "moves[].to": "The place it went to. location says where it is now, and a new holder is a line of handovers and not of this",
    "moves[].why": "Why it was moved",
    "worth[].amount": "What it would fetch, or a new valuation",
    "worth[].as_of": "The day of that figure",
    "worth[].basis": "How it is known, such as an offer, an appraisal or a price list",
    "worth[].by": "Who gave it",
    "spread[].for": "Whether this line is for the books or for tax, one line for each",
    "spread[].method": "How the cost is spread, such as straight-line, or the name the tax rule gives it",
    "spread[].life_months": "The life tax sets. The life in the books stays in useful_life_months and is not repeated",
    "spread[].end_worth": "What it should still fetch at the end",
    "spread[].tax_class": "The class tax puts it in",
    "spread[].business_share": "How much of its use is business, in percent",
    "spread[].first_year": "The part of the cost deducted in the first year",
    "changes[].kind": "An improvement, a new valuation or a correction",
    "changes[].on": "The day its cost changed",
    "changes[].amount": "By how much",
    "changes[].why": "Why",
  },
  closes: [
    { activity: "10.1.4.2", item: "Where it was, where it goes and the day it moved", fields: ["moves[].from", "moves[].to", "moves[].on"] },
    { activity: "10.1.4.2", item: "Why it is being moved", fields: ["moves[].why"] },
    { activity: "10.1.4.2", item: "Who held it before and who holds it now", fields: ["handovers[].released_by", "handovers[].accepted_by"] },
    { activity: "10.2.4.3", item: "The date it went into use and how long it should last", fields: ["in_use_on", "useful_life_months"] },
    { activity: "10.3.2.4", item: "When it was bought and when it was put to use", fields: ["acquired", "in_use_on"] },
    { activity: "10.4.1.2", item: "What the old item would fetch today", fields: ["worth[].amount", "worth[].as_of"] },
  ],
};

/** What the maintenance plan gains, because it keeps the large things the business plans to buy: the drafted capital-plan is no type of its own (Torian, 2026-12-26). */
export const MAINTENANCE_PLAN_GAINS: { readonly refs: readonly { readonly field: string; readonly to: string }[]; readonly closes: readonly Closes[] } = {
  refs: [{ field: "capital_lines[].guaranteed_by", to: "people" }, { field: "capital_lines[].purchase_orders", to: "purchase-order" }],
  closes: [
    { activity: "10.2.1.2", item: "Money already promised to suppliers but not yet paid", fields: ["capital_lines[].purchase_orders"] },
    { activity: "10.2.1.3", item: "Whether a founder guarantees the loan personally", fields: ["capital_lines[].guaranteed_by"] },
  ],
};

/** Types another function's draft owns, or that are shared. Assets needs them and does not specify them. */
export const OWNED_ELSEWHERE: Readonly<Record<string, string>> = {
  ranking: "shared", "obligation-assessment": "shared", "design-specification": "shared", "supplier-contract": "shared", "data-erasure": "shared", "technical-document": "shared",
  "variance-explanation": "finance", "supplier-check": "supply-chain", "freight-document": "supply-chain", "ehs-event": "capabilities",
};
