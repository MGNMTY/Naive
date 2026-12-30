# A founder is asked what to do about an overdue bill, and is told what is still owed

Who: a test founder whose customer paid a third of a bill and is late with the rest. Code at `668981199a`, on 2026-12-30. 1 of 11 steps did not go as they should.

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

## 2. I record a bill of 900 dollars that was due on 30 November

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-bill","direction":"issued","status":"issued","customer":"test-buyer","issue_date":"2026-11-01","due_date":"2026-11-30","currency":"USD","payable_amount":{"value":900,"currency":"USD"},"lines":[{"description":"TEST benches","line_amount":{"value":900,"currency":"USD"}}]}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-bill write --input ../record.json --as person
{
  "written": "finance/invoices/test-bill.json",
  "draft": false,
  "gate": null,
  "provenance": "7a3dcf97b41765c3333f5d56c9dd5bb3667476d678e1b13352e8266c67b63439",
  "note": "written",
  "changed": {
    "record": {
      "type": "invoice",
      "from": null,
      "to": null,
      "package": "finance"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "invoice",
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

## 3. I record that 300 dollars came in

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-part","direction":"incoming","kind":"payment","status":"fulfilled","invoice":"test-bill","value_date":"2026-12-05","amount":{"value":300,"currency":"USD"},"money_account":"test-bank"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/payments/test-part write --input ../record.json --as person
{
  "written": "finance/payments/test-part.json",
  "draft": false,
  "gate": "spend-money",
  "provenance": "84ced9f8f1da05446a4d40cc2a9c8379f2db64ec600a45dfb949a9635047ebe8",
  "note": "written",
  "changed": {
    "record": {
      "type": "payment",
      "from": null,
      "to": null,
      "package": "finance"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "payment",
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

## 4. I ask what to do about late customers

Layers: harness, runtime, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 9.2.4 --fixtures ../answers.json
Question kwhsx. Manage and process collections (9.2.4). Asked on 29 December 2026.

  What was said in the meeting on overdue accounts? Write down each thing said, with when it was said, who said it and which bill it was about. For each bill, end with the next step, said by whoever takes it.

  Meeting "Overdue accounts, 2026-12-29"
    test-bill: test-bill, test-buyer

  With a yes you may fill in:
    minutes (needed)

  naive process yes kwhsx --by <you> --set minutes="..."
  naive process no kwhsx --by <you>
(exit 5)
```

## 5. I look at the decisions that wait on me, and the bill is there

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions
57 now      product-exists
       why: 1 decision wait on it; fails closed: the work behind it waits; unlocks Write product cards for what exists or is planned; settles the strategy brief
  35 now      strategy-problem
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-vision
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-mission
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-icp
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-competence
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-business-models
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-phase
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-exit-criteria
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-markets
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-channels
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-alignment
       why: fails closed: the work behind it waits; settles the strategy brief
  35 now      strategy-tagline
       why: fails closed: the work behind it waits; settles the strategy brief
  15 now      overdue-test-bill
       why: fails closed: the work behind it waits
  10 now      founding-team
       why: unlocks Draft the founder agreement with the founding-agreement kit
(exit 0)
```

## 6. I read the question: which bill, since when, and what is still owed

Layers: records, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions/overdue-test-bill read --as person
{
  "id": "overdue-test-bill",
  "reasons": [
    {
      "claim": "600 USD is still owed and was due on 2026-11-30",
      "kind": "for",
      "given_by": {
        "kind": "agent",
        "id": "finance-agent"
      }
    },
    {
      "claim": "Nobody has looked at what the customer said",
      "kind": "context",
      "given_by": {
        "kind": "agent",
        "id": "finance-agent"
      }
    }
  ],
  "provenance": {
    "drafted_by": {
      "kind": "agent"
    }
  },
  "question": "What do we do next about bill test-bill to test-buyer, which was due on 2026-11-30?",
  "decides": {
    "path": "finance/invoices/test-bill.json"
  },
  "options": [
    "Send a reminder"
  ],
  "status": "open"
}
(exit 0)
```

## 7. I record that 200 dollars more came in

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-more","direction":"incoming","kind":"payment","status":"fulfilled","invoice":"test-bill","value_date":"2026-12-20","amount":{"value":200,"currency":"USD"},"money_account":"test-bank"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/payments/test-more write --input ../record.json --as person
{
  "written": "finance/payments/test-more.json",
  "draft": false,
  "gate": "spend-money",
  "provenance": "5af004c900f5a05419cdad9de7fa624a8847cfc7a49c5a50853daa158cccbd7d",
  "note": "written",
  "changed": {
    "record": {
      "type": "payment",
      "from": null,
      "to": null,
      "package": "finance"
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

## 8. I ask again

Layers: harness, runtime. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 9.2.4 --fixtures ../later.json
Question kwhsx. Manage and process collections (9.2.4). Asked on 29 December 2026.

  What was said in the meeting on overdue accounts? Write down each thing said, with when it was said, who said it and which bill it was about. For each bill, end with the next step, said by whoever takes it.

  Meeting "Overdue accounts, 2026-12-29"
    test-bill: test-bill, test-buyer

  With a yes you may fill in:
    minutes (needed)

  naive process yes kwhsx --by <you> --set minutes="..."
  naive process no kwhsx --by <you>
(exit 5)
```

## 9. I read the question again: 400 dollars are still owed

Layers: records, state. Missing: the words "400 USD is still owed"; no "600 USD", and it was there.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions/overdue-test-bill read --as person
{
  "id": "overdue-test-bill",
  "reasons": [
    {
      "claim": "600 USD is still owed and was due on 2026-11-30",
      "kind": "for",
      "given_by": {
        "kind": "agent",
        "id": "finance-agent"
      }
    },
    {
      "claim": "Nobody has looked at what the customer said",
      "kind": "context",
      "given_by": {
        "kind": "agent",
        "id": "finance-agent"
      }
    }
  ],
  "provenance": {
    "drafted_by": {
      "kind": "agent"
    }
  },
  "question": "What do we do next about bill test-bill to test-buyer, which was due on 2026-11-30?",
  "decides": {
    "path": "finance/invoices/test-bill.json"
  },
  "options": [
    "Send a reminder"
  ],
  "status": "open"
}
(exit 0)
```

## 10. I choose to send a reminder

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decide overdue-test-bill --by founder --answer 'Send a reminder' --confirm overdue-test-bill
{
  "decided": "overdue-test-bill",
  "wording": "own",
  "phase": "discovery",
  "provenance": "d44df934f62056dc8ae5bb4812b947e82bcfb560879478e210d4ac891998a9b0",
  "unlocks": [],
  "reasons": 2,
  "cites": []
}
9.2.4 waited on a question this changed. Carry it on: naive process 9.2.4
(exit 0)
```

## 11. I read it once more: it is decided, by me

Layers: records, state. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions/overdue-test-bill read --as person
{
  "id": "overdue-test-bill",
  "reasons": [
    {
      "claim": "600 USD is still owed and was due on 2026-11-30",
      "kind": "for",
      "given_by": {
        "kind": "agent",
        "id": "finance-agent"
      }
    },
    {
      "claim": "Nobody has looked at what the customer said",
      "kind": "context",
      "given_by": {
        "kind": "agent",
        "id": "finance-agent"
      }
    }
  ],
  "provenance": {
    "drafted_by": {
      "kind": "agent"
    },
    "approved_by": "founder",
    "approved_at": "2026-12-29T09:00:00Z",
    "phase": "discovery",
    "wording": "own",
    "via": "cli",
    "reasons": [
      {
        "claim": "600 USD is still owed and was due on 2026-11-30",
        "kind": "for",
        "given_by": {
          "kind": "agent",
          "id": "finance-agent"
        }
      },
      {
        "claim": "Nobody has looked at what the customer said",
        "kind": "context",
        "given_by": {
          "kind": "agent",
          "id": "finance-agent"
        }
      }
    ]
  },
  "question": "What do we do next about bill test-bill to test-buyer, which was due on 2026-11-30?",
  "decides": {
    "path": "finance/invoices/test-bill.json"
  },
  "options": [
    "Send a reminder"
  ],
  "status": "decided",
  "answer": "Send a reminder"
}
(exit 0)
```
