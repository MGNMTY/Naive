# A bill is not paid twice, an entry balances, and only a person changes the budget

Who: a founder who keeps the books. Code at `98637bf5a1`, on 2026-12-28. Every step went as it should.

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

## 2. I record a bill of 100 dollars

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-hosting","status":"issued","direction":"received","issue_date":"2026-12-01","currency":"USD","lines":[{"description":"TEST hosting","line_amount":{"value":100,"currency":"USD"}}],"payable_amount":{"value":100,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-hosting write --input ../record.json --as person
{
  "written": "finance/invoices/test-hosting.json",
  "draft": false,
  "gate": null,
  "provenance": "d937e0096337b92e12e412036bc5d85658b645ceaa3eac0f8e7522b5a6e3a17d",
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

## 3. I record that I paid it by card

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-card","status":"fulfilled","direction":"outgoing","amount":{"value":100,"currency":"USD"},"invoice":"test-hosting"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/payments/test-card write --input ../record.json --as person
{
  "written": "finance/payments/test-card.json",
  "draft": false,
  "gate": "spend-money",
  "provenance": "b6ff048c96f4ceb8330097afb5df106cfe9aa119ea29dca3d77d8571556105c3",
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

## 4. I record it as paid a second time, by transfer, and Naive says what is left to pay

Layers: rules. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-transfer","status":"fulfilled","direction":"outgoing","amount":{"value":100,"currency":"USD"},"invoice":"test-hosting"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/payments/test-transfer write --input ../record.json --as person
test-transfer would pay more than bill test-hosting owes, so nothing was saved. It is for 100 USD. Already approved or paid: test-card (100 USD, paid). Left to pay: 0 USD, and test-transfer is for 100 USD
(exit 1)
```

## 5. I look: the second payment is not there

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/payments read --as person
{
  "test-card": {
    "id": "test-card",
    "status": "fulfilled",
    "direction": "outgoing",
    "amount": {
      "value": 100,
      "currency": "USD"
    },
    "invoice": "test-hosting"
  }
}
(exit 0)
```

## 6. I issue an entry whose two sides differ

Layers: rules. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-entry","status":"issued","entry_date":"2026-12-01","lines":[{"account":"test-hosting-cost","debit":{"value":100,"currency":"USD"}},{"account":"test-bank","credit":{"value":90,"currency":"USD"}}]}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/journal/test-entry write --input ../record.json --as person
Journal entry test-entry does not balance, so nothing was saved: the debits come to 100 USD and the credits to 90 USD. Make the two sides equal in each currency, or keep it as a draft until they are
(exit 1)
```

## 7. I put it right and issue it

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-entry","status":"issued","entry_date":"2026-12-01","lines":[{"account":"test-hosting-cost","debit":{"value":100,"currency":"USD"}},{"account":"test-bank","credit":{"value":100,"currency":"USD"}}]}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/journal/test-entry write --input ../record.json --as person
{
  "written": "finance/journal/test-entry.json",
  "draft": false,
  "gate": null,
  "provenance": "8782ed4fc2512b95004035b492befd084ee2f89f501781b8da1f53f426525d0c",
  "note": "written",
  "changed": {
    "record": {
      "type": "journal-entry",
      "from": null,
      "to": null,
      "package": "finance"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "journal-entry",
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

## 8. I set the budget

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-2027","title":"TEST 2027","currency":"USD","scenario":"base","start":"2027-01","end":"2027-12","opening_cash":{"amount":1000,"as_of":"2026-12-31","source":"money/_summary"},"lines":[{"category":"software","period":"2027-01","kind":"spend","amount":100,"source":"assumption: a test figure"}]}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/budget/test-2027 write --input ../record.json --as person
{
  "written": "finance/budget/test-2027.json",
  "draft": false,
  "gate": "spend-money",
  "provenance": "2b4098714e27b32f6c9b23bebbe6d87654f8d337527300c4ed2f59676b6afd5d",
  "note": "written",
  "changed": {
    "record": {
      "type": "budget",
      "from": null,
      "to": null,
      "package": "finance"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "budget",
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

## 9. Finance's agent raises it, and the change waits for me

Layers: identity, rules. As it should be.

```
$ env MENTURA_ACTOR_ID=finance-agent sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-2027","title":"TEST 2027","currency":"USD","scenario":"base","start":"2027-01","end":"2027-12","opening_cash":{"amount":1000,"as_of":"2026-12-31","source":"money/_summary"},"lines":[{"category":"software","period":"2027-01","kind":"spend","amount":900,"source":"assumption: a test figure"}]}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/budget/test-2027 write --input ../record.json --as agent
{
  "written": "_drafts/finance__budget__test-2027.json.draft",
  "draft": true,
  "gate": "spend-money",
  "provenance": "f0e4f24e2c3e3d64eb35f3645ef25b19111588599e3666b17bfb95e0d1cb29e3",
  "note": "budget is a spend-money decision (escalate, owner founder): written as a draft for a person to accept",
  "changed": {
    "record": {
      "type": "budget",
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
    "route": "finance/budget/test-2027",
    "action": "accept",
    "who": "a person",
    "command": "mentura accept finance/budget/test-2027 --venture magnanimity",
    "why": "the write is held as a draft until a person accepts it"
  }
}
(exit 0)
```

## 10. I look: the budget is as I set it

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/budget/test-2027 read --as person
{
  "ok": true,
  "result": {
    "id": "test-2027",
    "title": "TEST 2027",
    "currency": "USD",
    "scenario": "base",
    "start": "2027-01",
    "end": "2027-12",
    "opening_cash": {
      "amount": 1000,
      "as_of": "2026-12-31",
      "source": "money/_summary"
    },
    "lines": [
      {
        "category": "software",
        "period": "2027-01",
        "kind": "spend",
        "amount": 100,
        "source": "assumption: a test figure"
      }
    ]
  },
  "source": {
    "source": "venture",
    "address": "venture://finance/budget/test-2027.json",
    "version": "856afb87b82bc6870cd7a3aac1f8ad32b6dad03f"
  },
  "pending_draft": {
    "file": "_drafts/finance__budget__test-2027.json.draft",
    "since": "2026-12-28T19:18:29.500Z",
    "accept": "mentura accept finance/budget/test-2027 --venture magnanimity"
  },
  "params": {
    "id": "test-2027"
  },
  "metadata": {
    "venture": {
      "id": "magnanimity",
      "name": "magnanimity",
      "phase": "discovery",
      "status": "active"
    },
    "record": {
      "type": "budget",
      "route": "finance/budget/test-2027",
      "schema": "packages/naive/src/records/budget.schema.json",
      "form": "json"
    },
    "derived": {
      "phase": "discovery",
      "function": "finance",
      "owner": "founder",
      "package": "finance",
      "by": "code",
      "state": "draft",
      "counts": {
        "lines": 1
      }
    },
    "id": "test-2027",
    "created": "2026-12-28T19:18:28.062Z",
    "updated": "2026-12-28T19:18:28.062Z",
    "by": {
      "kind": "person",
      "via": "cli"
    },
    "activity": "write",
    "writes": 1,
    "from": "provenance",
    "title": "TEST 2027"
  },
  "resolved_by": "loading",
  "acting": {
    "kind": "person",
    "role": null
  }
}
(exit 0)
```

## 11. I accept the change

Layers: decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts accept finance/budget/test-2027 --by founder
accepted: finance/budget/test-2027.json
(exit 0)
```

## 12. I look again: now it is changed

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/budget/test-2027 read --as person
{
  "id": "test-2027",
  "title": "TEST 2027",
  "currency": "USD",
  "scenario": "base",
  "start": "2027-01",
  "end": "2027-12",
  "opening_cash": {
    "amount": 1000,
    "as_of": "2026-12-31",
    "source": "money/_summary"
  },
  "lines": [
    {
      "category": "software",
      "period": "2027-01",
      "kind": "spend",
      "amount": 900,
      "source": "assumption: a test figure"
    }
  ]
}
(exit 0)
```
