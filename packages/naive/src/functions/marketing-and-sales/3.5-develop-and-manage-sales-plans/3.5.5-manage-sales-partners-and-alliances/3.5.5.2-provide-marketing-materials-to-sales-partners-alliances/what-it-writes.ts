// What 3.5.5.2 "Provide marketing materials to sales partners/alliances" is to write. It is specified and not built: nothing
// keeps which pieces a partner was sent or when, so an old piece in a partner's hands cannot be found.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { PublicAssets } from "../../../../../records/types/public-assets.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";
import { MarketingContent, PartnerAgreement } from "../../../../shared/owed.ts";
import { E3_5_5_2 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

const reseller: Partner = { id: "test-reseller", status: "active", party: "test-reseller-company", kind: "reseller", purpose: "Sells the test workshop to shops we do not reach" };
const files: PublicAssets = { version: "1", assets: [
  { path: "public/test-brochure-1.pdf", source: "Made by the test business", license: "owned", decorative: true },
  { path: "public/test-private-name.pdf", source: "Made by the test business", license: "owned", decorative: true },
] };
const terms: PublishTerms = { marks: [{ name: "test-private-name", private: true, why: "This test customer has not agreed to be named" }] };

const sent: Interaction = { id: "partner-materials-test-reseller-2026-05-04", happened_at: "2026-05-04T09:00:00Z", kind: "email", direction: "outbound", about: "Pieces for Test Reseller to use in its own marketing", party: "test-reseller-company", by: "founder", materials: ["public/test-brochure-1.pdf"] };
const again: Interaction = { ...sent, id: "partner-materials-test-reseller-2026-06-01", happened_at: "2026-06-01T09:00:00Z", materials: ["public/test-brochure-2.pdf"] };

export const specification: Specification = {
  activity: E3_5_5_2,
  says: "Each time a person agrees to send a sales partner pieces for its own marketing, one dated interaction keeps which pieces went to whom and when; the pieces themselves stay where they are.",
  inputs: [
    input(Partner, ["party", "status", "purpose"], {
      missing: { answer: "stop", says: "With no partner there is nobody to send anything to. The first partner starts it." },
      notGoodEnough: { answer: "wait", days: 30, when: "the partner is only proposed", says: "Nothing is sent before the partnership is agreed. After 30 days whoever holds the relationship is asked how it stands." },
      changed: { answer: "go-on", says: "What was sent stays as it was written. Another purpose is looked at when the next pieces are chosen." },
      takenBack: { answer: "stop", says: "A partner that has ended is sent nothing more." },
    }),
    input(PublicAssets, ["assets"], {
      missing: { answer: "wait", days: 14, says: "There is no piece to send yet, so it waits for the first one and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the licence of the pieces does not let others use them", says: "Passing on a piece we may not share is a breach, so whoever added it is asked for one the partner may use." },
      changed: { answer: "start-again", says: "A new version of a piece is sent as a new interaction. The one before it stays as it was written." },
      takenBack: { answer: "wait", days: 14, says: "A piece that was taken down is not sent, so it waits for another." },
    }),
    input(PublishTerms, ["marks"], {
      missing: { answer: "go-on", says: "No list means no name was marked as private, and a person still sees every send before it goes." },
      notGoodEnough: { answer: "go-on", when: "a name on the list does not say whether it is private", says: "It is treated as private, so a piece that carries it is held back." },
      changed: { answer: "go-on", says: "What was sent stays as it was written. A name that is private from now on keeps its pieces out of the next send." },
      takenBack: { answer: "go-on", says: "A name that is no longer private holds nothing back." },
    }),
  ],
  notYet: [
    { input: MarketingContent, meanwhile: "The pieces are the files the business already publishes, so nothing unapproved can be sent." },
    { input: PartnerAgreement, meanwhile: "The person who agrees to the send answers for what the agreement allows." },
    { input: Relationship, meanwhile: "Who the partner is and whether it is active is read from the partner record." },
  ],
  writes: [writes(create(Interaction, "id", { ids: ["partner-materials-"] }), Interaction, {
    id: { by: "code", from: [], says: "It starts with partner-materials, then the partner and the day, so one send is kept once." },
    happened_at: { by: "code", from: [], says: "The day and time it was sent. Nothing is written before that." },
    kind: { by: "code", from: [], says: "How it was sent, such as by email." },
    direction: { by: "code", from: [], says: "Outbound, because the business sends it." },
    about: { by: "worker", from: ["partner.purpose"], says: "What the pieces are for, in one line." },
    party: { by: "code", from: ["partner.party"], says: "The partner's company, by reference and with no contact details." },
    by: { by: "code", from: [], says: "The person who agreed to the send." },
    materials: { by: "worker", from: ["partner.purpose", "public-assets.assets[].path", "public-assets.assets[].license", "publish-terms.marks[].name", "publish-terms.marks[].private"], says: "The pieces that fit what the partner does for us. Code refuses one we may not share and one that carries a private name." },
  })],
  stillNeeds: [
    { type: "marketing-content.partner_use", says: "The ready made pieces with their form, how to use each one and what the partner may change in it." },
    { type: "relationship", says: "That the partner has what it needs to sell, as part of how the relationship stands." },
  ],
  closes: ["Which pieces each partner was sent and when"],
  example: {
    business: [rec(Partner, reseller), rec(PublicAssets, files), rec(PublishTerms, terms)],
    leaves: [rec(Interaction, sent)],
    missing: [
      { input: Partner, set: null },
      { input: PublicAssets, set: null },
      { input: PublishTerms, set: null, leaves: [rec(Interaction, { ...sent, materials: ["public/test-brochure-1.pdf", "public/test-private-name.pdf"] })] },
    ],
    notGoodEnough: [
      { input: Partner, set: { status: "proposed" } },
      { input: PublicAssets, set: { assets: [{ path: "public/test-photo.jpg", source: "A test photographer", license: "all-rights-reserved", decorative: true }] } },
    ],
    changed: [{ input: PublicAssets, set: { assets: [{ path: "public/test-brochure-2.pdf", source: "Made by the test business", license: "owned", decorative: true }] }, leaves: [rec(Interaction, sent), rec(Interaction, again)] }],
    takenBack: [{ input: Partner, set: { status: "retired" } }],
  },
};
