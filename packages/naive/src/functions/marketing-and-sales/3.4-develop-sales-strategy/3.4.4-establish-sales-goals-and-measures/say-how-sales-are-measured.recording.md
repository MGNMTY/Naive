# A founder is asked how sales are to be measured

Who: a test founder on the first day, with nothing on record. Code at `39067c8199`, on 2026-12-27. 1 of 5 steps did not go as they should.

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

## 2. I ask for sales goals and measures, and Naive says it has no AI model to write with

Layers: harness, work-catalogue, outside-tools. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 3.4.4
Question epmg3. Establish sales goals and measures (3.4.4). Asked on 1 June 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Ask Strategy for the sales goal; Ask how sales are to be measured.

  naive process yes epmg3 --by <you>
  naive process no epmg3 --by <you>   to leave it for later
(exit 5)
```

## 3. I let it go on, with saved words in place of a model, and it finishes

Layers: harness, runtime, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes epmg3 --by Founder --fixtures ../answers.json
Your yes is recorded, Founder.
Done: Establish sales goals and measures (3.4.4).
  It wrote:
  - request wants-goal-sales-2026 (operations/requests/wants-goal-sales-2026)
  - decision record "Which measures show how sales are doing, and at what reading does the business act?" (decisions/sales-measures)
(exit 0)
```

## 4. I look at what is kept: a request for a sales goal, and an open choice between two ways to measure

Layers: records, state. As it should be.

```
$ psql <database> -c 'select type, id, via as written_by, person as for_whom, value->>'\''status'\'' as status, json_array_length(value->'\''candidates'\'') as choices from version where via = '\''marketing-and-sales-agent'\'' order by type'
type,id,written_by,for_whom,status,choices
decision-record,sales-measures,marketing-and-sales-agent,Founder,open,2
request,wants-goal-sales-2026,marketing-and-sales-agent,Founder,requested,
(exit 0)
```

## 5. I look at the decisions that wait on me, and the choice is there

Layers: harness, decisions. Missing: the words "sales-measures".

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
