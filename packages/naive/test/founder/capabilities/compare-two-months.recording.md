# I see this month beside last month, and I'm told which bills could not be counted

Who: a founder who wants to see whether a number is moving. Code at `f4eac04962`, on 2026-12-29. Every step went as it should.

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
  "provenance": "0676d6e4df8c3fa6fc7c200ac777c5f1316c1591e0db7724d965ec080ea3378d",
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
  "provenance": "4799b1141579aff1dfb78b32ef709e92ab69ebbfde476797ac67d42ea72490e9",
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
  "provenance": "b716e915d36063deb6741b692d6539a686788b051bc7e3a038cbbd8106e06c10",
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
  "provenance": "6a957c7561a50af6d43bfde599c9e362f6140f5d7f241e268967e8f89b02c1bc",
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
