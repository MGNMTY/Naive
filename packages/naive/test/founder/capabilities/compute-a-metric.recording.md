# I pick how the number is worked out, and Naive does the arithmetic from my records

Who: a founder who wants one number they can trust. Code at `843d825974`, with changes not committed, on 2026-12-26. Every step went as it should.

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
  "provenance": "0d931f35a741c6302e9531554a4164000a939b3cf4103abef55fadbeccbdf224",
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
  "provenance": "f0b19af893b69a9b6c35c396cfe7a22401a3a02c3834e552f7e5f8165b68b5b7",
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
  "provenance": "0887b72afe566681ee19eed8d29347f4e507ed4108a97d2e83bb67c66d8ebed1",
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
  "provenance": "d8b3e08cf93ad902f001fd27dd0135a9d8dcc7e99d234cac3d539ba0ab78ea9d",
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
TEST bills received: 0.3 USD on 2026-12-26, from 2 records
kept as capabilities/metric-readings/bills-received-2026-12-26-e03bb5adaddb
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
  "provenance": "649d1a8df68976f6e055000ae1bf51ac6cdba670d24721edca9039cd2a0cb431",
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
