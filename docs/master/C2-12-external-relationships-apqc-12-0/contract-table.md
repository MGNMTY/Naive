# External relationships: the generated contract table

Up: [owners, boundary, requests and needs](contract.md)

Gap table: covered by [the view's table](README.md#gap-table)

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 12.1.1 | a goal or budget shows a funding need that debt could meet, a lender's reporting occurrence falls due, or a lender's message is routed here | relationship | relationship, meeting, meeting-obligation, engagement-program, disclosure, lender-packet, request: record the debt raise and facility | stakeholder-profile, goal, budget, money-summary, financial-statement, raise, stakeholder-agreement | B6 or B8 node |
| 12.1.2 | an analyst covering the market is found or asks for a briefing, or a product or strategy change is due to be told | relationship | relationship, meeting, disclosure, analyst-briefing, request: market intelligence | stakeholder-profile, product, competitor, industry-anatomy, market-analysis, value-proposition, strategy brief | B6 or B8 node |
| 12.1.3 | a meeting-obligation occurrence falls due (the monthly or quarterly update, the annual meeting), a shareholder's question is routed here, or the ownership record gains a holder | board-update | board-update, relationship, meeting-obligation, meeting, engagement-program, disclosure, request: answer the asks | shareholder-list, ownership, money-summary, financial-statement, goal, vision, strategy brief, raise, stakeholder-agreement, stakeholder-profile | compiled |
| 12.2.1 | a rule or authority that affects the business is named by an obligation or a risk, or a relationship's review falls due | relationship | relationship, meeting, relationship-review, decision: responsible executive, request: record the obligation | obligation, risk, industry-anatomy, stakeholder-profile, people, advocacy-position | B6 or B8 node |
| 12.2.2 | an agency the business must deal with is named, an audit inquiry is routed here, or a meeting with an agency falls due | relationship | relationship, meeting, engagement-program, disclosure, audit-inquiry-response, request: audit evidence | obligation, audit, audit-finding, filing, stakeholder-profile | B6 or B8 node |
| 12.2.3 | a trade group is proposed, a membership's renewal falls due, or its review shows it no longer serves its purpose | relationship | relationship, relationship-review, decision: join, keep or leave, request: membership agreement and fee | industry-anatomy, goal, budget, money-summary, stakeholder-profile, stakeholder-agreement | B6 or B8 node |
| 12.2.4 | a rule that affects the business is proposed or changing, or a position's reporting period ends | advocacy-position | advocacy-position, decision: take a position, request: registration filing and spend | obligation, risk, industry-anatomy, goal, values, relationship | 12.0 |
| 12.3.1 | Finance closes a period's statements, or a board meeting or release falls due | financial-results-report | financial-results-report, relationship, disclosure, request: the period's statements | financial-statement, money-summary, budget, goal, board, ownership | compiled |
| 12.3.2 | an audit finding is recorded, or a board meeting falls due | audit-findings-report | audit-findings-report, relationship, disclosure, request: remediation | audit-finding, audit, risk, board | compiled |
| 12.4.1 | the values or a policy change | code-of-ethics | code-of-ethics, request: adopt the policy | values, policy | compiled |
| 12.4.2 | a governance record changes, or a disclosure that states governance falls due | governance-summary | governance-summary, request: change governance | decision-rights, delegation, founder-agreement, board, ownership | compiled |
| 12.4.3 | an obligation or risk names an area a preventive program would cover | request: preventive program | request: preventive program | risk, obligation, policy | B6 or B8 node |
| 12.4.4 | an occurrence or filing falls due, or the period ends | boundary-compliance-status | boundary-compliance-status, request: close the gap | obligation, filing, meeting-obligation, disclosure, risk | computed |
| 12.4.5 | a legal question exceeds what the business can answer itself, or a matter needs counsel | decision: engage counsel | decision: engage counsel, legal-matter, request: open the legal matter, request: budget and payment, legal-performance | risk, obligation, legal-matter, budget, money-summary | B6 or B8 node |
| 12.4.6 | a product or brand creates something protectable, a renewal falls due, or a misuse is routed here | request: protect the right | request: protect the right | ip-asset, product, marketing-brand, policy | B6 or B8 node |
| 12.4.7 | a dispute or claim is routed here | decision: settle, defend or do nothing | decision: settle, defend or do nothing, request: open the dispute matter | legal-matter, risk, obligation, stakeholder-agreement | B6 or B8 node |
| 12.4.8 | a legal question is routed here | request: legal question | request: legal question, legal-opinion | obligation, risk, legal-matter, policy | B6 or B8 node |
| 12.4.9 | a relationship of 12's reaches the point of an agreement, or another function asks for terms to be negotiated | stakeholder-agreement | stakeholder-agreement, request: contract for another role | relationship, raise, obligation, risk, constraints | 12.4 |
| 12.5.1 | the community profile is approved, or a community program's round falls due | relationship | relationship, engagement-program, meeting | stakeholder-profile, values, marketing-message, goal, strategy brief | B6 or B8 node |
| 12.5.2 | an outlet or journalist is found, asks a question, or a release is due | relationship | relationship, meeting, disclosure | stakeholder-profile, marketing-message, product, competitor, press-release | B6 or B8 node |
| 12.5.3 | a political risk in a region is recorded, or a civic program asks for support | advocacy-position | advocacy-position, request: civic spend | risk, obligation, goal, values | 12.0 |
| 12.5.4 | a product, raise or milestone that may be announced is recorded | press-release | press-release, decision: approve the text | marketing-message, marketing-brand, product, money-summary, raise, relationship | compiled |
| 12.5.5 | a release's text is approved and its embargo has passed | disclosure | disclosure, request: log the publication | press-release | 12.0 |
