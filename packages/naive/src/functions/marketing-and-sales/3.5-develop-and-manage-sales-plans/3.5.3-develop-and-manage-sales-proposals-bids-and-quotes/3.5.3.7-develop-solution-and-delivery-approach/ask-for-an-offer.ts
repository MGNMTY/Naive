// 3.5.3.7 "Develop solution and delivery approach": asks for a new service offer when none we have covers what one buyer
// wants to achieve. Whether one does is the worker's reading, and an empty answer says that one does.
import { create, modify, own, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, ofOwn, task, type Brief, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { E3_5_3_7 } from "../../../handles.ts";
import { isUnder, isWaiting, nextId, under } from "../../../records-under-one-name.ts";
import { all, fileOf, refusedIn, verdict } from "../../../what-a-run-reads.ts";
import { notLost, shown, text, without } from "../what-a-bid-rests-on.ts";

const ABOUT = `Write about in a few plain sentences. First what the offer must do for this buyer, whose sale it is for and what brings the buyer to us. Then which offer we have comes nearest and what it leaves short, or that we have no offer that can be sold. Then what the new offer can be built on. Call each offer, product and capability by its name, exactly as its record writes it.
An offer that is a draft cannot be sold yet, so say that it is still a draft. A product or a capability that is not live yet can be named only as something to come. Leave out one that is not there: name none, and do not say that it is missing. Promise nothing, and give no price and no date.`;
export const prompts = {
  ask: { id: "askForAnOffer", text: `Read what this buyer wants to achieve and every offer we have. When an offer that is offered already covers it, answer with an empty array, because nothing has to be asked for. Otherwise write one request for a new service offer.
When answered is shown, an earlier request was answered and stands as it is. Write one more only when the buyer wants something else now that no offer covers. When the earlier one still asks for what the buyer wants, answer with an empty array.
${ABOUT}` },
  again: { id: "askForAnOfferAgain", text: `A request for a new service offer is waiting for its answer, and its words are shown as stands. Read what the buyer wants to achieve and every offer we have as they are now.
When the buyer still wants the same and the offers are the same, answer with an empty array. A product or a capability that changed is no reason to write it again. When an offer that is offered now covers the buyer, say so by its name, and that a person can withdraw the request. Otherwise write the request again.
${ABOUT}` },
};

/** A request is named after what it wants and the sale it is about, so one sale has one that waits. */
const WANTS = `wants-${ServiceOffer.id}-`, nameFor = (o: Opportunity): string => `${WANTS}${o.id}`;
const IDS = { ids: [WANTS] } as const, T = { again: "3.5.3.7.N1", ask: "3.5.3.7.N2" } as const;

/** The sales whose buyer has said what they want to achieve: the trouble they are in, or the gain they expect. */
const toServe = (f: Facts): readonly Opportunity[] => all(f, Opportunity).filter((o) => notLost(o) && (text(o.qualification?.pain) || text(o.qualification?.metrics)));
const raisedFor = (f: Facts, o: Opportunity): readonly Request[] => under(all(f, Request), nameFor(o));
const askedFor = (f: Facts, o: Opportunity): Request | undefined => raisedFor(f, o).at(-1);

const offers = (f: Facts): readonly ServiceOffer[] => all(f, ServiceOffer).filter((s) => s.status !== "retired");
const products = (f: Facts): readonly Product[] => all(f, Product).filter((p) => p.status !== "retired");
const abilities = (f: Facts): readonly ProductCapability[] => all(f, ProductCapability).filter((c) => c.status !== "retired");
const inputsOf = (f: Facts, o: Opportunity) => ({
  sale: shown(fileOf(Opportunity, o.id), o, "title", "qualification"),
  offers: offers(f).map((s) => shown(fileOf(ServiceOffer, s.id), s, "name", "includes", "status")),
  products: products(f).map((p) => shown(fileOf(Product, p.id), p, "name", "status")),
  capabilities: abilities(f).map((c) => shown(fileOf(ProductCapability, c.id), c, "name", "status")),
});

/** The sale a request with this id is about. */
const saleFor = (f: Facts, id: string): Opportunity | undefined => toServe(f).find((o) => isUnder(id, nameFor(o)));
/** The records a request rests on: the sale, and what its words name. */
const withBasis = (d: Rec, f: Facts): Rec => {
  const about = String(d.value["about"]), sale = saleFor(f, d.id), named = <R extends { readonly id: string; readonly name: string }>(type: string, records: readonly R[]) => records.filter((r) => about.includes(r.name)).map((r) => `${type}/${r.id}`);
  return { ...d, value: { ...d.value, basis: [...(sale ? [`${Opportunity.id}/${sale.id}`] : []), ...named(ServiceOffer.id, offers(f)), ...named(Product.id, products(f)), ...named(ProductCapability.id, abilities(f))] } };
};
const poorAsk = (d: Rec, f: Facts): string | null =>
  offers(f).length && !offers(f).some((s) => String(d.value["about"]).includes(s.name)) ? `it names none of the offers we have, by the name on record: ${offers(f).map((s) => s.name).join(", ")}` : null;

export const askForAnOffer = activity({
  title: "Develop solution and delivery approach",
  entry: { says: "a sale (opportunity) that is not lost says what its buyer wants to achieve, which whoever works the sale is asked for", reads: [placeOf(Opportunity)], holds: (f) => toServe(f).length > 0 },
  exit: ofOwn("3.5.3", {
    says: "each buyer who says what they want is covered by an offer we have, or a request asks for one",
    reads: [Opportunity, Request, ServiceOffer].map(placeOf),
    check: (f) => {
      const covered = toServe(f).filter((o) => !askedFor(f, o)).map((o) => o.id);
      return verdict(refusedIn(f, T.again, T.ask), covered.length ? `nothing was asked for ${covered.join(", ")}, because an offer we have covers the buyer` : "a request stands for each buyer", [covered.length ? without(f, ServiceOffer, "what we offer") : null]);
    },
  }, own(Request, IDS.ids)),
  tasks: {
    // What waits is gone through before a new request is written, so no words are gone through in the run that wrote them.
    [T.again]: task.worker.generate({
      title: "Go through a request nobody has answered", act: modify(Request, ["about", "basis"], IDS), reads: [Opportunity], mayRead: [ServiceOffer, Product, ProductCapability],
      fills: ["id", "about"], prompt: prompts.again, refuse: poorAsk, finish: withBasis,
      each: (f): readonly Brief[] => toServe(f).flatMap((o) => { const r = askedFor(f, o); return r && isWaiting(r) ? [{ about: r.id, inputs: { ...inputsOf(f, o), stands: r.about } }] : []; }),
    }),
    [T.ask]: task.worker.generate({
      title: "Ask for an offer none we have covers", act: create(Request, "id", IDS), reads: [Opportunity], mayRead: [ServiceOffer, Product, ProductCapability],
      fills: ["id", "about"], prompt: prompts.ask, refuse: poorAsk, finish: withBasis,
      each: (f): readonly Brief[] => toServe(f).flatMap((o) => {
        const was = askedFor(f, o), id = nextId(raisedFor(f, o), nameFor(o), f.today);
        return (was && isWaiting(was)) || id === null ? [] : [{ about: id, inputs: { ...inputsOf(f, o), ...(was ? { answered: { about: was.about, status: was.status } } : {}) }, fixed: { wants: ServiceOffer.id, from: E3_5_3_7, raised: f.today, status: "requested" } }];
      }),
    }),
  },
});
