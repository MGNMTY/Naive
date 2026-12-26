# A founder puts a service live, runs it for a customer and hears of a promise that was broken

Who: a founder with one service to sell. Code at `96cd6a871e`, with changes not committed, on 2026-12-26. 7 of 18 steps did not go as they should.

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

## 2. I write down what I sell

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/offers/test-sessions '{"id":"test-sessions","name":"TEST sessions","outcome":"TEST the customer has had a session","includes":["TEST one session"],"price_model":"fixed","product":"test-session","runbook":"TEST steps on one page","status":"offered"}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/offers/test-sessions.json",
  "draft": false,
  "gate": null,
  "provenance": "759870339922095a744561a3a9da6a8946f830526d3106a91609a5234851c5da",
  "note": "written",
  "changed": {
    "record": {
      "type": "service-offer",
      "from": null,
      "to": null,
      "package": "service-delivery"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "service-offer",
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

## 3. I write down what I deliver it on

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/service-systems/test-system '{"id":"test-system","name":"TEST system","offer":"test-sessions","status":"planned","owner":"Founder","capacity":{"amount":2,"unit":"sessions","per":"week"},"parts":[{"id":"guide","kind":"role","role":"TEST guide","needed_for":["TEST one session"]}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/service-systems/test-system.json",
  "draft": false,
  "gate": null,
  "provenance": "2cc415e1af7bdc57461faa8c71c53e1d79e4af0740aa909abfcff87be93429f2",
  "note": "written",
  "changed": {
    "record": {
      "type": "service-system",
      "from": null,
      "to": null,
      "package": "service-delivery"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "service-system",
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

## 4. I start it up, and Naive asks me to try it before a customer meets it

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.2
Question 8r55w. Perform service delivery system startup (5.3.2), for service system "TEST system". Asked on 26 December 2026.

  Run the offer's own procedure once on a test case. Yes takes what you put in trial: the day (on), the test case and what should come out (tried), whether it did (passed), what was seen (evidence), and the part that failed, if one did (failed_part). No leaves it for later.

  Service system "TEST system"
    TEST system, for TEST sessions. its procedure is TEST steps on one page. no record shows these, so see that they are there: TEST guide

  With a yes you may fill in:
    trial (needed)

  naive process yes 8r55w --by <you> --set trial="..."
  naive process no 8r55w --by <you>
(exit 5)
```

## 5. I tried it and say it passed, with nothing to show for it, and that is not enough

Layers: rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes 8r55w --by Founder --set 'trial={"on":"2026-12-26","tried":"TEST one practice session","passed":true}'
Your yes was not taken: the trial has no evidence, so say what was seen. What you gave for trial is kept. You are asked again.

Question bf3ck. Perform service delivery system startup (5.3.2), for service system "TEST system". Asked on 26 December 2026.

  Run the offer's own procedure once on a test case. Yes takes what you put in trial: the day (on), the test case and what should come out (tried), whether it did (passed), what was seen (evidence), and the part that failed, if one did (failed_part). No leaves it for later.

  Service system "TEST system"
    TEST system, for TEST sessions. its procedure is TEST steps on one page. no record shows these, so see that they are there: TEST guide

  The last answer was not taken: the trial has no evidence, so say what was seen

  Founder gave trial, and a yes takes that too. To take it back, answer with --set trial= and nothing after the =.

  With a yes you may fill in:
    trial: change a part with trial.<part>=<value>, where the parts are on, tried, passed

  naive process yes bf3ck --by <you> --set trial="..."
  naive process no bf3ck --by <you>
(exit 5)
```

## 6. I say what was seen, and Naive asks whether to put it live

Layers: harness, decisions. Missing: exit 5, and it was 2; the words "Put this system live?"; the words "It passed"; live, which a later step needs.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes 8r55w --by Founder --set 'trial={"on":"2026-12-26","tried":"TEST one practice session","passed":true,"evidence":"TEST it was held"}'
No question 8r55w waits for an answer. It was answered already, or what it asks about has changed. naive process lists what is asked now.
(exit 2)
```

## 7. I put it live, and my decision is kept as a record of its own

Layers: harness, decisions. Missing: exit 0, and it was 2; the words "Should TEST system go live?".

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes '{live}' --by Founder
No question {live} waits for an answer. It was answered already, or what it asks about has changed. naive process lists what is asked now.
(exit 2)
```

## 8. I look at the system, and it is live since today

Layers: records, state. Missing: the words ""status": "live""; the words ""live_since": "2026-12-26"".

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts service-delivery/service-systems/test-system read
{
  "id": "test-system",
  "name": "TEST system",
  "offer": "test-sessions",
  "status": "starting",
  "owner": "Founder",
  "capacity": {
    "amount": 2,
    "unit": "sessions",
    "per": "week"
  },
  "parts": [
    {
      "id": "guide",
      "kind": "role",
      "role": "TEST guide",
      "needed_for": [
        "TEST one session"
      ]
    }
  ],
  "updated": "2026-12-26"
}
(exit 0)
```

## 9. A customer buys one session

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh sales/orders/test-order '{"id":"test-order","customer":"test-customer","status":"issued","issue_date":"2026-12-21","lines":[{"id":"one","product":"test-session","description":"TEST session","quantity":1}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "sales/orders/test-order.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "c670e2b1b88b046f5a10d8ed74ad251a1416f929ff09bd8695109d3319a45109",
  "note": "written",
  "changed": {
    "record": {
      "type": "sales-order",
      "from": null,
      "to": null,
      "package": "sales"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "sales-order",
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

## 10. I run the service, which puts a question to me: the order does not say when

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.3
Nothing to do now: 5.3.3 runs once for each service run, and there is none yet.
(exit 0)
```

## 11. I say when it starts

Layers: decisions. Missing: exit 0, and it was 1; the words ""status": "decided"".

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decide service-runs-test-order--one--1 --by Founder --answer 2026-12-24T09:00:00Z --confirm service-runs-test-order--one--1
no decision record service-runs-test-order--one--1 in magnanimity
(exit 1)
```

## 12. The session is planned, its day is over, and Naive asks me whether it was held

Layers: harness, work-catalogue. Missing: exit 5, and it was 0; the words "The day of this run is over. Was it delivered?"; the words "test-order"; held, which a later step needs.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.3
Nothing to do now: 5.3.3 runs once for each service run, and there is none yet.
(exit 0)
```

## 13. I say it was, by whom and from when to when

Layers: decisions. Missing: the words "Your yes is recorded, Founder.".

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes '{held}' --by Founder --set started_at=2026-12-24T09:00:00Z --set ended_at=2026-12-24T10:00:00Z --set 'performers=["founder"]'
No question {held} waits for an answer. It was answered already, or what it asks about has changed. naive process lists what is asked now.
(exit 2)
```

## 14. I look at the session, and it is done

Layers: records, state. Missing: the words ""status": "done""; the words ""started_at": "2026-12-24T09:00:00Z"".

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts service-delivery/service-runs/test-order--one--1 read
{
  "ok": true,
  "result": null,
  "not_found": {
    "note": "no service-run record yet",
    "template": null,
    "schema": "packages/naive/src/records/service-run.schema.json",
    "need_now": {
      "phase": "discovery",
      "status": "layer off",
      "now": 0,
      "next": 0.1,
      "why": "Without a record of each visit or session, a missed one is only known when the customer complains, and no service level can be worked out"
    },
    "skills": []
  },
  "params": {
    "id": "test-order--one--1"
  },
  "metadata": {
    "venture": {
      "id": "magnanimity",
      "name": "magnanimity",
      "phase": "discovery",
      "status": "active"
    },
    "record": {
      "type": "service-run",
      "route": "service-delivery/service-runs/test-order--one--1",
      "schema": "packages/naive/src/records/service-run.schema.json",
      "form": "json"
    },
    "derived": {
      "phase": "discovery",
      "function": "service-delivery",
      "owner": "the founder",
      "package": "service-delivery",
      "by": "code"
    }
  },
  "resolved_by": "not-found",
  "acting": {
    "kind": "agent",
    "role": null
  }
}
(exit 0)
```

## 15. I write down a job whose report came two days late

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/engagements/test-job '{"id":"test-job","client":"test-customer","title":"TEST job","status":"active","deliverables":[{"id":"report","description":"TEST report","acceptance":"TEST it was read","due":"2026-12-01","status":"delivered","delivered_on":"2026-12-03"}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/engagements/test-job.json",
  "draft": false,
  "gate": null,
  "provenance": "57a8d54b87ffeb6fc6cce1e9fcf17c2d246c5fca562da0f530773b72b605857e",
  "note": "written",
  "changed": {
    "record": {
      "type": "service-engagement",
      "from": null,
      "to": null,
      "package": "service-delivery"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "service-engagement",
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

## 16. Naive holds what I delivered against what I promised, and asks for the customer to be told

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.4
Done: Assure service delivery system service (5.3.4).
  It wrote:
  - request wants-interaction-test-job-report-late (operations/requests/wants-interaction-test-job-report-late)
(exit 0)
```

## 17. I read what is asked for

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts operations/requests/wants-interaction-test-job-report-late read
{
  "id": "wants-interaction-test-job-report-late",
  "wants": "interaction",
  "about": "tell the customer of TEST job that TEST report was due on 2026-12-01 and came on 2026-12-03",
  "from": "5.3.4",
  "basis": [
    "service-engagement/test-job"
  ],
  "raised": "2026-12-26",
  "status": "requested"
}
(exit 0)
```

## 18. I run it again, and the customer is not asked for twice

Layers: rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.4
Done: Assure service delivery system service (5.3.4).
(exit 0)
```
