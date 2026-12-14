// The idea profile record type (idea-profile.schema.json): what a conversation-first onboarding read out of a
// person's own words about one idea of theirs (EE-279).
import { Schema } from "effect";
import { dateTime, dependentRequired, nonEmpty, nonNeg, pat, slugId, unique, unit, when } from "./lib.ts";

const slotRules = [
  dependentRequired({ confirmed_by: ["confirmed", "confirmed_at"], confirmed_at: ["confirmed", "confirmed_by"] }),
  when({ has: ["source"], eq: { source: "person" } }, { eq: { confidence: 1 } }, "A value the person stated is certain"),
  when({ has: ["source"], eq: { source: "inferred" } }, { require: ["words"] }, "An inferred value carries the words it was read from"),
  when({ has: ["confirmed"], eq: { confirmed: true } }, { require: ["confirmed_by", "confirmed_at"] }, "A confirmed slot names who confirmed it and when"),
] as const;

/** One slot of the profile: what was read, how sure the reading is, and the words behind it. `value` is the slot's own shape. */
const slot = <V extends Schema.Top>(value: V, description: string) => Schema.Struct({
  value: value.annotateKey({ description: "What the slot holds, in this slot's own shape." }),
  confidence: unit.annotate({ description: "How sure the reading is, from 0 to 1. It is the model's own number, so a value the person stated themselves (source person) is 1." }),
  source: Schema.Literals(["inferred", "person"]).annotate({ description: "inferred: a model read it out of what the person said. person: the person stated or picked it." }),
  confirmed: Schema.optionalKey(Schema.Boolean.annotate({ description: "The person has looked at this value and stands behind it. Only a person sets it." })),
  confirmed_by: Schema.optionalKey(nonEmpty.annotate({ description: "The person who confirmed it, by their person id or name. Only a person sets it." })),
  confirmed_at: Schema.optionalKey(dateTime.annotate({ description: "When the person confirmed it." })),
  words: Schema.optionalKey(nonEmpty.annotate({ description: "The person's own words this value was read from, quoted verbatim. An inferred value always carries them, so no reading in the profile rests on the model alone." })),
}).annotate({ description }).check(...slotRules);

const Industry = Schema.Struct({
  system: Schema.Literal("naics").annotate({ description: "NAICS (North American Industry Classification System), production-oriented. The codes are packages/naive/src/functions/naics.json." }),
  code: pat("^\\d{2,6}$").annotate({ description: "The NAICS code, two to six digits." }),
  label: Schema.optionalKey(nonEmpty.annotate({ description: "The code's title, as the person reads it." })),
}).annotate({
  identifier: "industry",
  description: "What the business would produce, as an industry code. The same shape as venture.json industry, so resolve copies it across: NAICS at any level from two to six digits. Census publishes three sectors as a range (31-33, 44-45, 48-49), which no business records, so a person who says \"manufacturing\" narrows to a subsector.",
});

const Customer = Schema.Struct({
  type: Schema.Literals(["business", "consumer", "government", "mixed"]).annotate({ description: "The customer_type of the market record (packages/naive/src/records/market-anatomy.schema.json)." }),
  segment: Schema.optionalKey(nonEmpty.annotate({ description: "Which of them, in the person's words: households, restaurants, county road crews." })),
}).annotate({ identifier: "customer", description: "Who would buy: the customer type the market record uses, and the segment in the person's own words." });

const Place = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("online").annotate({ description: "The business has no place of its own: it works wherever its customers are." }) }),
  Schema.Struct({
    kind: Schema.Literal("label").annotate({ description: "A place in the person's own words, with no code behind it yet." }),
    label: nonEmpty.annotate({ description: "The place as the person said it: \"near Austin\", \"the Rio Grande Valley\"." }),
  }),
], { mode: "oneOf" }).annotate({
  identifier: "place",
  description: "Where the business would work. Online has no place; anything else is a free label until the places reference is built, after which a label becomes a country, state, metro or county code.",
});

const Member = Schema.Struct({
  name: nonEmpty.annotate({ description: "What the person calls them. A person of the workspace may not exist yet, so this is a name and not an id." }),
  skills: Schema.optionalKey(unique(nonEmpty).annotate({ description: "What they can do, in plain words. O*NET skill ids are not imported (not built)." })),
  hours_per_week: Schema.optionalKey(nonNeg.annotate({ description: "Hours a week they would give the business." })),
}).annotate({
  identifier: "member",
  description: "One person who would do the work. The same two fields the business's people record keeps (skills and hours_per_week), because a confirmed team seeds it on resolve.",
});

