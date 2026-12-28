# Any process starts as soon as its own records are there, and Strategy is only suggested first

Who: a founder on the first day, who already has a customer and a product to make. Code at `c90c401d5d`, on 2026-12-28. Every step went as it should.

## 1. I start my business

Layers: harness, records. As it should be.

```
$ node packages/naive/src/interfaces/cli/naive.ts new magnanimity --yes --skip-install
Creating a new software startup in <folder>/magnanimity, with Founder as its founder, wearing every hat.


Success! Created magnanimity at <folder>/magnanimity
Workspace: Naive workspace at <folder> (naive-workspace.json), clock in UTC
Git: initialized, with a first commit
Legal documents: none connected yet. Point Naive at them later with --source legal=google-drive:<folder> (or docusign, local-folder), and draft the founder agreement with the founding-agreement kit.

Inside that directory, you can run:

  npm run dev
    Opens the board at http://127.0.0.1:4331 and checks each record as you save it.

  npm run check
    Runs every check that applies to the venture.

  npm run build
    Checks every package and writes a release.

We suggest that you begin by typing:

  cd magnanimity
  npm run dev
(exit 0)
```

## 2. I list the functions I run

Layers: records. As it should be.

```
$ env -C magnanimity sed -i '1s/{/{ "departments": ["strategy", "marketing-and-sales", "supply-chain", "customer-service"],/' venture.json

(exit 0)
```

## 3. I ask what to do, and Strategy comes first

