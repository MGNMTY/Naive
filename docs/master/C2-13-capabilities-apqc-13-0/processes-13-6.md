# Capabilities: the processes of 13.6 Manage Content

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 13.6.1 Define content management strategy (APQC 21647)

Definition: Decides what content the business keeps and how: objectives, governance, funding, methods, systems, training and measures, and reads what content is used. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.1.1 Establish content management objectives | content objectives, in the content strategy decision |
| 13.6.1.2 Develop content management governance model | the governance model, in the same decision |
| 13.6.1.3 Develop content management funding models | a funding model, asked of Finance |
| 13.6.1.4 Develop core content management methodologies | core methods |
| 13.6.1.5 Assess content management IT needs and engage IT function | IT needs, asked of IT |
| 13.6.1.6 Develop content management training and communication plans | training and communication, asked of Human Capital |
| 13.6.1.7 Develop strategic measures and indicators for content management | measures, asked of 13.7 |
| 13.6.1.8 Manage content intelligence and insights | content intelligence computed: what is read, reused and missing |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or content intelligence shows a gap |
| End state | the content strategy decided |
| Primary output | decision: content strategy |
| Outputs | employee-communication (Stored); organizational-change (Stored); project (Stored); process (Stored); knowledge-article (Stored); project-stakeholder-register (Stored); decision: content strategy (Decision); content-intelligence (Computed); measure (Stored, its own definition); measure-reading (Stored); decision-record (Stored); request (Stored: content funding, content IT needs) |
| Inputs | knowledge-article (own); publications (own); support-case (boundary) |
| Controls | publication policy; decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | articles reused per month |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Establishing a foundational plan that guides how an organization manages its content through the content lifecycle. Outlining the strategy for organizing, delivering, and facilitating access to enterprise content."

### 13.6.2 Develop and manage taxonomies (APQC 21656)

Definition: Keeps the business's taxonomy: the terms its content is classified by, through the EE-095 term engine, and the standard for naming and tagging. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.2.1 Determine content management requirements | content management requirements, in the naming and tagging decision |
| 13.6.2.2 Define content taxonomies | the taxonomy as glossary terms, written through the EE-095 term engine |
| 13.6.2.3 Define file naming standards and tagging requirements | the file naming and tagging standard, applied by code to every article's keywords |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new term appears in content, or the content strategy changes |
| End state | the terms resolved by the term engine and the standard decided |
| Primary output | glossary |
| Outputs | glossary (Stored); content-group (Stored); decision: naming and tagging standard (Decision); request (Stored) |
| Inputs | glossary (own); knowledge-article (own); marketing-brand (boundary) |
| Controls | the EE-095 term engine and the ontology (canonical nouns); EE-014: an established term before a coined one |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | articles with no tag; terms with a disputed meaning |
| Done conditions | every new term passed the term engine [code: term engine result with evidence]; every article's keywords are glossary terms [code: reference check] |

APQC note (verbatim): "Developing and managing taxonomies, ontologies, and related semantic structures to classify, enrich, and relate enterprise content and knowledge assets, supporting consistent interpretation, discoverability, reuse, and advanced capabilities such as automated classification and semantic processing."

### 13.6.3 Define content systems of record and storage requirements (APQC 21660)

Definition: Decides where each kind of content is kept as its system of record, who may see it, and how long it is kept. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.3.1 Define content access controls | access controls per content class, under the disclosure levels (a decision) |
| 13.6.3.2 Develop content audit and retention requirements | audit and retention requirements (a decision) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new kind of content, a new obligation, or a new system is connected |
| End state | the person's decisions on system of record, access and retention |
| Primary output | decision: content systems of record |
| Outputs | decision: content systems of record (Decision); decision: access and retention (Decision); request (Stored) |
| Inputs | knowledge-sources (own); connection (boundary); obligation (boundary) |
| Controls | the system-of-record choice is a person's (A3); the box lives only on the Naive platform |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | content kinds with a decided system of record |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Defining requirements for systems of record and storage locations to ensure content is securely stored, retrievable, retained appropriately, and aligned with governance and compliance needs."

### 13.6.4 Manage content infrastructure (APQC 21663)

