p = "SCAFFOLD_1_1_1_2026-12-12.md"
s = open(p).read()
a = s.index("## 8. The data tree, the catalog and the engine")
b = s.index("## 9. Reports: records first")
new = """## 8. The venture tree the customer receives

Correction (Torian, Dec 12, 2026): the folder tree that matters is the one the customer receives: the scaffolding for their venture. It contains only their records, READMEs and saved reports. No catalog, no code, no tenants/ wrapper. It is organised as the 13 PCF functions, and only 1.1.1 is defined so far.

Diagram: SCAFFOLD_1_1_1_tree_2026-12-12.png (also .svg), made by engine/tools/draw_tree_diagram.py. It shows only the customer's venture tree.

![venture tree](SCAFFOLD_1_1_1_tree_2026-12-12.png)

The catalog (engine/catalog/) and the engine (engine/) are internal to Naive and are not part of the deliverable.

### venture/acme/ (the deliverable)

~~~
venture/acme/
  README.md                                   what the venture tree is, how to read it
  strategy/                                   PCF 1  Develop Vision and Strategy
    README.md
    business-concept/                         PCF 1.1
      README.md
      external-environment/                   PCF 1.1.1
        README.md
        competitors/
          README.md
          stripe.json                         example: acme's tenant record about Stripe
          _empty.json                         scaffolding default, all unwritten
        substitutes/
          README.md
          _empty.json
        comparison-dimensions.json            single-instance tenant record, empty
        market-analysis.json                  single-instance tenant record, empty
        reports/
          README.md                           saved reports, any format; none yet
  products/README.md                          PCF 2   not defined yet
  marketing-and-sales/README.md               PCF 3   not defined yet
  supply-chain/README.md                      PCF 4   not defined yet
  service-delivery/README.md                  PCF 5   not defined yet
  customer-service/README.md                  PCF 6   not defined yet
  people/README.md                            PCF 7   not defined yet
  technology/README.md                        PCF 8   not defined yet
  finance/README.md                           PCF 9   not defined yet
  assets/README.md                            PCF 10  not defined yet
  risk-and-compliance/README.md               PCF 11  not defined yet
  external-relationships/README.md            PCF 12  not defined yet
  business-capabilities/README.md             PCF 13  not defined yet
~~~

### Checker

- Instances are read from venture/acme (tenant) and engine/catalog (catalog).
- **C8** applies to venture/: no code; .json records and README.md only; any document format only inside reports/.
- **C11**: venture/ contains no catalog instance, the 13 function folders exist with READMEs, and tree/ no longer exists.
- Baseline completeness reads the same instances and reports paths under venture/ and engine/catalog/.

"""
s = s[:a] + new + s[b:]
open(p, "w").write(s)
