// Each rule of the exposure check, broken on made-up record types and one made-up document, and the real catalog.
//   node packages/naive/src/checks/check-document-exposure-test.ts
import { catalog, type Kind } from "../engine/documents.ts";
import { recordPaths, type RecordPaths, type Section } from "../engine/document-sources.ts";
import { readDataModel } from "../records/index.ts";
import { aboutParty, BASELINE, exposuresOf, keyOf, outsideOf, over, type TypeRefs } from "./check-document-exposure.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

// Who is outside: the audience file's clearance decides, and no name is kept in the check.
const outside = outsideOf([{ id: "founder", clearance: "internal" }, { id: "board", clearance: "internal" }, { id: "customer", clearance: "partner" }, { id: "public", clearance: "public" }]);
ok("an audience cleared for partner or public is outside, and one cleared internal is not", JSON.stringify(outside) === JSON.stringify(["customer", "public"]), outside);

// What is about a party: read from refs alone.
const made: readonly TypeRefs[] = [
  { id: "party" },
  { id: "people" },
  { id: "customer", refs: [{ field: "party", to: "party" }] },
  { id: "opportunity", refs: [{ field: "icp", to: "icp" }, { field: "customer", to: "customer" }] },
  { id: "quote", refs: [{ field: "opportunity", to: "opportunity" }] },
  { id: "timesheet", refs: [{ field: "person", to: "people" }] },
  { id: "service-offer", refs: [{ field: "product", to: "product" }] },
  { id: "customer-journey" },
];
const about = aboutParty(made);
ok("the party master is about a party", about("party") === "is party");
ok("a record type that points at a party is about it", about("customer") === "party -> party", about("customer"));
ok("a record type that points at a relationship record is about its party", about("opportunity") === "customer -> customer", about("opportunity"));
ok("a record type that points at one of the business's own people is about a party", about("timesheet") === "person -> people", about("timesheet"));
ok("a record type two refs from a relationship record is not counted, so the measure is a floor", about("quote") === null, about("quote"));
ok("a record type with no ref to a party is not about one", about("service-offer") === null);
ok("a name that only sounds like a party decides nothing", about("customer-journey") === null);
ok("a record type the model does not hold is not about a party", about("nothing") === null);

// What gathers, in a document for someone outside.
const types: readonly RecordPaths[] = [
  { id: "opportunity", paths: ["sales/opportunities/*.json"] },
  { id: "service-offer", paths: ["service-delivery/offers/*.json"] },
  { id: "mission", paths: ["strategy/mission.json"] },
];
const kind = (audience: readonly string[], sections: readonly Section[]): Kind => ({ id: "test-document", title: "Test document", audience, sections } as unknown as Kind);
const referrals = { id: "referrals", from: "sales/opportunities/*.json" } as Section;
const offers = { id: "offers", from: "service-delivery/offers/*.json" } as Section;
const found = (audience: readonly string[], sections: readonly Section[]) => exposuresOf([kind(audience, sections)], types, outside, about);
ok("a document for a customer that gathers every opportunity is an exposure about a party",
  found(["customer"], [referrals]).length === 1 && found(["customer"], [referrals])[0]?.about === "customer -> customer", found(["customer"], [referrals]));
ok("the same section in a document for the founder alone is not listed", found(["founder"], [referrals]).length === 0);
ok("a document for the founder and a customer is listed, naming only the outside audience",
  JSON.stringify(found(["founder", "customer"], [referrals])[0]?.audiences) === JSON.stringify(["customer"]));
ok("a gathered record type that is not about a party is listed and not marked", found(["public"], [offers]).length === 1 && found(["public"], [offers])[0]?.about === null);
ok("a section that reads one record does not gather", found(["public"], [{ id: "mission", from: "strategy/mission.json", field: "statement" } as Section]).length === 0);
ok("a hole and a written section gather nothing", found(["public"], [{ id: "a", hole: "what a person fills" } as Section, { id: "b", write: "prose" } as Section]).length === 0);

// The baseline may only shrink.
const one = found(["customer"], [referrals]);
ok("an exposure about a party that the baseline does not hold fails", over(one, []).length === 1 && over(one, [])[0]?.includes("is new"), over(one, []));
ok("an exposure the baseline holds passes", over(one, [keyOf(one[0]!)]).length === 0);
ok("a line of the baseline that no longer gathers must be removed", over([], [keyOf(one[0]!)]).some((o) => o.includes("remove its line")));
ok("a gathered record type that is not about a party never fails", over(found(["public"], [offers]), []).length === 0);

// The real catalog.
const model = readDataModel();
const realAbout = aboutParty(model.records as readonly TypeRefs[]);
const real = exposuresOf(catalog().kinds, recordPaths(model.records), ["investor", "lender", "advisor", "counsel", "customer", "partner", "supplier", "regulator", "public"], realAbout);
const party = real.filter((e) => e.about !== null).map(keyOf);
ok("the real catalog's exposures about a party are the ones the baseline names", over(real).length === 0 && party.length === BASELINE.length, party);
ok("no document for someone outside gathers every record of a type about a party, so the baseline is empty", party.length === 0 && BASELINE.length === 0, party);
const program = catalog().kinds.filter((k) => k.id === "partner-program");
const untied = program.map((k): Kind => ({ ...k, sections: k.sections.map((s) => { const { where: _where, ...rest } = s; return rest; }) }));
const untiedFound = exposuresOf(untied, recordPaths(model.records), ["partner"], realAbout).filter((e) => e.about !== null).map(keyOf);
ok("the partner program with its referrals untied from the reader is an exposure again", over(exposuresOf(program, recordPaths(model.records), ["partner"], realAbout)).length === 0 && JSON.stringify(untiedFound) === '["partner-program#referrals opportunity"]', untiedFound);
ok("an opportunity is about a party because the data model's refs say so", realAbout("opportunity") !== null && realAbout("service-offer") === null, realAbout("opportunity"));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
