# I see this month beside last month, and I'm told which bills could not be counted

Who: a founder who wants to see whether a number is moving. Code at `5c5a405f8d`, with changes not committed, on 2026-12-26. Every step went as it should.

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

## 2. I file November's bill

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"test-1","status":"draft","direction":"received","issue_date":"2026-11-20","due_date":"2026-12-20","currency":"USD","lines":[{"description":"TEST","line_amount":{"value":40,"currency":"USD"}}],"payable_amount":{"value":40,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-1 write --input - --as person --by Founder
{
  "written": "finance/invoices/test-1.json",
  "draft": false,
  "gate": null,
  "provenance": "2982497b764436e2405e0b9bcafe5925f908c6c37012e604e33d7d1871c34847",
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

## 3. I file December's bill, with no due date on it

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"test-2","status":"draft","direction":"received","issue_date":"2026-12-03","currency":"USD","lines":[{"description":"TEST","line_amount":{"value":25,"currency":"USD"}}],"payable_amount":{"value":25,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-2 write --input - --as person --by Founder
{
  "written": "finance/invoices/test-2.json",
  "draft": false,
  "gate": null,
  "provenance": "6e81de52a6588457e4fa95f6b05ac42ce57d00370410ca687c82350700d51100",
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

## 4. I say that the issue date counts

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"bills","name":"TEST bills","information_need":"What do our suppliers bill us each month?","kind":"base","attribute":"the amount payable on each bill","unit":"USD","frequency":"monthly","sources":["finance/invoices"],"defined_on":"2026-11-01","status":"proposed","computation":{"function":"sum","field":"payable_amount.value","dated_by":"issue_date"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts capabilities/metrics/bills write --input - --as person --by Founder
{
  "written": "capabilities/metrics/bills.json",
  "draft": false,
  "gate": null,
  "provenance": "fd1bb24cf6d9ed9fb162eeeb7a961bb0ce967b7d13cd7f5648516579587696c6",
  "note": "written",
  "changed": {
    "record": {
      "type": "metric",
      "from": null,
      "to": null,
      "package": "capabilities"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "metric",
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

## 5. I ask for this month

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills
TEST bills: 25 USD for 2026-12-01 to 2026-12-16, from 1 record
kept as capabilities/metric-readings/bills-2026-12-16-244b35315fca
(exit 0)
```

## 6. I ask for last month

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills --on 2026-11-30
TEST bills: 40 USD for 2026-11-01 to 2026-11-30, from 1 record
kept as capabilities/metric-readings/bills-2026-11-30-244b35315fca
(exit 0)
```

## 7. I ask for a month from before I defined the number

Layers: harness, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills --on 2026-10-15
bills has no figure: the month from 2026-10-01 was over before its definition took force on 2026-11-01
(exit 1)
```

## 8. I name a second number, by the day a bill is due

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"bills-due","name":"TEST bills due","information_need":"What do our suppliers bill us each month?","kind":"base","attribute":"the amount payable on each bill","unit":"USD","frequency":"monthly","sources":["finance/invoices"],"defined_on":"2026-11-01","status":"proposed","computation":{"function":"sum","field":"payable_amount.value","dated_by":"due_date"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts capabilities/metrics/bills-due write --input - --as person --by Founder
{
  "written": "capabilities/metrics/bills-due.json",
  "draft": false,
  "gate": null,
  "provenance": "45d4239110e3e142c4706486ba195046b6b9c0d74a52a78ad364ea983262b78c",
  "note": "written",
  "changed": {
    "record": {
      "type": "metric",
      "from": null,
      "to": null,
      "package": "capabilities"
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

## 9. I ask for it, and Naive says one bill has no due date

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills-due
TEST bills due: 40 USD for 2026-12-01 to 2026-12-16, from 1 record
left out: 1 with no due_date
kept as capabilities/metric-readings/bills-due-2026-12-16-244b35315fca
(exit 0)
```
