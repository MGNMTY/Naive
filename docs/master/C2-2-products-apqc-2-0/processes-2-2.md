# Products: the processes of 2.2 Generate and define new product/service ideas

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 2.2.1 Perform discovery research (APQC 10065)

Definition: Looks for technologies the business could build with, tries the promising ones, and says whether each fits the proposed capabilities. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.2.1.1 Identify new technologies | technology assessments, from Strategy's technology shifts and IT's connections |
| 2.2.1.2 Develop new technologies | what each trial showed, its cost and its input, on the assessment |
| 2.2.1.3 Assess feasibility of integrating new leading technologies into product/service concepts | feasibility on the assessment and on each proposed capability it touches |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | Strategy's industry anatomy names a technology shift, a bet needs a technology, or the founder names one |
| End state | each technology assessed and its feasibility on proposed capabilities recorded |
| Primary output | technology-assessment |
| Outputs | technology-assessment (Stored); product-capability (Stored) |
| Inputs | technology-assessment (own); product-capability (function); industry-anatomy (boundary); connection (boundary); constraints (boundary); bet (boundary); competitor (boundary); competitor-signals (computed) |
| Controls | constraints (Strategy); budget lines for trials |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | technologies assessed per quarter; trials with a recorded cost |
| Done conditions | every trial records its input, result and cost [code: schema decode]; each feasibility cites an assessment [code: reference check] |

APQC note (verbatim): "Coordinating R&D activity to identify new technologies to integrate into the revamped portfolio of products/services. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct early-stage R&D activity to close gaps between existing solution offerings and changing market expectations. Triangulate appropriate technologies that can support the development of a revised product/service portfolio."

### 2.2.2 Generate new product/service concepts (APQC 19669)

Definition: Turns ideas from customers, support, defects and the founder into proposed capabilities, analyzes and scores them, and proposes improvements to what exists. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.2.2.1 Gather new product/service ideas and requirements | proposed capabilities from feedback, support cases, bugs and the founder's ideas |
| 2.2.2.2 Analyze new product/service ideas and requirements | analysis on each proposal |
| 2.2.2.3 Evaluate new product/service inputs and requirements | a score on each (RICE) |
| 2.2.2.4 Formulate new product/service concepts | the concept: the proposal placed in the capability tree, as a category or a capability |
| 2.2.2.5 Identify potential improvements to existing products and services | proposed improvements to live capabilities |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | feedback, a support case or a bug arrives, or the founder names an idea in a meeting |
| End state | every idea is a proposed capability with a score, or declined with a reason |
| Primary output | product-capability |
| Outputs | product-capability (Stored) |
| Inputs | product (function); product-capability (function); bug (function); technology-assessment (own); validation-problem (boundary); stakeholder-profile (boundary); goal (boundary); validation-interview (boundary); validation-feedback (boundary); support-case (boundary); competitor (boundary) |
| Controls | goals (Strategy); venture phase |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | ideas waiting for a score; share of proposals that cite a customer source |
| Done conditions | each proposal cites its source (feedback, case, bug or the founder's act) [code: reference check]; each proposal has a score with a method [code: schema decode] |

APQC note (verbatim): "Producing and defining ideologies for new product/service offerings."

### 2.2.3 Define product/service development requirements (APQC 19990)

Definition: Says what each proposed capability must do and meet: functional, interoperability, safety, security, regulatory, standards and experience requirements, the support model after launch, and bundles worth considering. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 2.2.3.1 Define product/service requirements | requirements, each derived from a goal or an obligation and verified by a check, evidence or a person |
| 2.2.3.2 Define post launch support model | the support model as requirements of kind support, and a request to Customer service and Service delivery |
| 2.2.3.3 Identify product/service bundling opportunities | a request to 2.1 (owner of the product card) to consider a bundle |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capability is proposed with a score above the line, or an obligation or support policy changes |
| End state | every capability selected for building has requirements, each with a verification |
| Primary output | requirement |
| Outputs | requirement (Stored); request: support model (Request); request: consider bundle (Request) |
| Inputs | requirement (own); product-capability (function); goal (boundary); stakeholder-profile (boundary); validation-problem (boundary); constraints (boundary); validation-interview (boundary); obligation (boundary); industry-anatomy (boundary); support-policy (boundary); support-case (boundary); opportunity (boundary); connection (boundary) |
| Controls | obligations (Risk and compliance); the term engine (EE-095) for requirement terms |
| Mechanisms | products agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | requirements without a verification (should be 0); capabilities selected with no requirement |
| Done conditions | each requirement names what it derives from and how it is verified [code: schema decode]; the founder accepted the requirements of each capability [person: signed act] |

APQC note (verbatim): "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions."
