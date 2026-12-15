# Master design 21: the stakeholder climb, followed all the way through

> MOVED 2026-12-15: this section's pieces now live in [C6](views/C6-the-stakeholder-list.md), [assessments](outside-the-design/assessments.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, nothing built.
Source: the 13 APQC PCF 8.0 definition files on main (`packages/naive/src/functions/pcf-definitions/`, EE-335), parsed into 2,017 elements by `stakeholder-climb/parse_pcf.py`.

## 1. The question

1.1.4.2 Align stakeholders around strategic vision (10035) says: "Map all stakeholders in strategic configurations ... and position the organization relative to them."
"Map" and "position relative to them" need the stakeholders to exist before the work starts. So the list is an input. The question is who produces it.

## 2. What a stakeholder is, by the PCF's own words

- 1.1.4.2: "those entities, associated with the organization that have a direct bearing on its operations and output".
- 7.1.3.3: "the people who can affect or be affected by the organization's actions, objectives, and policies such as the creditors, shareholders, employees, and suppliers" (this is Freeman's 1984 definition).
- 12.4.2 lists the classes: "shareholders, management, customers, suppliers, financiers, government, and the community".
- 12.0 adds: "investors, government and industry, the board of directors, and the general public", and says "This is not related to customer management."

So "stakeholder" is a supertype. Its subtypes are the classes above. Each subtype is a role a party plays toward the business.

## 3. Elimination: no element in any function produces the whole list

Rule: an element produces the whole list only if (a) its verb produces (identify, determine, create, maintain) and (b) its object is "stakeholders" with no scope modifier.

All 45 elements in the 13 files that mention stakeholders were checked. Only 5 have a producing verb with stakeholders as the object:

| Element | Verb | Scope modifier | Whole list? |
|---|---|---|---|
| 2.1.1.6 Plan for product/service offering modifications | identify | "involved" in a product change | no |
| 4.1.1.6 Define production network and supply constraints | create | "production stakeholders" | no |
| 13.2.2.2 Manage program stakeholders and partners | manage | "of the business programs" | no |
| 13.4.1.1 Determine stakeholders | determine | "affected by the change" | no |
| 1.1.4.2 Align stakeholders around strategic vision | map, orient | "all" | no: the verb consumes the set, it does not find it |

And no function's level 1 claims the whole set: 12.0 is the nearest, and it excludes customers in its own definition.

Why Strategy cannot produce it either: by 1.1.4.2's own definition, a stakeholder has "a direct bearing on its operations and output". Operations and output are performed by functions 2 to 13. Strategy performs none of them, so it cannot be the first to meet any stakeholder. It can only receive them.

Conclusion: no element produces the whole list. Each function produces the stakeholders of its own role.

## 4. Who produces each class

| Class | Producer element(s) | Verb | Naive record today |
|---|---|---|---|
| Customers (prospects) | 3.5.1.1 Identify potential customers | identify | account (status prospect) |
| Customers (acquired) | 3.5.2.5 Manage customer master data | maintain | account |
| Customers (billing view) | 9.2.2.1 Maintain customer/product master files | maintain | second writer: split by field (finance writes billing fields only) |
| Sales partners, alliances | 3.4.2.3 Select alliances, 3.5.5.4 Manage partner master data | select, maintain | partner |
| Suppliers | 4.2.3.1 Select suppliers, 4.2.5 Manage suppliers | select, maintain | supplier |
| Logistics sources | 4.1.7.2 Establish sourcing relationships | establish | supplier |
| Candidates | 7.2.2.3 Develop and maintain candidate pool, 7.2.5.2 Create applicant record | maintain, create | none (gap in records) |
| Employees, management | 7.7.3 Manage and maintain employee data | maintain | none as a relationship (gap in records) |
| Labor bodies | 7.4.1 Manage labor relations | manage | partner (kind) |
| Lenders (existing) | 12.1.1 Plan, build, and manage lender relations | manage | none |
| Analysts | 12.1.2 Plan, build, and manage analyst relations | manage | partner (kind analyst) |
| Shareholders | 12.1.3 Communicate with shareholders | communicate (reads the list) | cap table (finance) |
| Board | 9.8.1.1 Establish board of directors, 12.3 Manage relations with board | establish, maintain | board |
| Regulators (compliance) | 11.2.2.2 Identify applicable regulatory requirements, 11.2.2.9 Maintain relationships with regulators | identify, maintain | partner (kind government) |
| Government, industry (policy) | 12.2.1, 12.2.2.1 Establish relationships with agencies | establish | partner (kind government, trade group) |
| Community, media | 12.5.1, 12.5.2 | manage | partner (kind community, outlet) |

Two rows are shared by two functions and are split by role, not by owner: the regulator is an authority to Risk and Compliance (11) and a policy maker to External Relationships (12). Under the decision "one relationship per role", the same party holds two relationship records.

## 5. How each function contributes, and where the list lives

1. Every function writes its own relationship records, one per party and role, each pointing at the shared `party` record (one party named once).
2. The writers are functions 3, 4, 7, 9, 11 and 12. By T8 the owner is their lowest common ancestor, which is the venture (level 0).
3. Nobody writes the whole list. It is a derived record at the venture level: the union of every function's relationship records, grouped by party, each line carrying role, owning function and lifecycle state. It updates whenever a function writes.
4. 1.1.4.2 reads that derived list and writes Strategy's own output: the stakeholder configuration map (each class placed in the market's layout, the business's position relative to it, and the intended orientation).
5. 1.1.4.3 reads the configuration map and writes the communication plan.
6. 13.2.2.2 and 13.4.1.1 do not add stakeholders. They select a scoped subset of the same parties for one program or one change and add influence and interest. That is the existing `stakeholder` record, renamed `project-stakeholder-register` (decided 12-14).

The climb, step by step:

```mermaid
sequenceDiagram
  participant T as 1.1.4.2 (activity)
  participant P as 1.1.4 (process)
  participant G as 1.1 concept and vision
  participant S as Strategy (level 1)
  participant V as Venture (level 0)
  participant F as Functions 3,4,7,9,11,12
  T->>P: importRecord(stakeholder list)
  P->>G: not handed down, climb
  G->>S: not handed down, climb
  S->>S: elimination (section 3): no own element produces it
  S->>V: request at the function boundary
  V->>V: elimination across all 13 level 1 definitions: no single producer
  V->>F: read each function's relationship records
  F-->>V: relationships by party and role
  V-->>S: derived stakeholder list (venture-owned, not stored)
  S-->>T: handed down through 1.1 and 1.1.4
  T->>T: writes stakeholder configuration map (Strategy-owned)
```

## 6. Gaps the climb found

1. Shareholders: 12.1.3 reads a shareholder list, but no PCF element creates or maintains one. Naive's cap table is finance-owned and written only by the intake step. Needs a producer: candidate is a Finance extension, to be decided by the membership test.
2. Prospective investors and lenders: customers have 3.5.1.1 Identify potential customers and candidates have 7.2.2.3, but nothing identifies potential investors or lenders. 12.0 names investors in its own definition, so a 12.1 activity "Identify potential investors and lenders" passes the noun test by analogy with 3.5.1.1. Membership test still to run.
3. Employees and candidates have PCF producers but no Naive relationship record.
4. Customer master data has two PCF writers (3.5.2.5 and 9.2.2.1): split by field.
5. Earlier note conflict: the 12-14 design put an alignment field on the relationship record. Relationship records are owned by their function, so Strategy cannot write it. It moves into Strategy's configuration map, keyed by party and role.