Definition: Runs the places content lives: records where each kind is kept, who administers it, and audits that the decisions hold. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.4.1 Set up and maintain systems of record and storage locations | where each kind of content lives, in knowledge-sources |
| 13.6.4.2 Implement and execute content administration responsibilities | the administrator of each source, in knowledge-sources |
| 13.6.4.3 Audit content compliance | compliance computed against access and retention |
| 13.6.4.4 Plan content audits | the audit plan (cadence and sample) |
| 13.6.4.5 Perform content audits | content audits run by code |
| 13.6.4.6 Track content non-compliance resolution | each non-compliance tracked as a request to its owner |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a systems-of-record decision, or the audit cadence |
| End state | knowledge-sources matches the decisions and every non-compliance has a request |
| Primary output | knowledge-sources |
| Outputs | knowledge-sources (Stored); content-review (Stored); knowledge-article (Stored); content-audit (Computed); request (Stored: fix non-compliance) |
| Inputs | knowledge-sources (own); connection (boundary); obligation (boundary) |
| Controls | the decisions of 13.6.3 |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | sources with an administrator; open non-compliances |
| Done conditions | every content kind has one system of record [code: schema decode]; every non-compliance has a request [code: reference check] |

APQC note (verbatim): "Managing the systems, tools, and repositories that support content storage, access, administration, and control across the content lifecycle. Consider AI supported content services (e.g., auto classification, semantic enrichment, embeddings stores, and knowledge graph infrastructure)."

### 13.6.5 Develop and manage content (APQC 21670)

Definition: Writes and keeps the business's knowledge articles: reusable answers captured in the course of the work, acquired content made usable, and both kept accurate and on brand. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.5.1 Identify new and existing content | content to write found: questions asked in cases, projects and postmortems with no article |
| 13.6.5.2 Identify content control requirements | control requirements per article (audience, review date) |
| 13.6.5.3 Prepare created content | articles written from the work |
| 13.6.5.4 Prepare acquired content | acquired content prepared from imports |
| 13.6.5.5 Refine content | articles refined |
| 13.6.5.6 Enhance and adapt content | articles enhanced and adapted |
| 13.6.5.7 Perform content branding | articles checked against Marketing's brand |
| 13.6.5.8 Execute technical edits on content | technical edits |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request for an article (13.2.3, 13.3.4, 13.4.4, 13.5.2), or a question repeats |
| End state | the article drafted with issue, cause, resolution, audience and review date |
| Primary output | knowledge-article |
| Outputs | knowledge-article (Stored); content-review (Stored) |
| Inputs | knowledge-article (own); glossary (own); support-case (boundary); project (venture); postmortem (function); product (boundary); marketing-brand (boundary); raw-source (need) |
| Controls | the naming and tagging standard (13.6.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | articles drafted per month; days from question to article |
| Done conditions | every article names its source cases or records [code: reference check]; every article has a review date [code: schema decode] |

APQC note (verbatim): "Creating, acquiring, refining, and maintaining content to ensure it is accurate, relevant, consistent, and aligned with organizational standards and intended use. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI). Apply metadata, tags, and semantic relationships to improve findability, compliance, and reuse."

### 13.6.6 Deliver approved content (APQC 21679)

Definition: Gets each article approved and delivered to the audience it was written for. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.6.1 Assess and approve content | a person's approval before use outside the team |
| 13.6.6.2 Publish approved content | the publication recorded in publications |
| 13.6.6.3 Store approved content | the article stored in its system of record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an article is drafted |
| End state | the article approved, published to its audience and stored |
| Primary output | knowledge-article |
| Outputs | knowledge-article (Stored); publications (Stored); content-review (Stored) |
| Inputs | knowledge-article (own); knowledge-sources (own) |
| Controls | publication policy; access and retention (13.6.3) |
| Mechanisms | code (store, compute, compile); founder (decide, person store) |
| Measures | days from draft to approval |
| Done conditions | no article is used outside the team without a person's approval [person: signed act]; every publication passes the publication policy [code: publication gate] |

APQC note (verbatim): "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls."

### 13.6.7 Control delivered content (APQC 21683)

Definition: Keeps delivered content right over time: evaluates it, archives it when it is stale, and deletes it when it must go. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.6.7.1 Evaluate content | evaluation: reuse count and review due, on the article |
| 13.6.7.2 Archive content | archived articles, taken down in publications |
| 13.6.7.3 Delete content | deleted articles (a person's decision when it cannot be undone) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an article's review date, or retention ends |
| End state | each article reviewed, archived or deleted |
| Primary output | knowledge-article |
| Outputs | knowledge-article (Stored); publications (Stored); content-review (Stored); decision: delete content (Decision) |
| Inputs | knowledge-article (own); publications (own); obligation (boundary) |
| Controls | access and retention (13.6.3) |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | articles past their review date |
| Done conditions | no article is past its review date [code: count]; every deletion that cannot be undone is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Controlling the use, evaluation, retention, and disposition of delivered content to ensure continued relevance, compliance, and value over time. Includes monitoring content quality and semantic coherence."
