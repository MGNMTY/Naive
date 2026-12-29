# I pick how the number is worked out, and Naive does the arithmetic from my records

Who: a founder who wants one number they can trust. Code at `f0ed76c894`, on 2026-12-29. Every step went as it should.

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

## 2. I file a bill

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"test-1","status":"draft","direction":"received","issue_date":"2026-12-01","currency":"USD","lines":[{"description":"TEST","line_amount":{"value":0.1,"currency":"USD"}}],"payable_amount":{"value":0.1,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-1 write --input - --as person --by Founder
{
  "written": "finance/invoices/test-1.json",
  "draft": false,
  "gate": null,
  "provenance": "0ed651d81114183f3fde0eec560341372a6572dbd5c3047c272c89a4f49a06e3",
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

## 3. I file another

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"test-2","status":"draft","direction":"received","issue_date":"2026-12-01","currency":"USD","lines":[{"description":"TEST","line_amount":{"value":0.2,"currency":"USD"}}],"payable_amount":{"value":0.2,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-2 write --input - --as person --by Founder
{
  "written": "finance/invoices/test-2.json",
  "draft": false,
  "gate": null,
  "provenance": "30d23a15813a300a64a0ce16ce760a2a0700cf376e739645bfe0ecd36520b508",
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

## 4. I name the metric and don't say how it is worked out

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"bills-received","name":"TEST bills received","information_need":"What do our suppliers bill us?","kind":"base","attribute":"the amount payable on each bill","unit":"USD","sources":["finance/invoices"],"defined_on":"2026-12-01","status":"proposed"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts capabilities/metrics/bills-received write --input - --as person --by Founder
{
  "written": "capabilities/metrics/bills-received.json",
  "draft": false,
  "gate": null,
  "provenance": "116926c4754dac3189e37453dc76300736cee1e88193653a79f24a936c5ac6c7",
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

## 5. I ask for the number, and Naive says what is missing

Layers: harness, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills-received
bills-received has no figure: it does not say how it is worked out. Give it a computation: count, sum, average or share
(exit 1)
```

## 6. I pick a sum

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"bills-received","name":"TEST bills received","information_need":"What do our suppliers bill us?","kind":"base","attribute":"the amount payable on each bill","unit":"USD","sources":["finance/invoices"],"defined_on":"2026-12-01","status":"proposed","computation":{"function":"sum","field":"payable_amount.value"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts capabilities/metrics/bills-received write --input - --as person --by Founder
{
  "written": "capabilities/metrics/bills-received.json",
  "draft": false,
  "gate": null,
  "provenance": "6b65085355016390316de3c3d53abfbe4258ed5a00c0d2b9fdb964d08d4a068b",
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

## 7. I ask again, and get the number

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills-received
TEST bills received: 0.3 USD on 2026-12-29, from 2 records
kept as capabilities/metric-readings/bills-received-2026-12-29-e03bb5adaddb
(exit 0)
```

## 8. A bill in euros arrives

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"test-3","status":"draft","direction":"received","issue_date":"2026-12-01","currency":"EUR","lines":[{"description":"TEST","line_amount":{"value":5,"currency":"EUR"}}],"payable_amount":{"value":5,"currency":"EUR"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/invoices/test-3 write --input - --as person --by Founder
{
  "written": "finance/invoices/test-3.json",
  "draft": false,
  "gate": null,
  "provenance": "4e28a93f3862c22ea3d4fea6a4d770bbe6334b1190a1e4abd6aeb14fbb32f039",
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

## 9. Naive does not add euros to dollars

Layers: harness, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts metrics compute bills-received
bills-received has no figure: finance/invoices/test-3 is in EUR and its unit is USD, and code does not convert money
(exit 1)
```

## 10. I look, and only the one good number was kept

Layers: records. As it should be.

```
$ sh -c 'find magnanimity -path '\''*metric-readings/*.json'\'' | wc -l'
1
(exit 0)
```
