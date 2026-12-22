# Products: the element tree, definitions and processes

Up: [the Products view](README.md)

A page of the Products view. It holds the tree of APQC PCF 8.0 function 2.0, our definition of each element, and each process with its activities. Every definition we wrote is marked (drafted, person confirms). APQC's own text is kept word for word as a note beside it. Re-derived 2026-12-15, not built.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[2.0 Develop and Manage Products and Services]
  S --> G21["2.1 Govern and manage product/service development program"]
  G21 --> P211["2.1.1 Manage product and service portfolio"]
  G21 --> P212["2.1.2 Manage product and service life cycle"]
  G21 --> P213["2.1.3 Manage patents, copyrights, and regulatory requirements"]
  G21 --> P214["2.1.4 Manage product and service master data"]
  S --> G22["2.2 Generate and define new product/service ideas"]
  G22 --> P221["2.2.1 Perform discovery research"]
  G22 --> P222["2.2.2 Generate new product/service concepts"]
  G22 --> P223["2.2.3 Define product/service development requirements"]
  S --> G23["2.3 Develop products and services"]
  G23 --> P231["2.3.1 Design and prototype products and services"]
  G23 --> P232["2.3.2 Test market for new or revised products and services"]
  G23 --> P233["2.3.3 Prepare for production/service delivery"]
  G23 --> P234["2.3.4 Define warranty claims"]
  G23 --> P235["2.3.5 Develop recall strategy"]
```

3 process groups, 12 processes, 65 activities (0 amendments). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 2.0 Develop and Manage Products and Services (APQC 10003)

Definition: Products decides what the business offers, defines and builds it, and keeps the truth about each offering: the product cards, the capabilities each product has, the requirements they must meet, the versions that ship, the intellectual property that protects them and the defects found in them. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.1 Govern and manage product/service development program | the product program: the portfolio and its product cards, the version each launch ships, the life cycle from launch to retirement, the intellectual property register and the product master data |
| 2.2 Generate and define new product/service ideas | new ideas turned into proposed capabilities, the technologies assessed for them, and the requirements a capability must meet |
| 2.3 Develop products and services | capabilities designed, built, prototyped and tested in the market, the work items and defects of that work, the warranty policy, and the decisions that a product is ready to launch and how a recall is handled |

APQC note (verbatim): "Detailing practices and procedures related to the concept of developing and managing products and services. These are reflected in the process groups Govern and manage product/service development program [19696], Generate and define new product/service ideas [19698], and Develop products and services [10062]."

### 2.1 Govern and manage product/service development program (APQC 19696)

Definition: Governs the product program: which products the business offers, what each version ships, how a product is launched and retired, what intellectual property protects it and what master data describes it. Owns the product development program master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.1.1 Manage product and service portfolio | the product cards in the portfolio, each judged against the core product and aligned with the strategy, with cost, quality and timing targets |
| 2.1.2 Manage product and service life cycle | the version scope each launch ships, the product and its capabilities made live or retired, the performance indicators, and a computed post launch review |
| 2.1.3 Manage patents, copyrights, and regulatory requirements | the intellectual property register and the reviews that protect it, a computed licence check, and requests to Risk and compliance for regulatory duties |
| 2.1.4 Manage product and service master data | the product master data: specifications, drawings, classification, quality documents and bills of material, with a computed traceability view and decisions on data access |

APQC note (verbatim): "Supervising the complete product/service program from innovation until its commercial success. Meeting the customer demand and expectations. Conduct further development and innovation pertaining to business goals."

### 2.2 Generate and define new product/service ideas (APQC 19698)

Definition: Finds and defines what to build next: the technologies worth using, the ideas turned into proposed capabilities, and the requirements each capability must meet. Owns the product ideas master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.2.1 Perform discovery research | technology assessments and the feasibility of each on proposed capabilities |
| 2.2.2 Generate new product/service concepts | proposed capabilities, each analyzed and scored, and improvements to existing ones |
| 2.2.3 Define product/service development requirements | the requirements (functional, interoperability, safety, security, regulatory, standards, experience, service offering), the post launch support model and requests to consider bundles |

APQC note (verbatim): "Identifying and describing new product or service thoughts based on organizational objectives/targets."

### 2.3 Develop products and services (APQC 10062)

Definition: Develops what was defined: designs and prototypes each capability, tests it in the market, prepares delivery, and sets the warranty policy and the recall procedure. Owns the product development master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 2.3.1 Design and prototype products and services | capabilities moved to building with their business case and design specifications, the work items and defects of the build, and warranty recommendations |
| 2.3.2 Test market for new or revised products and services | a compiled market study, finalized capability characteristics and technical criteria, a request to Strategy to record the market tests, and a decision to continue or stop |
| 2.3.3 Prepare for production/service delivery | requests to the functions that supply and run delivery, and the decision that launch procedures are valid |
| 2.3.4 Define warranty claims | the warranty policy, its rules and claim codes and its offerings, and the decision on the promise made to customers |
| 2.3.5 Develop recall strategy | the decision on the recall strategy, with requests for the recall procedure and the product hazards |

APQC note (verbatim): "Developing new products/services from scratch, including all activities associated with the design, prototyping, evaluation, and market testing of these planned offerings."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Products group or the function owns it, handed down by 2.0), boundary (another function owns it, declared at 2.0), computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

Each process group has its own page:

- [2.1 Govern and manage product/service development program](processes-2-1.md): 2.1.1 to 2.1.4
- [2.2 Generate and define new product/service ideas](processes-2-2.md): 2.2.1 to 2.2.3
- [2.3 Develop products and services](processes-2-3.md): 2.3.1 to 2.3.5
