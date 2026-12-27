# A founder gets the choice of a pricing strategy put before them

Who: a test founder who sells one test loaf and has no price for it. Code at `39067c8199`, on 2026-12-27. 5 of 14 steps did not go as they should.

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

## 2. I ask for a pricing strategy, and Naive asks what I sell and says it has no AI model to write with

Layers: harness, work-catalogue, outside-tools. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 3.2.3
Question u3dha. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  The product is not written down yet, and only a person can give the first one.

  Waiting for it: Establish pricing targets.

  What it needs:
    name (needed)
    description (needed)

  naive process yes u3dha --by <you> --set name="..." --set description="..."
  naive process no u3dha --by <you>   if you do not have it yet

Question ft3e2. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  The service offer is not written down yet, and only a person can give the first one.

  Waiting for it: Establish pricing targets.

  What it needs:
    name (needed)
    outcome (needed): What the client has at the end, in one sentence
    includes (needed): The deliverables and activities in scope
    price_model (needed): How it is priced. Time and materials only when scope cannot be defined
    status (needed): offered once a person has approved it for sale

  naive process yes ft3e2 --by <you> --set name="..." --set outcome="..." --set includes="..." --set price_model="..." --set status="..."
  naive process no ft3e2 --by <you>   if you do not have it yet

Question rsnp8. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Establish guidelines for applying pricing and discounting of products/services.

  naive process yes rsnp8 --by <you>
  naive process no rsnp8 --by <you>   to leave it for later
(exit 5)
```

## 3. I say what I sell, and that it is on sale

Layers: harness, records. Missing: the words "Your yes is recorded"; no "is not asked for here", and it was there.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes u3dha --by Founder --set 'name=Test bread' --set 'description=TEST: a loaf baked the same morning' --set status=live
Not answered: status is not asked for here. You may fill in name, description.
(exit 2)
```

## 4. I say it again, with only what may be filled in

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes u3dha --by Founder --set 'name=Test bread' --set 'description=TEST: a loaf baked the same morning'
Your yes is recorded, Founder.

2 questions you have seen still wait: ft3e2, rsnp8. naive process shows them.
(exit 5)
```

## 5. I look at what else waits on me

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process
2 questions wait on you.

Question ft3e2. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  The service offer is not written down yet, and only a person can give the first one.

  Waiting for it: Establish pricing targets.

  What it needs:
    name (needed)
    outcome (needed): What the client has at the end, in one sentence
    includes (needed): The deliverables and activities in scope
    price_model (needed): How it is priced. Time and materials only when scope cannot be defined
    status (needed): offered once a person has approved it for sale

  naive process yes ft3e2 --by <you> --set name="..." --set outcome="..." --set includes="..." --set price_model="..." --set status="..."
  naive process no ft3e2 --by <you>   if you do not have it yet

Question rsnp8. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Establish guidelines for applying pricing and discounting of products/services.

  naive process yes rsnp8 --by <you>
  naive process no rsnp8 --by <you>   to leave it for later
(exit 0)
```

## 6. I have no service to sell, so I say no to that one

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process no ft3e2 --by Founder
Your no is recorded, Founder.

Question ft3e2. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  You said not yet on 1 June 2026, so this is not put to you again. It stays open here.

  The service offer is not written down yet, and only a person can give the first one.

  Waiting for it: Establish pricing targets.

  What it needs:
    name (needed)
    outcome (needed): What the client has at the end, in one sentence
    includes (needed): The deliverables and activities in scope
    price_model (needed): How it is priced. Time and materials only when scope cannot be defined
    status (needed): offered once a person has approved it for sale

  naive process yes ft3e2 --by <you> --set name="..." --set outcome="..." --set includes="..." --set price_model="..." --set status="..."
  naive process no ft3e2 --by <you>   if you do not have it yet

1 question you have seen still waits: rsnp8. naive process shows it.
(exit 5)
```

## 7. I look for the question about the AI model

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process
2 questions wait on you.

Question ft3e2. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  You said not yet on 1 June 2026, so this is not put to you again. It stays open here.

  The service offer is not written down yet, and only a person can give the first one.

  Waiting for it: Establish pricing targets.

  What it needs:
    name (needed)
    outcome (needed): What the client has at the end, in one sentence
    includes (needed): The deliverables and activities in scope
    price_model (needed): How it is priced. Time and materials only when scope cannot be defined
    status (needed): offered once a person has approved it for sale

  naive process yes ft3e2 --by <you> --set name="..." --set outcome="..." --set includes="..." --set price_model="..." --set status="..."
  naive process no ft3e2 --by <you>   if you do not have it yet

Question rsnp8. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Establish guidelines for applying pricing and discounting of products/services.

  naive process yes rsnp8 --by <you>
  naive process no rsnp8 --by <you>   to leave it for later
(exit 0)
```

