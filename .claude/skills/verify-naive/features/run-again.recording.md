# A founder runs a finished process again from one of its steps

Who: a founder on the first day. Code at `136a98512c`, with changes not committed, on 2026-12-26. Every step went as it should.

## 1. I start the first process, and it asks me something

Layers: harness, work-catalogue, order. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . 1.1.1
Question ge62e. Assess the external environment (1.1.1). Asked on 26 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes ge62e --by <you> --set statement="..." --set segment="..."
  naive process no ge62e --by <you>   if you do not have it yet

Question a74qq. Assess the external environment (1.1.1). Asked on 26 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes a74qq --by <you> --set who="..."
  naive process no a74qq --by <you>   if you do not have it yet

Question 6drta. Assess the external environment (1.1.1). Asked on 26 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes 6drta --by <you> --set name="..."
  naive process no 6drta --by <you>   if you do not have it yet

Question 5a4hw. Assess the external environment (1.1.1). Asked on 26 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes 5a4hw --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no 5a4hw --by <you>   if you do not have it yet
(exit 5)
```

## 2. I end it there, and it says how to run it again

Layers: harness, runtime, decisions. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . end ge62e --by test-founder
Ended: Assess the external environment (1.1.1). Start it again with naive process 1.1.1, or from one of its steps with naive process rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e.
(exit 1)
```

## 3. I ask which steps it has

Layers: harness, work-catalogue. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e
Assess the external environment (1.1.1). Name the step to run it again from:
  1.1.1.1  Identify competitors, which that run did not finish
  1.1.1.2  Analyze and evaluate competition, which that run did not finish
  1.1.1.3  Identify potential product or service alternatives, which that run did not finish
  1.1.1.4  Identify economic trends, which that run did not finish
  1.1.1.5  Identify political and regulatory factors, which that run did not finish
  1.1.1.6  Identify environmental factors, which that run did not finish
  1.1.1.7  Identify social and cultural changes, which that run did not finish
  1.1.1.8  Assess new technologies, which that run did not finish
  1.1.1.9  Analyze demographics, which that run did not finish
  1.1.1.10  Evaluate intellectual property, which that run did not finish

  naive process rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e --from <step> --by <you>
(exit 0)
```

## 4. My assistant tries to run it again in my name

Layers: identity. As it should be.

```
$ env NAIVE_KEY=test-key-founders-ai node packages/naive/src/interfaces/cli/process.ts . rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e --from 1.1.1.2 --by test-founder
Not run again: only a person runs one again: an assistant is signed in here for test-founder.
(exit 2)
```

## 5. I name a step it has not

Layers: harness. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e --from 1.1.1.99 --by test-founder
1.1.1 has no step 1.1.1.99. Its steps are 1.1.1.1 (Identify competitors), 1.1.1.2 (Analyze and evaluate competition), 1.1.1.3 (Identify potential product or service alternatives), 1.1.1.4 (Identify economic trends), 1.1.1.5 (Identify political and regulatory factors), 1.1.1.6 (Identify environmental factors), 1.1.1.7 (Identify social and cultural changes), 1.1.1.8 (Assess new technologies), 1.1.1.9 (Analyze demographics), 1.1.1.10 (Evaluate intellectual property).
(exit 2)
```

## 6. I run it again from one of its steps, and my computer dies on the way

Layers: runtime, records. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e --from 1.1.1.2 --by test-founder   # killed once a row was there for: select 1 from run where rerun is not null

```

## 7. What is left is an open run that says it is a rerun

Layers: records, state. As it should be.

```
$ psql <database> -c 'select name, rerun ->> '\''step'\'' as step, rerun ->> '\''by'\'' as by, closed is null as open from run where rerun is not null'
name,step,by,open
1.1.1#,1.1.1.2,test-founder,t
(exit 0)
```

## 8. I start the process as I always do, and it goes on and asks me again

Layers: harness, runtime. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . 1.1.1
Question ncd3d. Assess the external environment (1.1.1). Asked on 26 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes ncd3d --by <you> --set statement="..." --set segment="..."
  naive process no ncd3d --by <you>   if you do not have it yet

Question t7ebw. Assess the external environment (1.1.1). Asked on 26 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes t7ebw --by <you> --set who="..."
  naive process no t7ebw --by <you>   if you do not have it yet

Question hh9ay. Assess the external environment (1.1.1). Asked on 26 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes hh9ay --by <you> --set name="..."
  naive process no hh9ay --by <you>   if you do not have it yet

Question fxncu. Assess the external environment (1.1.1). Asked on 26 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes fxncu --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no fxncu --by <you>   if you do not have it yet
(exit 5)
```

## 9. I ask for the same once more while that one is open

Layers: runtime. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun 6f707f83-c855-4b18-9a30-005a44f2dc3e --from 1.1.1.2 --by test-founder
1.1.1 is under way already, so nothing was run again. Answer or end what it asks first.
(exit 2)
```

## 10. There are two runs: the first is over as it was, and the second is the rerun

Layers: records. As it should be.

```
$ psql <database> -c 'select closed is null as open, ended ->> '\''outcome'\'' as ended, rerun ->> '\''from'\'' = '\''6f707f83-c855-4b18-9a30-005a44f2dc3e'\'' as runs_the_first_again from run order by opened'
open,ended,runs_the_first_again
f,failed,
t,,t
(exit 0)
```
