# Finance: the processes of 9.11 Perform global trade services

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 9.11.1 Screen sanctioned party list (APQC 14090)

Definition: Checks every party the business trades with against the restricted party lists, and stops on a match. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new customer, supplier or investor, a shipment, or a list update |
| End state | every party screened on the current lists, and every match held for a person |
| Primary output | trade-screening |
| Outputs | trade-screening (Stored); decision: screening match (Decision) |
| Inputs | supplier (boundary); relationship (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | parties unscreened (should be 0); days since the last full screen |
| Done conditions | each screening names the lists and their version [code: schema decode]; each match is settled by a person [code: B6 decision check] |

APQC note (verbatim): "Evaluating the approved list of parties for engaging in international trade in order to ensure the safety of the organization's business transactions. Examine agents that have been granted legal rights to engage in global trade and their credentials."

### 9.11.2 Control exports and imports (APQC 14091)

Definition: Decides whether each export or import needs a licence, and records the determination. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new product or destination, or a shipment |
| End state | each shipment has a determination |
| Primary output | trade-screening |
| Outputs | trade-screening (Stored); decision: licence (Decision) |
| Inputs | product (boundary); supplier (boundary); obligation (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | shipments without a determination (should be 0) |
| Done conditions | each shipment cites its determination [code: reference check] |

APQC note (verbatim): "Overseeing and directing the flow of trade to/from the organization in order to ensure financial gains."

### 9.11.3 Classify products (APQC 14092)

Definition: Decides the tariff classification of each product that crosses a border, and asks Products to record it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product is first shipped across a border |
| End state | each traded product classified |
| Primary output | decision-record |
| Outputs | decision-record (Stored, which customs code goods go under in a place); request (Stored, to put a settled code on the product) |
| Inputs | inventory-item (boundary); product (boundary); bill-of-materials (boundary); authority-notice (boundary); shipment (boundary); decision-record (own) |
| Controls | none |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | products traded without a classification |
| Done conditions | each classification is a decision citing its source [code: B6 decision check] |

APQC note (verbatim): "Systematically categorizing products/services for their suitability to international trade. Create classes and categories for demarcating the types of products suitable for international trade. Study requisite national and international standards and the adherence of the organization's portfolio of offerings to these."

### 9.11.4 Perform currency conversion (APQC 19593)

Definition: Converts amounts for trade at the rate used and records it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a trade amount is in another currency |
| End state | each amount converted at a recorded rate |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored) |
| Inputs | exchange-rate (function); money-account (function); payment (function); invoice (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync) |
| Measures | conversions without a recorded rate (should be 0) |
| Done conditions | each entry names its rate [code: reference check] |

APQC note (verbatim): "Identifying current exchange rates between two currencies and converting the foreign currency to that of the local monetary unit. I.E., yen to US dollar."

### 9.11.5 Calculate duty (APQC 14093)

Definition: Calculates the duty and tax on goods moving in or out, on the declaration. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goods are booked to cross a border |
| End state | duty calculated on each declaration |
| Primary output | customs-declaration |
| Outputs | customs-declaration (Stored) |
| Inputs | product (boundary); purchase-order (boundary); supplier (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | declarations with duty corrected later |
| Done conditions | each line has a classification, a value and a duty [code: schema decode] |

APQC note (verbatim): "Computing the excise duty to be paid during international trade."

### 9.11.6 Communicate with customs (APQC 14094)

Definition: Lodges each declaration with customs, through the broker where there is one, and pays the duty as a person approves. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a declaration is ready |
| End state | the declaration lodged and the duty paid |
| Primary output | customs-declaration |
| Outputs | customs-declaration (Stored); payment (Stored) |
| Inputs | customs-declaration (own); trade-screening (own); purchase-order (boundary); supplier (boundary); customer-account (boundary) |
| Controls | spend-money decision class; legal-or-terms decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); founder (decide, approve, sign) |
| Measures | declarations held by customs |
| Done conditions | each lodged declaration cites its screening [code: reference check]; each duty payment is approved by a person [person: signed act] |

APQC note (verbatim): "Communicating with the customs department to ensure fluid compliance. Share pertinent information mandated by law with the government agency that controls and collects the duties levied for the international exchange of products/services."

### 9.11.7 Document trade (APQC 14095)

Definition: Compiles the documents a shipment needs (commercial invoice, packing list, certificate of origin) from the records behind them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a shipment is booked |
| End state | the documents compiled and attached to the declaration |
| Primary output | trade documents |
| Outputs | trade documents (Compiled); customs-declaration (Stored) |
| Inputs | customs-declaration (own); invoice (function); purchase-order (boundary); product (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | shipments held for documents |
| Done conditions | each document cites its records [code: reference check] |

APQC note (verbatim): "Documenting and recording the trade processes while making transactions, noting the description, quality, number, transportation medium, indemnity, and inspection."

### 9.11.8 Process trade preferences (APQC 14096)

Definition: Claims the trade preferences the goods qualify for, on the declaration. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goods qualify under a trade agreement |
| End state | each qualifying declaration claims its preference |
| Primary output | customs-declaration |
| Outputs | customs-declaration (Stored); origin-certificate (Stored) |
| Inputs | product (boundary); supplier (boundary); obligation (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | preferences missed |
| Done conditions | each claim cites its origin evidence [code: reference check] |

APQC note (verbatim): "Preparing global trade under preference, which allows the organization to import/export products at a lower or nil rate of customs duty and/or levy charge."

### 9.11.9 Handle restitution (APQC 14097)

Definition: Claims back duty the business overpaid or may recover, and records the refund. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goods are re-exported, returned or found overpaid |
| End state | each claim filed and each refund recorded |
| Primary output | payment |
| Outputs | payment (Stored); customs-declaration (Stored) |
| Inputs | customs-declaration (own); product (boundary); purchase-order (boundary) |
| Controls | none |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | duty recovered |
| Done conditions | each refund cites its declaration [code: reference check] |

APQC note (verbatim): "Administering and overseeing all restitution activities the organization may be subjected to. Manage compliance with apposite legal frameworks. Make any restitution that may be required by law; comply with authorities over any fines or non-financial measures imposed."

### 9.11.10 Prepare letter of credit (APQC 14098)

Definition: Arranges letters of credit that assure payment on delivery, as instruments a person signs. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a trade contract calls for a letter of credit |
| End state | the letter of credit issued or received and recorded |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored) |
| Inputs | purchase-order (boundary); supplier (boundary); invoice (function); money-account (function); relationship (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days to issue |
| Done conditions | each letter of credit is a person's signed act [person: signed act] |

APQC note (verbatim): "Creating a document assuring that a seller will receive payment when certain delivery conditions are met. (If the buyer is unable to make payment on the purchase, a bank covers the outstanding amount.)"
