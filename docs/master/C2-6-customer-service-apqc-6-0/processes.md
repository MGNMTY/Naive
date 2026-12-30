# Customer service: the element tree, definitions and processes

Up: [the Customer service view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has five process groups in 6.0 and 26 processes; 11 of them have activities (49), and five activities have tasks, which the activity rows cover. No element is added.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[6.0 Manage Customer Service]
  S --> G61["6.1 Develop customer service strategy"]
  G61 --> P611["6.1.1 Define customer service requirements across the enterprise"]
  G61 --> P612["6.1.2 Define customer service experience"]
  G61 --> P613["6.1.3 Define and manage customer service channel strategy"]
  G61 --> P614["6.1.4 Define customer service policies and procedures"]
  G61 --> P615["6.1.5 Establish target service level for each customer segment"]
  G61 --> P616["6.1.6 Identify and define customer service strategy integrations"]
  S --> G62["6.2 Plan and manage customer service contacts"]
  G62 --> P621["6.2.1 Plan and manage customer service work force"]
  G62 --> P622["6.2.2 Manage customer service problems, requests, and inquiries"]
  G62 --> P623["6.2.3 Manage customer complaints"]
  G62 --> P624["6.2.4 Process returns"]
  G62 --> P625["6.2.5 Report incidents and risks to regulatory bodies"]
  S --> G63["6.3 Service products after sales"]
  G63 --> P631["6.3.1 Register products"]
  G63 --> P632["6.3.2 Process warranty claims"]
  G63 --> P633["6.3.3 Manage supplier recovery"]
  G63 --> P634["6.3.4 Service products"]
  S --> G64["6.4 Manage product recalls and regulatory audits"]
  G64 --> P641["6.4.1 Initiate recall"]
  G64 --> P642["6.4.2 Assess the likelihood and consequences of occurrence of any hazards"]
  G64 --> P643["6.4.3 Manage recall related communications"]
  G64 --> P644["6.4.4 Submit regulatory reports"]
  G64 --> P645["6.4.5 Monitor and audit recall effectiveness"]
  G64 --> P646["6.4.6 Manage recall termination"]
  S --> G65["6.5 Evaluate customer service operations and customer satisfaction"]
  G65 --> P651["6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling"]
  G65 --> P652["6.5.2 Measure customer satisfaction with customer- complaint handling and resolution"]
  G65 --> P653["6.5.3 Measure customer satisfaction with products and services"]
  G65 --> P654["6.5.4 Evaluate and manage warranty performance"]
  G65 --> P655["6.5.5 Evaluate recall performance"]
```

5 process groups, 26 processes, 49 activities (0 amendments). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 6.0 Manage Customer Service (APQC 20085)

Definition: Customer service looks after customers once they have bought: it sets how support works, answers every question, problem, request and complaint that arrives on its channels, services products after the sale, runs recalls, and measures how satisfied customers are. It is the only writer of answers customers read. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.1 Develop customer service strategy | the support policy: requirements, experience, channels, procedures, service level targets per segment and how support works with other functions |
| 6.2 Plan and manage customer service contacts | the handling of each contact: the support case, the reply, the help article it cites or captures, returns, and reports owed to regulators |
| 6.3 Service products after sales | after-sales service: product registration, warranty claims, supplier recovery and servicing products for individual customers |
| 6.4 Manage product recalls and regulatory audits | the recall, from the decision to start it to the decision to end it, with its notices and regulatory reports |
| 6.5 Evaluate customer service operations and customer satisfaction | customer surveys and the measures computed from them and from cases, and the frequent-questions loop that turns repeated questions into answers |

APQC note (verbatim): "Managing interactions with current customers after the delivery of products and services. This includes developing and planning customer service practices with a focus on handling inquiries after sales, feedback, warranties, recalls, and other related processes."

### 6.1 Develop customer service strategy (APQC 10378)

Definition: Decides how the business supports its customers and writes it down as the support policy: what each segment needs, how a contact should go, which channels are open, the rules for complaints, refunds, warranties and returns, the targets per segment, and how support works with the other functions. Owns the customer service strategy records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.1.1 Define customer service requirements across the enterprise | the requirements per customer segment, and the behaviours, skills and policies support needs |
| 6.1.2 Define customer service experience | how a contact should go, from first reply to close, tied to the targets |
| 6.1.3 Define and manage customer service channel strategy | the channels customers use to reach support, with who may start and a response target on each (Customer service's channel policy, C5) |
| 6.1.4 Define customer service policies and procedures | the procedures: complaints, refunds and credits, returns, warranty terms and claim codes, escalation, record keeping, and the frequent-questions line |
| 6.1.5 Establish target service level for each customer segment | first response and resolution targets per segment and channel: the support service's own service level (E2 split by service) |
| 6.1.6 Identify and define customer service strategy integrations | how support works with Marketing and sales, Products and the other functions, with a request to each |

APQC note (verbatim): "Defining a plan that removes customer obstacles by gathering operational insight and competitive insight, as well as improving soft skills and forward resolution for employees. Develop customer segmentation. Define rules and regulations for customer service. Establish service levels for customers."

### 6.2 Plan and manage customer service contacts (APQC 10379)

Definition: Handles every contact: plans the team for the volume, opens a case for each customer request that arrives on a support channel, analyzes and routes it, answers it with a cited or newly captured help article, handles complaints and returns, and compiles what a regulator must hear. Owns the return authorisations, and the quality score of each sampled contact (EE-615). The help articles it writes are knowledge articles, which Capabilities owns (EE-611). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.2.1 Plan and manage customer service work force | a computed contact forecast and utilization, a request to Human capital for the schedule, and quality scores on sampled cases |
| 6.2.2 Manage customer service problems, requests, and inquiries | the support case for each question, problem or request, the reply, and the help article (KCS solve loop) |
| 6.2.3 Manage customer complaints | the complaint case, the redress decision and the computed complaint analysis |
| 6.2.4 Process returns | the return authorisation, a record of each returned item (EE-615) and the refund decision, with requests to Finance and Supply chain |
| 6.2.5 Report incidents and risks to regulatory bodies | a compiled incident report, and a request to Risk and compliance to file it |

APQC note (verbatim): "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints."

### 6.3 Service products after sales (APQC 12658)

Definition: Services products after the sale: registers units to customers, settles warranty claims, recovers costs from suppliers and services products for individual customers. Owns the after-sales service records (product registrations, when a business sells registrable units), the warranty claims and the supplier recovery claims, each a record of its own (EE-615). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.3.1 Register products | the product registration: which customer holds which unit, a record of its own (EE-615), used once a business sells registrable units (E5) |
| 6.3.2 Process warranty claims | the warranty claim, a record of its own beside its support case (EE-615), from receipt to reconciled close, with the approve or reject decision and the payment decision |
| 6.3.3 Manage supplier recovery | a decision to recover a claim's cost from a supplier, the recovery claim, a record of its own (EE-615), and the request to Supply chain and Finance that carries it out |
| 6.3.4 Service products | the service case for an individual customer, its compiled schedule, and the feedback on it |

APQC note (verbatim): "Assigning post-sales policies and paying claims on purchased products. This is a process that is an administrative function focused on creating rules (claim codes). This group ensures that claims are valid and are processed quickly. As well as to quickly determine responsibility for claim settlement."

### 6.4 Manage product recalls and regulatory audits (APQC 20110)

Definition: Runs each product recall from the decision to start it to the decision to end it: the hazard, the notices to holders and the public, the reports owed to regulators and the effectiveness. Owns the recall records, and a record of each holder of recalled units (EE-615). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.4.1 Initiate recall | the decision to start a recall and the recall record |
| 6.4.2 Assess the likelihood and consequences of occurrence of any hazards | the hazard and its severity on the recall, and a request to Risk and compliance to record the risk |
| 6.4.3 Manage recall related communications | the compiled recall notice and the count of holders reached, with a request for the press release |
| 6.4.4 Submit regulatory reports | the compiled recall report and a request to Risk and compliance to file it |
| 6.4.5 Monitor and audit recall effectiveness | the remedied count and the computed recall effectiveness |
| 6.4.6 Manage recall termination | the decision to end the recall, the closing notice and the final report request |

APQC note (verbatim): "Removing defective products from the distribution chain. Participate in audits from watchdog agencies."

### 6.5 Evaluate customer service operations and customer satisfaction (APQC 20595)

Definition: Measures how customers experience support and the products: runs customer surveys, computes satisfaction from responses and cases, finds questions and complaints that repeat, files one decision per repeat, routes the choice, and evaluates warranty and recall performance. Every measure here is computed; surveys and responses are the stored evidence. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling | satisfaction with handling, the question clusters, the decision on each frequent cluster, and the routing of the choice |
| 6.5.2 Measure customer satisfaction with customer- complaint handling and resolution | satisfaction with complaint handling, and the common complaints as clusters in the same loop |
| 6.5.3 Measure customer satisfaction with products and services | satisfaction with products and services, and the feedback requests to Products, Marketing and sales and Supply chain |
| 6.5.4 Evaluate and manage warranty performance | computed warranty performance, the warranty report, decisions to change warranty terms, and fraud findings on claims |
| 6.5.5 Evaluate recall performance | computed recall performance |

APQC note (verbatim): "Calculating and assessing the operational activities of the customer service function. Evaluation is achieved through the customer requests/inquiries handling process, the customer complaint handling process, and product and services quality. Examine activities to ensure high levels of customer service."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Customer service group owns it, or 6.0 owns it, handed down by 6.0), boundary (another function owns it, declared at 6.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

Each process group has its own page:

- [6.1 Develop customer service strategy](processes-6-1.md): 6.1.1 to 6.1.6
- [6.2 Plan and manage customer service contacts](processes-6-2.md): 6.2.1 to 6.2.5
- [6.3 Service products after sales](processes-6-3.md): 6.3.1 to 6.3.4
- [6.4 Manage product recalls and regulatory audits](processes-6-4.md): 6.4.1 to 6.4.6
- [6.5 Evaluate customer service operations and customer satisfaction](processes-6-5.md): 6.5.1 to 6.5.5

## Folded out of the view

- The light fold's target-output table and the frequent-questions loop table are replaced by the processes page and the contract page. The loop's model check, its state diagram and the KCS rules moved from the channels view carry over to the contract page, section 10.
- The "To re-derive" list is closed. Its one item, routing the choice, is resolved on the contract page, section 10: the decision's outcome raises a request at the owning function, and APQC's wording of 6.5.1.3 stays.
- Edge cases E2, E3 and E5 are settled on the contract page, section 10, and under Decisions.
- The draft's list of four person choices is replaced by the table of rule results under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
