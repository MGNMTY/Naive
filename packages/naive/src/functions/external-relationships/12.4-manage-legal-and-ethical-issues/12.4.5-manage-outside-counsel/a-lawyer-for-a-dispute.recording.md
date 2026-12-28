# A founder's dispute reaches a lawyer only after the founder agreed the problem, the choice, the agreement and the budget

Who: a test founder with one dispute and one law firm. Code at `eebb9cde22`, with changes not committed, on 2026-12-28. Every step went as it should.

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

## 2. I add the function that looks after the people outside

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-01T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts add external-relationships --venture .
added External relationships: operations/departments/external-relationships
(exit 0)
```

## 3. I add the function that keeps the suppliers

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-01T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts add supply-chain --venture .
added Supply chain: operations/departments/supply-chain
(exit 0)
```

## 4. I write down the other side

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-other-side","kind":"organization","name":"Test other side"}' env -C magnanimity NAIVE_NOW=2027-03-01T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts parties/test-other-side write --input ../input.json --as person --by Founder
{
  "written": "parties/test-other-side.json",
  "draft": false,
  "gate": null,
  "provenance": "b400bced963408971a5a7530bdf81207839c3ac37feb734f51573cc40bf7cb36",
  "note": "written",
  "changed": {
    "record": {
      "type": "party",
      "from": null,
      "to": null,
      "package": null
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "party",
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

## 5. I write down a law firm

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-firm","kind":"organization","name":"Test firm"}' env -C magnanimity NAIVE_NOW=2027-03-01T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts parties/test-firm write --input ../input.json --as person --by Founder
{
  "written": "parties/test-firm.json",
  "draft": false,
  "gate": null,
  "provenance": "57ef88e2a03530ec98e2ca9db276f8a2acbf73e268324732427b4fcdded7b969",
  "note": "written",
  "changed": {
    "record": {
      "type": "party",
      "from": null,
      "to": null,
      "package": null
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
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

## 6. The firm is an approved supplier

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-firm","name":"Test firm","party":"test-firm","supplies":["legal services"],"status":"approved"}' env -C magnanimity NAIVE_NOW=2027-03-01T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts supply-chain/suppliers/test-firm write --input ../input.json --as person --by Founder
{
  "written": "supply-chain/suppliers/test-firm.json",
  "draft": false,
  "gate": null,
  "provenance": "d576b5317cca2afa1f004cc994d1db034ba46edc623ea3258c57f6b25925f408",
  "note": "written",
  "changed": {
    "record": {
      "type": "supplier",
      "from": null,
      "to": null,
      "package": "supply-chain"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "supplier",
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

## 7. I write down the dispute, the question and the work I want done

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"matter-1","name":"Test dispute","matter_type":"dispute","counterparty":"test-other-side","status":"open","hold":"Test letters","question":"Can the business end the agreement?","tasks":[{"id":"advise","what":"Say whether the agreement can end","done_by":"outside-counsel","knowledge":"contract law"}]}' env -C magnanimity NAIVE_NOW=2027-03-01T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/matters/matter-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/matters/matter-1.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "35cc3f0bb0c9586070b7b71d21a57f41558c33425b3fce8737931f454adc0f79",
  "note": "written",
  "changed": {
    "record": {
      "type": "legal-matter",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "legal-matter",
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

## 8. I'm asked to agree the problem before any lawyer is named

Layers: work-catalogue, decisions. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-02T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts process 12.4.5
Question ecy3c. Manage outside counsel (12.4.5), for legal matter "Test dispute". Asked on 2 March 2027.

  This settles what a lawyer would be hired for. Read what happened, the question and the tasks, and correct any of them with your yes. Give each task to the business or to outside counsel, name the person for each task the business keeps, and say what each may cost. Other functions see the `id` of a task, so put nothing private in it. A no leaves the matter as it was, and nobody is hired until somebody writes its tasks.

  Legal matter "Test dispute"
    What happened:
    - Test dispute. Kind of matter: dispute.
    The question: Can the business end the agreement?
    What the business could lose: When this was written, nothing on record said what losing this would cost.
    Records to keep: Test letters.
    The tasks:
    - Say whether the agreement can end. It is for a lawyer, who must know this: contract law. Nobody has said what it may cost. (`advise`)

  With a yes you may fill in:
    facts, 1 now (1): change a part of one with facts.1.<part>=<value>, or take one out with facts.1=
    question: now Can the business end the agreement?
    tasks, 1 now (advise): change a part of one with tasks.advise.<part>=<value>, or take one out with tasks.advise=
    could_lose: now When this was written, nothing on record said what losing this would cost
    could_win
    turns_on
    dates

  naive process yes ecy3c --by <you> --set facts.1.<part>="..."
  naive process no ecy3c --by <you> --why "..."
(exit 5)
```

## 9. I say yes, and what the work may cost

Layers: identity, decisions. As it should be.

```
$ sh -c 'code=$("$@" process | sed -n "s/^Question \([a-z0-9]*\)\..*/\1/p" | head -1); "$@" process yes "$code" --by Founder '\''--set'\'' '\''tasks.advise.cost={"value":1500,"currency":"USD"}'\''' sh env -C magnanimity NAIVE_NOW=2027-03-02T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts
Your yes is recorded, Founder.
Done: Manage outside counsel (12.4.5).
  It leaves this open:
  - "Engage/Retain outside counsel if necessary": engage-counsel-for-matter-1 waits for a person to decide
  It wrote:
  - legal matter "Test dispute" (relationships/matters/matter-1)
  - decision record "Which lawyer or law firm, if any, should act for the business in matter matter-1?" (decisions/engage-counsel-for-matter-1)
(exit 0)
```

## 10. I choose the firm

Layers: identity, decisions. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-03T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts decide engage-counsel-for-matter-1 --answer test-firm --by Founder --confirm engage-counsel-for-matter-1 --why 'Test reason'
{
  "decided": "engage-counsel-for-matter-1",
  "wording": "own",
  "phase": "discovery",
  "provenance": "02c0aaa5d4618ce1dc607a4aa3ef4c9682968f1034d05f15c6f20a9a27d949aa",
  "unlocks": [],
  "reasons": 4,
  "cites": [
    "relationships/matters/matter-1.json",
    "supply-chain/suppliers/test-firm.json"
  ]
}
(exit 0)
```

## 11. Nothing is given to the firm yet

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-04T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts process 12.4.5
Done: Manage outside counsel (12.4.5) for legal matter "Test dispute".
  It leaves this open:
  - "Engage/Retain outside counsel if necessary": no agreement with Test firm is in force; Test firm has not said whom else they act for
  - "Receive strategy/budget": Test firm has sent no budget for matter matter-1, so no work is given yet
  It wrote:
  - request wants-contract--party--matter-1-test-firm (operations/requests/wants-contract--party--matter-1-test-firm)
  - request wants-budget--party--matter-1-test-firm (operations/requests/wants-budget--party--matter-1-test-firm)
(exit 0)
```

## 12. The firm says it acts for the other side

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-firm-matter-1","person":"test-firm","capacity":"outside-counsel","matter":"relationships/matters/matter-1","whose":"another-client","interest":"We act for Test other side","declared_on":"2027-03-04"}' env -C magnanimity NAIVE_NOW=2027-03-04T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/interests/test-firm-matter-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/interests/test-firm-matter-1.json",
  "draft": false,
  "gate": null,
  "provenance": "713a7844f48bdbbfbe030ac93f55cb7cf22bad73503162fa7d633fa284a3205d",
  "note": "written",
  "changed": {
    "record": {
      "type": "interest-declaration",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "interest-declaration",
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

## 13. Its agreement is drafted

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-firm-letter","title":"Test engagement letter","counterparty":"test-firm","contract_type":"service","status":"draft"}' env -C magnanimity NAIVE_NOW=2027-03-04T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/contracts/test-firm-letter write --input ../input.json --as person --by Founder
{
  "written": "relationships/contracts/test-firm-letter.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "e8cd8f05c6662dcb2266690b17c9501acb3605d651cce1030d45a97c9143da63",
  "note": "written",
  "changed": {
    "record": {
      "type": "contract",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "contract",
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

## 14. Its agreement is signed

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-firm-letter","title":"Test engagement letter","counterparty":"test-firm","contract_type":"service","status":"issued"}' env -C magnanimity NAIVE_NOW=2027-03-04T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/contracts/test-firm-letter write --input ../input.json --as person --by Founder
{
  "written": "relationships/contracts/test-firm-letter.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "0d7b864d60b4f904a275d760034a5cdc3e20554e3b34f39143c53b42a2f1f912",
  "note": "written",
  "changed": {
    "record": {
      "type": "contract",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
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

## 15. It sends what the matter will cost

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"budget-1","matter":"matter-1","from":"test-firm","version":1,"status":"draft","stages":[{"name":"Advice","cost":{"value":1500,"currency":"USD"}}]}' env -C magnanimity NAIVE_NOW=2027-03-04T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/matter-budgets/budget-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/matter-budgets/budget-1.json",
  "draft": false,
  "gate": "spend-money",
  "provenance": "6575a58c6594a7ca59b77827ee7ce68041df2e968cfa7f1edf221855566c1372",
  "note": "written",
  "changed": {
    "record": {
      "type": "matter-budget",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "matter-budget",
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

## 16. I'm asked whether I accept the cost

Layers: work-catalogue, decisions. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-05T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts process 12.4.5
Question 46t85. Manage outside counsel (12.4.5), for legal matter "Test dispute". Asked on 5 March 2027.

  Does the business accept what this lawyer says the matter will cost? With a yes, the lawyer is given the work and each bill is held against these figures. With a no, say what is missing or must change. It then waits for a new budget record with the next `version`, and no work is given meanwhile.

  Matter budget budget-1
    A yes accepts 1,500 USD from Test firm for Test dispute. The business expected 1,500 USD.
    How they will handle it: they do not say
    The stages:
    - Advice: 1,500 USD
    They give no rates.
    What the figures rest on: they do not say
    How a change is agreed: they do not say
    Finance has not said what it found.

  naive process yes 46t85 --by <you>
  naive process no 46t85 --by <you> --why "..."
(exit 5)
```

## 17. I accept it, and the firm still gets no work, because it acts for the other side

Layers: identity, rules. As it should be.

```
$ sh -c 'code=$("$@" process | sed -n "s/^Question \([a-z0-9]*\)\..*/\1/p" | head -1); "$@" process yes "$code" --by Founder ' sh env -C magnanimity NAIVE_NOW=2027-03-05T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts
Your yes is recorded, Founder.
Done: Manage outside counsel (12.4.5).
  It leaves this open:
  - "Engage/Retain outside counsel if necessary": Test firm acts for the other side, Test other side, so choose another lawyer by answering engage-counsel-for-matter-1 again; test-firm-letter gives no start or end, so check that it covers matter matter-1
  - "Receive strategy/budget": budget-1 was accepted, and Finance has not said what it found in it
  It wrote:
  - request wants-contract--party--matter-1-test-firm (operations/requests/wants-contract--party--matter-1-test-firm)
  - matter budget budget-1 (relationships/matter-budgets/budget-1)
  - request wants-budget--party--matter-1-test-firm (operations/requests/wants-budget--party--matter-1-test-firm)
(exit 0)
```

## 18. The firm gives that client up

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"test-firm-matter-1","person":"test-firm","capacity":"outside-counsel","matter":"relationships/matters/matter-1","whose":"another-client","interest":"We act for Test other side","declared_on":"2027-03-04","handled_by":"gave-up-the-interest"}' env -C magnanimity NAIVE_NOW=2027-03-06T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/interests/test-firm-matter-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/interests/test-firm-matter-1.json",
  "draft": false,
  "gate": null,
  "provenance": "d4503c8d5dfd436183770a62557cbd9ca49398a24fdb0e8c8653e615e0ac47fb",
  "note": "written",
  "changed": {
    "record": {
      "type": "interest-declaration",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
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

## 19. Now it is given the work

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-07T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts process 12.4.5
Done: Manage outside counsel (12.4.5) for legal matter "Test dispute".
  It leaves this open:
  - "Engage/Retain outside counsel if necessary": test-firm-letter gives no start or end, so check that it covers matter matter-1
  - "Receive strategy/budget": budget-1 was accepted, and Finance has not said what it found in it
  - "Receive work product and manage/monitor case and work performed": Test firm still owes matter-1-advise-test-firm
  It wrote:
  - counsel work matter-1-advise-test-firm (relationships/counsel-work/matter-1-advise-test-firm)
(exit 0)
```

## 20. The work says what was asked, and of whom

Layers: records. As it should be.

```
$ env -C magnanimity NAIVE_NOW=2027-03-07T09:00:00Z node packages/naive/src/interfaces/cli/naive.ts relationships/counsel-work/matter-1-advise-test-firm read
{
  "id": "matter-1-advise-test-firm",
  "status": "open",
  "matter": "matter-1",
  "from": "test-firm",
  "kind": "other",
  "asked": "Say whether the agreement can end",
  "asked_on": "2027-03-07"
}
(exit 0)
```
