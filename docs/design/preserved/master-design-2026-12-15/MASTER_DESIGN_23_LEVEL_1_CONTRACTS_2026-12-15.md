# Master design 23: the 13 functions at level 1, in our format

> MOVED 2026-12-15: retired (withdrawn 01:47Z). Not part of any view. See [INDEX](INDEX.md).

> WITHDRAWN 12-15 01:47Z (Torian): this pass inferred ICOM, operations and scope from knowledge of the elements below level 1, not from the level 1 definitions alone. Kept for reference only. Level 1 is being redefined from the text first.

Date: 2026-12-15. Status: design only, nothing built.
Source: the level 1 definitions in `packages/naive/src/functions/pcf-definitions/` (EE-335), quoted verbatim below.
Rules used:
- section 17 (level contract, only level 1 crosses the function boundary);
- section 22 (output types, operations);
- Torian 12-15 01:36Z: each function declares to the venture what it needs to perform its level 1 category; children ask only their parent; anything a parent cannot supply climbs to the venture.

## 1. The shape

Each function is one module. It exports its parsed definition, its scope (what it is and what it isn't), and its ICOM at the venture boundary.

A function never names another function. Its inputs name the class of thing it needs. The venture finds who produces it, so relationships between functions are computed at level 0 (section 4), never declared at level 1.

```ts
// functions/strategy/1.0.ts (shape, not built)
export const strategy = level1({
  apqc: { id: "1.0", hid: 10002, name: "Develop Vision and Strategy", text: APQC_1_0 }, // verbatim, the source
  parse: { verb: "establish", head: "direction", objects: ["vision"], modifiers: [] },  // model drafts, person confirms
  scope: {
    covers: ["business concept", "long-term vision", "mission", "business strategy", "strategic objectives",
             "strategic initiatives", "measures", "business models"],
    excludes: ["performing operations or output"],        // from 1.1.4.2: stakeholders bear on operations, Strategy has none
  },
  icom: {
    outputs:    [stored("vision"), stored("mission"), stored("values"), stored("objective"),
                 stored("business-strategy"), stored("strategic-initiative"), stored("business-model"),
                 stored("stakeholder-configuration"), computed("initiative-measure")],
    inputs:     [need("founder-intent", { from: "person" }), need("market-understanding"),
                 need("capability-assessment"), need("financial-position"), need("risk-profile"),
                 need("stakeholder-list")],                // superset, venture-derived (section 21)
    controls:   [venture.decisionRights, venture.founderAgreement, venture.constraintRegister, venture.decisionWeights],
    mechanisms: [mech.person("vision, mission, values, objectives are the person's"), mech.code, mech.judge],
  },
})
```

Each arrow says whether it comes from the level 1 text ("def") or only from a level 2 name ("L2"). The level 1 texts of functions 2, 3, 7, 8, 9 and 13 are lists of their process groups. For those, the level 1 ICOM is the boundary of the level 2 boxes, which is what IDEF0 says a parent box is.

### Inherited by every function from the venture (controls inherit down, tighten only)

- **Controls:**
  - decision rights;
  - delegation;
  - founder agreement;
  - publication policy;
  - the constraint register;
  - decision weights;
  - the business's phase.
- **Mechanisms:**
  - code (the platform);
  - the judge;
  - models;
  - roles and workers;
  - connections to outside systems;
  - people (outside, as pointers).

Below, each function lists only what it adds.

## 2. The 13 contracts

### 1.0 Develop Vision and Strategy
> Establishing a direction and vision for an organization. This involves defining the business concept and long-term vision, as well as developing the business strategy and managing strategic initiatives. Processes in this category focus on creating a vision, a mission, and strategic objectives, and culminate in creating measures to ensure that the organization is moving in the desired direction.

- **Parse:** establish / direction / vision.
- **Operation:** produce, plus compile (maps), plus decide.
- **Covers:** business concept, vision, mission, strategy, objectives, initiatives, measures (def), business models (L2 1.4).
- **Isn't:** it performs no operations and no output of its own.
- **Outputs:** vision, mission, values, objectives, business strategy, strategic initiatives, measures on initiatives (def); business models (L2); stakeholder configuration (section 21).
- **Needs from the venture:**
  - the founder's intent (person);
  - market and customer understanding;
  - capability assessment;
  - financial position;
  - risk profile;
  - stakeholder list.
- **Mechanisms:** the person decides vision, mission, values and objectives.

### 2.0 Develop and Manage Products and Services
> Detailing practices and procedures related to the concept of developing and managing products and services. These are reflected in the process groups Govern and manage product/service development program [19696], Generate and define new product/service ideas [19698], and Develop products and services [10062].

- **Parse:** develop and manage / products and services.
- **Operation:** produce.
- **Covers:** development program governance, ideas, definitions, development (L2).
- **Isn't:** producing physical goods (4), delivering services (5), selling (3).
- **Outputs:** product/service portfolio, ideas, requirements (moved here 12-14), product definitions and designs, test results, retirements (L2).
- **Needs from the venture:**
  - objectives and business model;
  - market and customer needs;
  - supplier and partner capability;
  - budget;
  - regulatory requirements.

### 3.0 Market and Sell Products and Services
> Outlining process groups related to understanding markets, customers, and capabilities; developing marketing strategies; executing marketing plans; developing sales strategies; developing and managing marketing plans; and managing sales partners and alliances.

- **Parse:** market and sell / products and services.
- **Operation:** produce, plus communicate.
- **Covers:**
  - markets and customers understood;
  - marketing strategy and plans;
  - sales strategy and plans;
  - sales partners and alliances (def).
- **Isn't:**
  - customers after delivery (6);
  - investors, government, board and public (12);
  - fulfilling the order (4, 5).
- **Outputs:**
  - market understanding (segments, needs);
  - value proposition;
  - pricing;
  - channels;
  - marketing and sales plans;
  - prospects and customer accounts;
  - orders;
  - sales partners.
- **Needs from the venture:**
  - offerings;
  - objectives;
  - budget;
  - capacity to deliver;
  - product availability.

### 4.0 Manage Supply Chain for Physical Products
> Performing supply chain activities include planning supply chain, procuring materials and services, and managing logistics.

- **Parse:** manage / supply chain (modifier: physical products).
- **Operation:** produce.
- **Covers:** supply planning, procurement, logistics (def); production (L2 4.3).
- **Isn't:** services (5). A business with no physical products switches it off, with that reason recorded.
- **Outputs:** supply plan, suppliers, purchase orders, produced goods, inventory, shipments.
- **Needs from the venture:**
  - demand (orders, forecast);
  - product specifications;
  - budget;
  - payment.

### 5.0 Deliver Services
> Offering services to customers. This is the act of providing service delivery as a core business practice and covers identifying strategies for performing service delivery, managing resources, and delivering services to the customer.

- **Parse:** offer / services (to customers).
- **Operation:** produce.
- **Covers:** service delivery strategy, resources, delivery (def).
- **Isn't:** physical products (4), after-delivery care (6).
- **Outputs:** service delivery strategy and governance, resource plan, delivered services, service levels.
- **Needs from the venture:**
  - customer commitments (orders, contracts);
  - service definitions;
  - people;
  - assets and tools.

### 6.0 Manage Customer Service
> Managing interactions with current customers after the delivery of products and services. This includes developing and planning customer service practices with a focus on handling inquiries after sales, feedback, warranties, recalls, and other related processes.

- **Parse:** manage / interactions (modifiers: current customers, after delivery).
- **Operation:** produce, plus communicate.
- **Covers:** after-delivery inquiries, feedback, warranties, recalls (def).
- **Isn't:** prospects or the sale (3).
- **Outputs:** service cases, complaints, warranty claims, recalls, satisfaction measures.
- **Needs from the venture:**
  - the current customer list;
  - delivery records;
  - product definitions and warranty terms.

### 7.0 Develop and Manage Human Resources
> Delivering processes traditionally defined as "human resources". Process groups include those related to developing and maintaining workforce strategy, recruiting employees, developing and counseling employees, managing employee relations, rewarding and retaining employees, redeploying and retiring employees, managing employee information, and managing employee communications.

- **Parse:** develop and manage / human resources.
- **Operation:** produce, plus decide.
- **Covers:** workforce strategy, recruiting, development, relations, reward, redeployment and retirement, information, communication (def).
- **Isn't:** paying people (9.5 Process payroll).
- **Outputs:**
  - workforce plan;
  - requisitions;
  - candidates;
  - hires;
  - employee records;
  - performance;
  - compensation plans;
  - separations;
  - employee communications.
- **Needs from the venture:**
  - objectives;
  - budget;
  - demand for people from every function;
  - employment law requirements.

### 8.0 Manage Information Technology (IT)
> Managing process groups relevant to the business of information technology within an organization. The process groups include "Develop and manage IT customer relationships", "Develop and manage IT business strategy", " Develop and manage IT resilience and risk", " Manage information", " Develop and manage services/solutions", "Deploy services/solutions", and " Create and manage support services/solutions".

- **Parse:** manage / IT (within an organization).
- **Operation:** produce.
- **Covers:** IT for the business's internal customers: strategy, resilience, information, solutions, deployment, support (def).
- **Isn't:** Naive itself. Naive is the platform, and its code is a mechanism outside the box. Function 8 manages the business's own IT.
- **Outputs:** IT strategy, IT services and solutions, information governance, IT risk controls, support.
- **Needs from the venture:**
  - business needs from every function;
  - budget;
  - risk framework.

### 9.0 Manage Financial Resources
> Overseeing key back-office processes for organizations. This category includes process groups related to planning and management accounting, revenue accounting, general accounting and reporting, fixed-asset project accounting, payroll, accounts payable and expense reimbursements, treasury operations, internal controls, tax management, international funds/consolidation, and global trade services.

- **Parse:** oversee / back-office processes (modifier: financial).
- **Operation:** produce, plus compute.
- **Covers:** the eleven groups listed (def).
- **Isn't:** deciding what to buy, hire or sell. It records and funds the money effect of other functions' facts.
- **Outputs:**
  - budget and forecast;
  - invoices and revenue;
  - ledger;
  - financial statements (compiled);
  - pay runs;
  - payments;
  - cash position;
  - internal controls;
  - tax filings;
  - cap table.
- **Needs from the venture:**
  - money events from every function (orders, purchases, hires, assets);
  - bank and rail data (outside source);
  - accounting standards and tax law (outside controls).

### 10.0 Acquire, Construct, and Manage Assets
> Relating to the design, construction, acquisition, and management of both productive and non- productive assets.

- **Parse:** acquire, construct, manage / assets.
- **Operation:** produce.
- **Covers:** asset design, construction, acquisition, maintenance, end of life (def and L2).
- **Isn't:** accounting for assets (9.4), IT services (8).
- **Outputs:** asset plan, acquired assets, maintenance, disposals.
- **Needs from the venture:**
  - asset needs from functions;
  - capital budget.

### 11.0 Manage Enterprise Risk, Compliance, Remediation, and Resiliency
> Ensuring that an organization effectively manages its risk. Process groups are aligned with traditional risk management activities.

- **Parse:** ensure / risk management.
- **Operation:** produce. Most of its outputs become controls for others.
- **Covers:** risk, compliance, remediation, resiliency (L2).
- **Isn't:** advocacy toward government (12.2), legal and ethical practice (12.4).
- **Outputs:**
  - risk framework and register;
  - regulatory requirements, which feed the constraint register as law constraints;
  - remediation actions;
  - continuity plans.
- **Needs from the venture:**
  - risks and incidents from every function;
  - laws and regulations (outside source).

### 12.0 Manage External Relationships
> Fostering external relationships with stakeholders of the entity, including investors, government and industry, the board of directors, and the general public. This is not related to customer management.

- **Parse:** foster / relationships (modifiers: external, with stakeholders).
- **Operation:** communicate, plus compile. It owns only boundary state.
- **Covers:** investors, lenders, analysts, government and industry, board, public and media (def); legal and ethical (L2 12.4).
- **Isn't:** customers (excluded in its own definition), suppliers (4), employees (7).
- **Outputs:**
  - relationships (investor, lender, analyst, government, industry, board, community, media);
  - communications and disclosures (compiled, snapshot when sent).
- **Needs from the venture:**
  - financial results;
  - strategy and vision;
  - legal matters;
  - the stakeholder profile per role.

### 13.0 Develop and Manage Business Capabilities
> Performing activities by an organization that are fundamental to the successful operation of the organization, even across functions in a business. Capabilities defined in the PCF include business process management; portfolio, program, and project management; quality management; change management; benchmarking; environmental health and safety management; and knowledge management.

- **Parse:** perform / activities (modifiers: fundamental, across functions).
- **Operation:** produce. Most of its outputs become controls and mechanisms for every function.
- **Covers:**
  - process management (including the amendment procedure, section 22);
  - portfolio, program and project;
  - quality;
  - change;
  - benchmarking;
  - EHS;
  - knowledge (def);
  - content, analytics, sustainability (L2).
- **Isn't:** any one function's own work.
- **Outputs:**
  - process framework;
  - programs and projects;
  - quality standards;
  - change plans;
  - knowledge base;
  - benchmarks;
  - analytics;
  - EHS program.
- **Needs from the venture:**
  - every function's processes and performance data.

## 3. What the level 1 pass found

1. **Two functions mostly produce controls, not things.** 11 produces risk and compliance controls, and 13 produces process, quality and project controls. At the venture boundary, their outputs re-enter every function as controls. So level 1 needs a fifth arrow direction: control outputs that the venture hands down to everyone.
2. **Two functions are mostly boundary.** 12 communicates and compiles. 9 mostly records the money effect of other functions' facts. Both need "money events" or "results" from everyone, which is the same many-to-one pattern as stakeholders.
3. **Exclusions are explicit in only two definitions.** 12 ("not related to customer management") and 6 ("after the delivery") say what they aren't. Every other "isn't" above comes from a neighbouring definition, so each one is a claim to confirm.
4. **4 and 5 are switches.** A business with no physical products switches 4 off; one with no services switches 5 off. Each switch needs a recorded reason (anatomy N/A reasons, 12-04).
5. **8 is not Naive.** Function 8 manages the business's own IT. Naive's code is platform and sits outside the box.

## 4. Relationships, computed at the venture (not declared)

The venture matches each need to producers by class. The functions never see each other.

```mermaid
flowchart LR
  V((Venture: level 0\nrouter, store, timeline,\nconstraint register, weights))
  F1[1 Strategy] -- vision, objectives, strategy --> V
  F2[2 Products] -- offerings, requirements --> V
  F3[3 Market and sell] -- market understanding, orders, customers --> V
  F4[4 Supply chain] -- goods, suppliers, shipments --> V
  F5[5 Deliver services] -- delivered services --> V
  F6[6 Customer service] -- cases, satisfaction --> V
  F7[7 Human resources] -- people, hires --> V
  F8[8 IT] -- IT services --> V
  F9[9 Finance] -- budget, financial position, payments --> V
  F10[10 Assets] -- assets --> V
  F11[11 Risk] -- risk and law controls --> V
  F12[12 External] -- relationships, disclosures --> V
  F13[13 Capabilities] -- process, quality, project controls --> V
  V -- each need, resolved by class --> F1 & F2 & F3 & F4 & F5 & F6 & F7 & F8 & F9 & F10 & F11 & F12 & F13
```

| Need (class) | Produced by |
|---|---|
| market and customer understanding | 3 |
| objectives, strategy, business model | 1 |
| offerings, product definitions | 2 |
| orders, customer commitments | 3 |
| current customer list | 3 (6 reads) |
| demand for people | every function, compiled by the venture |
| budget, financial position, financial results | 9 |
| money events | every function, compiled by the venture |
| risk profile, regulatory requirements | 11 |
| capability assessment | 13 |
| stakeholder list | venture, derived (section 21) |
| founder's intent, laws, bank data | outside (person or source) |

## 5. Next

- Torian confirms the format and the "isn't" claims.
- Then level 2: each process group declares to its function what it needs, and anything the function cannot supply climbs to the venture.
