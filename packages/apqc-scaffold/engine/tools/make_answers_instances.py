# SUPERSEDED (Dec 12, 2026, ownership update): see tools/make_ownership_instances.py; this one writes the old layout and the old record field.
# Generator for the answers update (Torian, Dec 12, 2026, pt879u). Supersedes make-instances.ts and make-t02-instances.ts
# for industry, market, regulation, jurisdiction and company v3 data. Run once: python3 tools/make_answers_instances.py
import json, hashlib, pathlib, copy
ROOT = pathlib.Path(__file__).resolve().parents[2]
CAT = ROOT / "engine/catalog"
EE = ROOT / "venture/acme/strategy/business-concept/external-environment"
CW = "naive.catalog-writer"
def dump(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, indent=2) + "\n")
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def W(v, w, at): return {"state": "written", "value": v, "writer": w, "at": at}
U = {"state": "unwritten"}
SRC = {"url": "https://example.org/rules", "fetched_at": "2026-12-12T14:00:00Z", "quote": "licence required", "page_hash": "sha256:0000", "source_class": "official-primary", "basis": "stated"}
def rated(r): return {"rating": r, "evidence": [SRC], "true_on": "2026-12-12"}
T1, T2 = "2026-12-12T14:00:00Z", "2026-12-12T15:00:00Z"
APPROVED = {CW: {"state": "approved", "by": "naive", "at": T2}}
IND_CELLS = ["rivalry", "supplier_power", "threat_of_substitutes", "buyer_power", "capital_intensity", "time_to_revenue_days", "clockspeed", "threat_of_entrants", "cost_of_error"]

# ---- catalog: industry (rewritten v1; all cells now written only by the catalog writer)
dump(CAT / "industries/_empty.json", {"record": "industry.catalog", "scope": "catalog", "key": {"id": U}, "properties": {n: U for n in ["id"] + IND_CELLS}, "review": {}})
props = {n: U for n in ["id"] + IND_CELLS}
props["id"] = W("payments", CW, T1)
props["rivalry"] = W(rated("high"), CW, T1)
props["capital_intensity"] = W(rated("medium"), CW, T1)
props["time_to_revenue_days"] = W(rated(180), CW, T1)
props["clockspeed"] = W(rated("fast"), CW, T1)
props["cost_of_error"] = W(rated("costly"), CW, T1)
dump(CAT / "industries/payments/v1.json", {"record": "industry.catalog", "scope": "catalog", "key": {"id": {"state": "written", "value": "payments"}}, "properties": props, "review": APPROVED, "version": 1, "previous_sha256": None})

# ---- catalog: industry-regulation (new)
RP = ["id", "industry", "jurisdiction", "regulation"]
dump(CAT / "industry-regulations/_empty.json", {"record": "industry-regulation.catalog", "scope": "catalog", "key": {"id": U}, "properties": {n: U for n in RP}, "review": {}})
dump(CAT / "industry-regulations/payments--US/v1.json", {"record": "industry-regulation.catalog", "scope": "catalog", "key": {"id": {"state": "written", "value": "payments--US"}},
     "properties": {"id": W("payments--US", CW, T1), "industry": W("payments", CW, T1), "jurisdiction": W("US", CW, T1), "regulation": W(rated("licensed"), CW, T1)},
     "review": APPROVED, "version": 1, "previous_sha256": None})

# ---- catalog: market (new)
MP = ["id", "definition", "total_market_size", "sources[]"]
dump(CAT / "markets/_empty.json", {"record": "market.catalog", "scope": "catalog", "key": {"id": U}, "properties": {n: U for n in MP}, "review": {}})
dump(CAT / "markets/us-online-payments/v1.json", {"record": "market.catalog", "scope": "catalog", "key": {"id": {"state": "written", "value": "us-online-payments"}},
     "properties": {"id": W("us-online-payments", CW, T1), "definition": W("online card and account-to-account payment processing bought by US merchants", CW, T1),
                    "total_market_size": W({"amount": 100000000000, "currency": "USD", "year": 2026, "sources": [SRC]}, CW, T1), "sources[]": W([SRC], CW, T1)},
     "review": APPROVED, "version": 1, "previous_sha256": None})

