# A founder says what a place must do, and Naive works out what to ask next

Who: a founder who needs a place for the business. Code at `fd3e7ca8e3`, with changes not committed, on 2026-12-29. Every step went as it should.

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

## 2. I start the property strategy, and Naive asks for the goal and the requirement it lacks

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 10.1.1
Question n3rnc. Develop property strategy and long term vision (10.1.1). Asked on 29 December 2026.

  The goal is not written down yet, and only a person can give the first one. The work that waits goes on once a goal is active. Its status has to be active.

  Waiting for it: Confirm alignment of property requirements with business strategy.

  What it needs:
    statement (needed): The goal in one sentence
    kind (needed): venture: the end the venture exists for. owner: what the owners intend once it is reached (hold, sell, list, wind down). scale: how far through the phases the venture means to go. product, function: a goal of one product or function. learning: what the venture must find out
    status (the waiting work checks it): Where the goal stands (EE-210). A record with no status is proposed, so goals written before the ledger stay valid. Only a person moves a goal on (naive goals status <id> <status> --by <person>); an agent proposes one, and its write of a lifecycle field is held as a draft whatever the gate says, as a write that settles a decision is (EE-058). The transitions, in packages/naive/src/engine/goals.ts LIFECYCLE: proposed to active, dropped or superseded; active to met, missed, dropped or superseded; a settled goal reopens only to active. A goal nobody adopted is never met or missed.

  naive process yes n3rnc --by <you> --set statement="..." --set kind="..." --set status="..."
  naive process no n3rnc --by <you>   if you do not have it yet

Question p23ka. Develop property strategy and long term vision (10.1.1). Asked on 29 December 2026.

  The requirement is not written down yet, and only a person can give the first one. The work that waits goes on once a requirement that binds the assets function is on record.

  Waiting for it: Appraise the external environment.

  What it needs:
    statement (needed)
    derives_from (needed): Goal ids or measure ids (goal/measure or a bare measure id)
    constrains (the waiting work checks it): Function ids from venture.json functions

  naive process yes p23ka --by <you> --set statement="..." --set derives_from="..." --set constrains="..."
  naive process no p23ka --by <you>   if you do not have it yet
(exit 5)
```

## 3. I say what the business is after, and that the goal is in force

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes n3rnc --by Founder --set 'statement=TEST goal: open a test room for ten people' --set kind=product --set status=active
Your yes is recorded, Founder.

Question f7pzu. Develop property strategy and long term vision (10.1.1). Asked on 29 December 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Confirm alignment of property requirements with business strategy.

  naive process yes f7pzu --by <you>
  naive process no f7pzu --by <you>   to leave it for later

1 question you have seen still waits: p23ka. naive process shows it.
(exit 5)
```

## 4. I look at what is still asked

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process
2 questions wait on you.

Question p23ka. Develop property strategy and long term vision (10.1.1). Asked on 29 December 2026.

  The requirement is not written down yet, and only a person can give the first one. The work that waits goes on once a requirement that binds the assets function is on record.

  Waiting for it: Appraise the external environment.

  What it needs:
    statement (needed)
    derives_from (needed): Goal ids or measure ids (goal/measure or a bare measure id)
    constrains (the waiting work checks it): Function ids from venture.json functions

  naive process yes p23ka --by <you> --set statement="..." --set derives_from="..." --set constrains="..."
  naive process no p23ka --by <you>   if you do not have it yet

Question f7pzu. Develop property strategy and long term vision (10.1.1). Asked on 29 December 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Confirm alignment of property requirements with business strategy.

  naive process yes f7pzu --by <you>
  naive process no f7pzu --by <you>   to leave it for later
(exit 0)
```

## 5. I say what the place must do

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes p23ka --by Founder --set 'statement=TEST requirement: a test room that seats ten test people' --set derives_from=goal-1 --set constrains=assets
Your yes is recorded, Founder.

1 question you have seen still waits: f7pzu. naive process shows it.
(exit 5)
```

## 6. Naive goes on with the goal, and says it needs a model to word the question

Layers: harness, models. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 10.1.1
Question f7pzu. Develop property strategy and long term vision (10.1.1). Asked on 29 December 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Confirm alignment of property requirements with business strategy; Appraise the external environment.

  naive process yes f7pzu --by <you>
  naive process no f7pzu --by <you>   to leave it for later
(exit 5)
```