## 8. I let it go on, with saved words in place of a model

Layers: harness, runtime, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes rsnp8 --by Founder --fixtures ../answers.json
Your yes is recorded, Founder.

1 question you have seen still waits: ft3e2. naive process shows it.
(exit 5)
```

## 9. I look at what is kept: one set of rules, written for me, with nobody asked to choose yet

Layers: records, state. As it should be.

```
$ psql <database> -c 'select id, via as written_by, person as for_whom, value->>'\''status'\'' as status, value->'\''candidates'\''->0->>'\''label'\'' as rules from version where type = '\''decision-record'\'' order by n limit 1'
id,written_by,for_whom,status,rules
pricing-strategy,marketing-and-sales-agent,Founder,deferred,Every price covers its full cost and keeps a margin of at least 20 percent. No discount is given.
(exit 0)
```

## 10. I write the product as a file, with its status in it, and give it to the command that writes records

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts product/test-bread write --input ../product.json --as person --by Founder
{
  "written": "product/test-bread.json",
  "draft": false,
  "gate": null,
  "provenance": "33e3d127d6cd14db152a081e0e95fd875900699a8a577b9a968fe0e6c6177f8e",
  "note": "written",
  "changed": {
    "record": {
      "type": "product",
      "from": "missing",
      "to": "confirmed",
      "package": "product"
    },
    "packages": [
      {
        "package": "strategy",
        "title": "Strategy",
        "progress": {
          "from": 0.04,
          "to": 0.19
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "product",
        "title": "Product",
        "progress": {
          "from": 0,
          "to": 0.4
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "marketing",
        "title": "Marketing and sales",
        "progress": {
          "from": 0,
          "to": 0.17
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "finance",
        "title": "Finance",
        "progress": {
          "from": 0,
          "to": 0.33
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "engineering",
        "title": "Engineering",
        "progress": {
          "from": 0,
          "to": 0.29
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "cofounder",
        "title": "Cofounder and hire",
        "progress": {
          "from": 0.02,
          "to": 0.1
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "investor",
        "title": "Investor",
        "progress": {
          "from": 0.01,
          "to": 0.13
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "partner",
        "title": "Partner",
        "progress": {
          "from": 0.01,
          "to": 0.25
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      }
    ],
    "moves_now": [
      {
        "record": "anatomy-answers",
        "package": "product",
        "route": "product/anatomy-answers"
      },
      {
        "record": "business-models",
        "package": "finance",
        "route": null
      }
    ],
    "unlocked": [],
    "need_now": [
      {
        "record": "product",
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

## 11. I look whether my business now says the bread is on sale

Layers: records, state. Missing: the words "Test bread,live".

```
$ psql <database> -c 'select id, n, value->>'\''name'\'' as name, value->>'\''status'\'' as status from version where type = '\''product'\'' order by n'
id,n,name,status
test-bread,1,Test bread,
(exit 0)
```

## 12. I ask for the pricing strategy once more, and it finishes

Layers: harness, runtime, rules. Missing: the words "Done: "Approve pricing strategies/policies and targets"".

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 3.2.3 --fixtures ../answers.json
Question ft3e2. Define pricing strategy (3.2.3). Asked on 1 June 2026.

  You said not yet on 1 June 2026, so this is not put to you again. It stays open here.

  The service offer is not written down yet, and only a person can give the first one.

  Waiting for it: Establish pricing targets.

  What it needs:
    name (needed)
    outcome (needed): What the client has at the end, in one sentence
    includes (needed): The deliverables and activities in scope
    price_model (needed): How it is priced. Time and materials only when scope cannot be defined
    status (needed): offered once a person has approved it for sale

  naive process yes ft3e2 --by <you> --set name="..." --set outcome="..." --set includes="..." --set price_model="..." --set status="..."
  naive process no ft3e2 --by <you>   if you do not have it yet
(exit 5)
```

## 13. I look at the decisions that wait on me, and the choice is there

Layers: harness, decisions. Missing: the words "pricing-strategy".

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
  10 now      founding-team
       why: unlocks Draft the founder agreement with the founding-agreement kit
(exit 0)
```

## 14. I look at the choice as it is kept: open, with its rules, its target prices and its reasons

Layers: records, state. Missing: the words "open,1,1,2".

```
$ psql <database> -c 'select n, value->>'\''status'\'' as status, json_array_length(value->'\''candidates'\'') as rules, json_array_length(value->'\''outcomes'\'') as targets, json_array_length(value->'\''reasons'\'') as reasons from version where type = '\''decision-record'\'' order by n desc limit 1'
n,status,rules,targets,reasons
1,deferred,1,,
(exit 0)
```