Layers: harness, work-catalogue, order. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts due --json
{
  "at": "2026-12-28T08:53:06.856Z",
  "due": [
    {
      "workflow": "strategy/1.1.1",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Assess the external environment",
      "role": "strategy-agent",
      "trigger": {
        "kind": "schedule",
        "every": "once"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": true,
      "status": "due",
      "why": "It runs once and has not run.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.6",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Review execution of strategic initiatives",
      "role": "strategy-agent",
      "trigger": {
        "kind": "schedule",
        "every": "monthly"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": true,
      "unwritten": true,
      "status": "due",
      "why": "It runs monthly and has never run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.1.1",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Perform customer and market intelligence analysis",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "schedule",
        "every": "once"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": true,
      "unwritten": true,
      "status": "due",
      "why": "It runs once and has not run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.1",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Manage leads/opportunities",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "schedule",
        "every": "weekly"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "due",
      "why": "It runs weekly and has never run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.1",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Develop production and materials strategies",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "schedule",
        "every": "once"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "due",
      "why": "It runs once and has not run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.2.5",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Manage suppliers",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "schedule",
        "every": "monthly"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "due",
      "why": "It runs monthly and has never run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.1.1",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Define customer service requirements across the enterprise",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "schedule",
        "every": "once"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "due",
      "why": "It runs once and has not run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.5.1",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Measure customer satisfaction with customer problems, requests, and inquiries handling",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "schedule",
        "every": "weekly"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "due",
      "why": "It runs weekly and has never run. Its steps are not in Naive yet, so there is nothing to start.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.1.2",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Survey market and determine customer needs and wants",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.1.3",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Assess the internal environment",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.1.4",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Establish strategic vision",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.1.5",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Conduct organization restructuring opportunities",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.1",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Develop overall mission statement",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.2",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Define and evaluate strategic options to achieve the mission",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.3",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Set/Develop long-term enterprise strategy",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.4",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Coordinate and align cross-functional and process strategies",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.5",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Create organizational design",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.6",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Develop and set organizational objectives",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.7",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Formulate business unit strategies",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.8",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Develop customer experience strategy",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.2.9",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Communicate strategies internally and externally",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.1",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Develop strategic initiatives",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.2",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Evaluate strategic initiatives",
      "role": "strategy-agent",
      "trigger": {
        "kind": "record-state",
        "type": "strategy/bets",
        "state": "registered"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": true,
      "unwritten": true,
      "status": "not-due",
      "why": "Nothing was written to strategy/bets; it starts when a record of it is registered.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.3",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Select strategic initiatives",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.4",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Establish high-level measures",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.5",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Execute strategic initiatives",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.3.7",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Refine strategic initiatives and project plans as needed",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.4.1",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Develop business models",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.4.2",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Maintain business models",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "strategy/1.4.3",
      "subject": null,
      "waits_on": null,
      "function": "strategy",
      "title": "Establish business model governance",
      "role": "strategy-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.1.2",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Evaluate and prioritize market opportunities",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.1",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Define offering and customer value proposition",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.2",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop and manage brands",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.3",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Define pricing strategy",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.4",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Define and manage channel strategy",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.5",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Analyze and manage channel performance",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.6",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop marketing communication strategy",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.2.7",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Design and manage customer loyalty program",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.1",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Establish goals, objectives, and measures for products/services by channel/segment",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.2",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Establish marketing budgets",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.3",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop and manage pricing",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.4",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop and manage promotional activities",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "schedule",
        "every": "daily",
        "during": "campaign"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "not-due",
      "why": "It runs only while a campaign that lists it is open, and none is.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.5",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Track customer management measures",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.6",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Analyze and respond to customer insight",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.7",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop and manage packaging strategy",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.8",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop go-to-market strategy",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.3.9",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Manage product marketing material",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.4.1",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop sales forecast",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.4.2",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop sales partner/alliance relationships",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.4.3",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Establish overall sales budgets",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.4.4",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Establish sales goals and measures",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.4.5",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Establish customer management measures",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.2",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Manage customers and accounts",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.3",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Develop and manage sales proposals, bids, and quotes",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.4",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Manage sales orders",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.5",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Manage sales partners and alliances",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.6",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Perform sales at physical outlets",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.7",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Perform field sales",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "marketing-and-sales/3.5.8",
      "subject": null,
      "waits_on": null,
      "function": "marketing-and-sales",
      "title": "Perform digital sales",
      "role": "marketing-and-sales-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.2",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Manage demand for products",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.3",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Create materials plan",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.4",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Create and manage master production schedule",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.5",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Plan distribution requirements",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.6",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Establish distribution planning constraints",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.7",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Review distribution planning policies",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.1.8",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Develop quality standards and procedures",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.2.1",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Provide sourcing governance",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.2.2",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Develop category plan",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.2.3",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Select suppliers and develop/maintain contracts",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.2.4",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Order materials and services",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.3.1",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Schedule production",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.3.2",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Produce/Assemble product",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.3.3",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Perform quality testing",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.3.4",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Maintain production records and manage lot traceability",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.4.1",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Provide logistics governance",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.4.2",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Plan and manage inbound material flow",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.4.3",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Operate warehousing",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.4.4",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Operate outbound transportation",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "supply-chain/4.4.5",
      "subject": null,
      "waits_on": null,
      "function": "supply-chain",
      "title": "Deliver last mile delivery services",
      "role": "supply-chain-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.1.2",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Define customer service experience",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.1.3",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Define and manage customer service channel strategy",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.1.4",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Define customer service policies and procedures",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.1.5",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Establish target service level for each customer segment",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.1.6",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Identify and define customer service strategy integrations",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.2.1",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Plan and manage customer service work force",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.2.2",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Manage customer service problems, requests, and inquiries",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "record-state",
        "type": "support/cases",
        "state": "created"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "status": "not-due",
      "why": "Nothing was written to support/cases; it starts when a record of it is created.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.2.3",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Manage customer complaints",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.2.4",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Process returns",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.2.5",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Report incidents and risks to regulatory bodies",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.3.1",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Register products",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.3.2",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Process warranty claims",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.3.3",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Manage supplier recovery",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.3.4",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Service products",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.4.1",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Initiate recall",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.4.2",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Assess the likelihood and consequences of occurrence of any hazards",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.4.3",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Manage recall related communications",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.4.4",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Submit regulatory reports",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.4.5",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Monitor and audit recall effectiveness",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.4.6",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Manage recall termination",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.5.2",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Measure customer satisfaction with customer- complaint handling and resolution",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.5.3",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Measure customer satisfaction with products and services",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.5.4",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Evaluate and manage warranty performance",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    },
    {
      "workflow": "customer-service/6.5.5",
      "subject": null,
      "waits_on": null,
      "function": "customer-service",
      "title": "Evaluate recall performance",
      "role": "customer-service-agent",
      "trigger": {
        "kind": "request"
      },
      "last_done": null,
      "last_failed": null,
      "in_phase": false,
      "unwritten": true,
      "status": "on-request",
      "why": "It starts when a lead or a person hands it off.",
      "next_due": null,
      "time_box": null,
      "missing": []
    }
  ]
}
(exit 0)
```

## 4. I start with a customer's problem instead, and it asks me about it

Layers: harness, work-catalogue, order. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 6.2.2
Question 768mc. Manage customer service problems, requests, and inquiries (6.2.2). Asked on 28 December 2026.

  The support case is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze problems, requests, and inquiries.

  What it needs:
    opened (needed): When the customer made contact
    channel (needed)
    kind (needed): complaint: an expression of dissatisfaction that needs a response (ISO 10002); a person closes it
    summary (needed): What the customer needs, in a sentence, with no personal details
    status (needed)

  naive process yes 768mc --by <you> --set opened="..." --set channel="..." --set kind="..." --set summary="..." --set status="..."
  naive process no 768mc --by <you>   if you do not have it yet
(exit 5)
```

## 5. I start on demand for my product, and no other process stands before it

Layers: harness, work-catalogue, order. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 4.1.2
Stopped: Manage demand for products (4.1.2) cannot go further yet.
  7 later parts of this process are not in Naive yet, so nothing is asked of you there.
(exit 1)
```

## 6. I write down the customer I already have

Layers: harness, records, rules. As it should be.

```
$ env -C magnanimity sh -c 'printf %s "$1" > record.json; shift; "$@" --input record.json --as person' sh '{"id":"test-customer","name":"Test customer"}' node packages/naive/src/interfaces/cli/naive.ts customers/test-customer write
{
  "written": "customers/test-customer.json",
  "draft": false,
  "gate": null,
  "provenance": "b4fea6da58a212b21a94ec68fd25ccd268d0d580488f36d2c79c52127b0824df",
  "note": "written",
  "changed": {
    "record": {
      "type": "customer",
      "from": null,
      "to": null,
      "package": "customers"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "customer",
        "from": "layer off",
        "to": "held"
      }
    ]
  },
  "next": {
    "route": "governance/decisions",
    "action": "decide",
    "who": "a person",
    "command": "mentura decide product-exists --venture magnanimity --by <your name>",
    "why": "Does a product already exist (in use, for sale, a prototype or a pilot), or is the venture still an idea?"
  }
}
(exit 0)
```

## 7. I survey my market before I have a test plan, and it asks me about the problem

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 1.1.2
Question snfwa. Survey market and determine customer needs and wants (1.1.2). Asked on 28 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Conduct qualitative/quantitative research and assessments.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes snfwa --by <you> --set statement="..." --set segment="..."
  naive process no snfwa --by <you>   if you do not have it yet

Question y6y3u. Survey market and determine customer needs and wants (1.1.2). Asked on 28 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Conduct qualitative/quantitative research and assessments.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes y6y3u --by <you> --set who="..."
  naive process no y6y3u --by <you>   if you do not have it yet

Question k6czh. Survey market and determine customer needs and wants (1.1.2). Asked on 28 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Assess customer needs and wants.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes k6czh --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no k6czh --by <you>   if you do not have it yet
(exit 5)
```

## 8. I start on Strategy, and it asks me the first question

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 1.1.1
Question k5y4q. Assess the external environment (1.1.1). Asked on 28 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes k5y4q --by <you> --set statement="..." --set segment="..."
  naive process no k5y4q --by <you>   if you do not have it yet

Question q4xru. Assess the external environment (1.1.1). Asked on 28 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes q4xru --by <you> --set who="..."
  naive process no q4xru --by <you>   if you do not have it yet

Question qqsvg. Assess the external environment (1.1.1). Asked on 28 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes qqsvg --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no qqsvg --by <you>   if you do not have it yet
(exit 5)
```
