// What 3.5.5.2 "Provide marketing materials to sales partners/alliances" writes. Which pieces a partner was sent and
// when is kept, so an old piece in a partner's hands can be found.
import { create } from "../../../../../engine/program/acts.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { PublicAssets } from "../../../../../records/types/public-assets.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";
import { MarketingContent } from "../../../../shared/owed.ts";
import { E3_5_5_2 } from "../../../handles.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const reseller: Partner = { id: "test-reseller", status: "active", party: "test-reseller-company", kind: "reseller", purpose: "Sells the test workshop to shops we do not reach" };
const photo = { path: "public/test-photo.jpg", source: "A test photographer", license: "all-rights-reserved", decorative: true };
const named = { path: "public/test-private-name.pdf", source: "Made by the test business", license: "owned", decorative: true };
const files: PublicAssets = { version: "1", assets: [
  { path: "public/test-brochure-1.pdf", source: "Made by the test business", license: "owned", decorative: true },
  named,
  photo,
] };
const terms: PublishTerms = { marks: [{ name: "test-private-name", private: true, why: "This test customer has not agreed to be named" }] };

const sent: Interaction = { id: "partner-materials-test-reseller-2026-05-04", happened_at: "2026-05-04T09:00:00Z", kind: "email", direction: "outbound", about: "Pieces that help it sell the test workshop to shops", party: "test-reseller-company", by: "test-founder", materials: ["public/test-brochure-1.pdf"] };
const stands = [rec(Interaction, sent)];
const again: Interaction = { ...sent, id: "partner-materials-test-reseller-2026-06-01", happened_at: "2026-06-01T09:00:00Z", materials: ["public/test-brochure-2.pdf"] };

export const specification: Specification = {
  activity: E3_5_5_2,
  says: "Each time a person sends a sales partner pieces for its own marketing, one dated interaction keeps which pieces went to whom, when and by whom; that person has read each piece through for private names first, and the pieces themselves stay where they are.",
  inputs: [
    input(Partner, ["party", "status", "purpose"], {
      missing: { answer: "stop", says: "With no partner there is nobody to send anything to. The next run after the first partner has something to do." },
      notGoodEnough: { answer: "wait", days: 30, when: "the partner is only proposed", says: "Nothing is sent before the partnership is agreed. After 30 days whoever holds the relationship is asked how it stands." },
      changed: { answer: "go-on", says: "What was sent stays as it was written. Another purpose is looked at when the next pieces are chosen." },
      takenBack: { answer: "stop", says: "A partner that has ended is sent nothing more." },
    }),
    input(PublicAssets, ["assets"], {
      missing: { answer: "wait", days: 14, says: "There is no piece to send yet, so it waits for the first one and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "no piece has a licence that lets others use it and is free of private names", says: "Passing on a piece we may not share, or one that names somebody who has not agreed to it, is a breach. Such a piece is left out, and when no other is left, whoever added them is asked for one the partner may use." },
      changed: { answer: "start-again", says: "A new piece, or a new version under a name of its own, is sent as a new interaction. The one before it stays as it was written. A piece changed under the same name counts as sent." },
      takenBack: { answer: "wait", days: 14, says: "A piece that was taken down is not sent, so it waits for another." },
    }),
    input(PublishTerms, ["marks"], {
      missing: { answer: "ask-its-maker", days: 7, says: "Without the list nobody can check a piece for private names, so nothing is sent and whoever keeps the list is asked for it. A list with no names on it is an answer, and no list is not." },
      notGoodEnough: { answer: "go-on", when: "a name on the list does not say whether it is private", says: "It is treated as private, so a piece that carries it is not sent." },
      changed: { answer: "go-on", says: "What was sent stays as it was written. A name that is private from now on keeps its pieces out of the next send." },
      takenBack: { answer: "ask-its-maker", days: 7, says: "With the list gone nothing can be checked, so nothing is sent until whoever keeps it gives a new one." },
    }),
  ],
  notYet: [
    { input: MarketingContent, meanwhile: "The pieces are the files in the register of what the business publishes. The register does not say who read them, so the person who sends them reads each one first." },
    { input: Contract, meanwhile: "The person who sends the pieces answers for what the agreement with the partner allows." },
    { input: Relationship, meanwhile: "Who the partner is and whether it is active is read from the partner record." },
  ],
  writes: [writes(create(Interaction, "id", { ids: ["partner-materials-"] }), Interaction, {
    id: { by: "code", from: [], says: "It starts with partner-materials, then the partner and the day, so one send is kept once." },
    happened_at: { by: "code", from: [], says: "The time the note is opened for the send. Whoever sent the pieces puts another time there if they went at another. A note that names no sender and no pieces counts as nothing sent." },
    kind: { by: "code", from: [], says: "An email. Whoever sent the pieces changes that if they went another way." },
    direction: { by: "code", from: [], says: "Outbound, because the business sends it." },
    about: { by: "worker", from: ["partner.purpose"], says: "What the pieces are for, in one line." },
    party: { by: "code", from: ["partner.party"], says: "The partner's company, by reference and with no contact details." },
    by: { by: "person", from: [], says: "The person who read the pieces through and sent them. Only they know that they did." },
    materials: { by: "person", from: ["public-assets.assets[].path", "public-assets.assets[].license", "publish-terms.marks[].name", "publish-terms.marks[].private"], says: "The pieces that went, picked by the person who sends them. The question shows only pieces we may share and the names that must stay private, and asks the person to look for those names inside each piece. Code refuses a piece we may not share and one whose file name or source has a private name in it." },
  })],
  stillNeeds: [
    { type: "marketing-content.partner_use", says: "The ready made pieces with their form, how to use each one and what the partner may change in it." },
  ],
  toBeBuilt: [{ record: Relationship, says: "That the partner has what it needs to sell, as part of how the relationship stands." }],
  closes: ["Which pieces each partner was sent and when"],
  example: {
    now: "2026-05-04T09:00:00Z",
    business: [rec(Partner, reseller), rec(PublicAssets, files), rec(PublishTerms, terms)],
    leaves: stands,
    missing: [{ input: Partner, set: null }, { input: PublicAssets, set: null }, { input: PublishTerms, set: null }],
    notGoodEnough: [
      { input: Partner, set: { status: "proposed" } },
      { input: PublicAssets, set: { assets: [photo] } },
      { input: PublicAssets, set: { assets: [named] } },
      { input: PublicAssets, set: { assets: [{ ...named, path: "public/test-poster.pdf", source: "A picture of Test Private Name" }] } },
      { input: PublishTerms, set: { marks: [{ name: "test-private-name" }] }, leaves: stands },
      { input: PublishTerms, set: { marks: [{ name: "test-private-name" }, { name: "test-brochure-1" }] }, modelSays: stands, leaves: [] },
    ],
    changed: [
      { input: Partner, set: { purpose: "Sells the test workshop to test schools" }, leaves: stands },
      { input: PublicAssets, set: { assets: [{ path: "public/test-brochure-2.pdf", source: "Made by the test business", license: "owned", decorative: true }] }, now: "2026-06-01T09:00:00Z", leaves: [rec(Interaction, sent), rec(Interaction, again)] },
      { input: PublishTerms, set: { marks: [...terms.marks, { name: "test-other-name", private: true }] }, leaves: stands },
    ],
    takenBack: [{ input: Partner, set: { status: "retired" } }, { input: PublicAssets, set: { assets: [] } }, { input: PublishTerms, set: null }],
  },
};