# ---- catalog: company stripe v3 (products with stable ids, key_people names)
v2p = CAT / "companies/stripe/v2.json"
v3 = copy.deepcopy(json.loads(v2p.read_text()))
T3 = "2026-12-12T17:00:00Z"
v3["properties"]["products[]"] = W([
    {"id": "payments", "name": "Stripe Payments", "for": "online merchants", "does": ["accepts card and wallet payments"], "pricing": {"model": "usage"}},
    {"id": "billing", "name": "Stripe Billing", "for": "subscription businesses", "does": ["recurring invoicing"], "pricing": {"model": "usage"}},
], CW, T3)
v3["properties"]["key_people[]"] = W([{"name": "Patrick Collison", "title": "CEO"}, {"name": "John Collison", "title": "President"}], CW, T3)
v3["review"] = {CW: {"state": "draft"}}
v3["version"] = 3
v3["previous_sha256"] = sha(v2p)
dump(CAT / "companies/stripe/v3.json", v3)

# ---- lock
lock = json.loads((CAT / "versions.lock.json").read_text())
lock["companies"]["stripe"] = {"latest": 3, "tip_sha256": sha(CAT / "companies/stripe/v3.json")}
lock["industries"]["payments"] = {"latest": 1, "tip_sha256": sha(CAT / "industries/payments/v1.json")}
lock["industry-regulations"] = {"payments--US": {"latest": 1, "tip_sha256": sha(CAT / "industry-regulations/payments--US/v1.json")}}
lock["markets"] = {"us-online-payments": {"latest": 1, "tip_sha256": sha(CAT / "markets/us-online-payments/v1.json")}}
dump(CAT / "versions.lock.json", lock)

# ---- venture: company relationship entries gain against_company_product (unwritten; the entry pins v1, which has no product ids)
sp = EE / "companies/stripe.json"
d = json.loads(sp.read_text())
for e in d["relationships"]:
    e2 = {}
    for k, v in e.items():
        if k == "company_version_at_entry": e2["against_company_product"] = U
        e2[k] = v
    e.clear(); e.update(e2)
dump(sp, d)

# ---- venture: market analysis (one file per market), industry pointer, jurisdictions, comparison-dimensions venture-wide
old = EE / "market-analysis.json"
if old.exists(): old.unlink()
T4 = "2026-12-12T14:40:00Z"
MA = ["segments[]", "serviceable_market", "obtainable_market", "market_version_at_entry"]
dump(EE / "markets/_empty.json", {"record": "market-analysis.tenant", "scope": "tenant", "key": {"tenant": U, "marketId": U}, "properties": {n: U for n in MA}, "review": {}})
dump(EE / "markets/us-online-payments.json", {"record": "market-analysis.tenant", "scope": "tenant", "key": {"tenant": {"state": "written", "value": "acme"}, "marketId": {"state": "written", "value": "us-online-payments"}},
     "properties": {"segments[]": W(["us-adults-25-34"], "1.1.1.9", T4), "serviceable_market": W({"amount": 4000000000, "currency": "USD", "year": 2026, "sources": [SRC]}, "1.1.1.9", T4),
                    "obtainable_market": W({"amount": 40000000, "currency": "USD", "year": 2026, "sources": [SRC]}, "1.1.1.9", T4), "market_version_at_entry": W(1, "1.1.1.9", T4)},
     "review": {"1.1.1.9": {"state": "draft"}}})
dump(EE / "industries/_empty.json", {"record": "industry-relationship.tenant", "scope": "tenant", "key": {"tenant": U, "industryId": U}, "properties": {"industry_version_at_entry": U}, "review": {}})
dump(EE / "industries/payments.json", {"record": "industry-relationship.tenant", "scope": "tenant", "key": {"tenant": {"state": "written", "value": "acme"}, "industryId": {"state": "written", "value": "payments"}},
     "properties": {"industry_version_at_entry": W(1, "1.1.1.2", T4)}, "review": {"1.1.1.2": {"state": "draft"}}})
dump(EE / "jurisdictions.json", {"record": "jurisdictions.tenant", "scope": "tenant", "key": {"tenant": {"state": "written", "value": "acme"}},
     "properties": {"jurisdictions[]": W(["US"], "1.1.1.5", T4)}, "review": {"1.1.1.5": {"state": "draft"}}})
dump(EE / "comparison-dimensions.json", {"record": "comparison-dimensions.tenant", "scope": "tenant", "key": {"tenant": U}, "properties": {"dimensions[]": U}, "review": {}})

# ---- baseline v1 (draft) pins the latest versions of every essential catalog record acme includes
bp = EE / "baselines/v1.json"
b = json.loads(bp.read_text())
b["pins"] = {"company.catalog": {"stripe": 3}, "trend.catalog": {"instant-payments-adoption": 2}, "demographic-segment.catalog": {"us-adults-25-34": 1},
             "signals.catalog": {"stripe": 1}, "industry.catalog": {"payments": 1}, "industry-regulation.catalog": {"payments--US": 1}, "market.catalog": {"us-online-payments": 1}}
dump(bp, b)
print("ok")