const Resources = Schema.Struct({
  money_on_hand: Schema.optionalKey(Schema.Struct({
    amount: nonNeg,
    currency: pat("^[A-Z]{3}$").annotate({ description: "ISO 4217 code, such as USD." }),
  }).annotate({ description: "Money the person can put in now." })),
  land: Schema.optionalKey(nonEmpty.annotate({ description: "Land they hold, in their words: \"five acres outside Elgin\"." })),
  equipment: Schema.optionalKey(unique(nonEmpty).annotate({ description: "Equipment they hold, in their words." })),
  existing_customers: Schema.optionalKey(nonEmpty.annotate({ description: "Who already buys from them, in their words. A business that has none says so, and a slot nobody filled is absent." })),
  income_needed_by: Schema.optionalKey(pat("^\\d{4}-(0[1-9]|1[0-2])$").annotate({ description: "The month the business has to pay the person by, as YYYY-MM. A month and not a date, because that is how people say it." })),
}).annotate({ identifier: "resources", description: "What the person already has and what they need. Every field is optional: what nobody said is absent, not zero." });

export const IdeaProfile = Schema.Struct({
  idea: slugId.annotate({ description: "The founder-idea this profile belongs to: the id in people/<person-id>/ideas/<id>.json, which is also the file's own name before .profile.json." }),
  updated: Schema.optionalKey(dateTime.annotate({ description: "When a slot last changed." })),
  slots: Schema.Struct({
    industry: Schema.optionalKey(slot(Industry, "What the business would produce, as a NAICS code.")),
    offering: Schema.optionalKey(slot(unique(nonEmpty).check(Schema.isMinLength(1)), "What it would sell, in plain words. NAPCS codes are not built (plan item 2).")),
    customer: Schema.optionalKey(slot(Customer, "Who would buy it.")),
    problem: Schema.optionalKey(slot(nonEmpty, "The problem it would solve, in the person's words. It becomes foundation/problem.json as a hypothesis on resolve, never as a finding.")),
    revenue: Schema.optionalKey(slot(nonEmpty, "How it would make money, in the person's words. The same words become the product card's revenue_description on resolve; the St. Gallen business model blocks are matched later (EE-268).")),
    place: Schema.optionalKey(slot(Place, "Where it would work.")),
    team: Schema.optionalKey(slot(Schema.Array(Member).check(Schema.isMinLength(1)), "Who would do the work, with their skills and hours a week.")),
    practice: Schema.optionalKey(slot(nonEmpty, "How the work would be done, across industry codes: regenerative, organic, mobile. A practices vocabulary with its certifying bodies is not built (plan item 4), so this is a plain term.")),
    resources: Schema.optionalKey(slot(Resources, "What the person already has and the month they need income by.")),
    ambition: Schema.optionalKey(slot(Schema.Literals(["hobby", "survival", "lifestyle", "managed-growth", "aggressive-growth"]), "How far the business means to go. The tiers of the ambition-tier framework, as venture.json ambition holds them; it becomes the scale goal on resolve.")),
  }).annotate({ description: "The ten slots of the idea generator's asked components (EE-278). An absent slot is one nobody has filled." }),
}).annotate({
  title: "Idea profile",
  description: "What a conversation-first onboarding read out of a person's own words about one idea of theirs (EE-279), at people/<person-id>/ideas/<id>.profile.json, beside the founder-idea it belongs to. The idea's text stays in that record, verbatim (EE-114); this one holds the ten slots the idea generator asks for, each with the value, how sure the reading is, whether the person or the model put it there, whether the person has confirmed it, and the words it came from. A slot nobody filled is absent, never guessed. Only a person confirms a slot, so confirmed, confirmed_by and confirmed_at are a person's to set. The router serves no workspace-level record, so naive idea (packages/naive/src/engine/idea.ts) is the write path that enforces it: each slot is a node of the idea-slot kind (packages/naive/src/engine/kinds/idea-slot.ts), and an agent that confirms, sets or clears one is refused. The slots are also where the business's own records come from when a person runs naive capture resolve: industry seeds venture.json industry and ambition venture.json ambition, which are built; revenue would seed the product card's revenue_description, team the people record's skills and hours_per_week, and ambition the scale goal, which are not built.",
});
export type IdeaProfile = typeof IdeaProfile.Type;
