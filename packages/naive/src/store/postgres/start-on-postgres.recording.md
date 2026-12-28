# On Postgres too, any process starts as soon as its own records are there, and a strategy document goes live only once there is a test plan

Who: a test founder whose business is kept on Postgres. Code at `8228806ce6`, with changes not committed, on 2026-12-28. Every step went as it should.

## 1. I start with a customer's problem, and it asks me about it

Layers: harness, work-catalogue, order. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process 6.2.2
Question 9v4ph. Manage customer service problems, requests, and inquiries (6.2.2). Asked on 28 December 2026.

  The support case is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze problems, requests, and inquiries.

  What it needs:
    opened (needed): When the customer made contact
    channel (needed)
    kind (needed): complaint: an expression of dissatisfaction that needs a response (ISO 10002); a person closes it
    summary (needed): What the customer needs, in a sentence, with no personal details
    status (needed)

  naive process yes 9v4ph --by <you> --set opened="..." --set channel="..." --set kind="..." --set summary="..." --set status="..."
  naive process no 9v4ph --by <you>   if you do not have it yet
(exit 5)
```

## 2. I start on demand for my product, and no other process stands before it

Layers: harness, work-catalogue, order. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process 4.1.2
Stopped: Manage demand for products (4.1.2) cannot go further yet.
  7 later parts of this process are not in Naive yet, so nothing is asked of you there.
(exit 1)
```

## 3. I start on my vision before I have a test plan, and it begins

Layers: harness, work-catalogue, order. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process 1.1.4
Question mksdz. Establish strategic vision (1.1.4). Asked on 28 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Define the strategic vision.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes mksdz --by <you> --set statement="..." --set segment="..."
  naive process no mksdz --by <you>   if you do not have it yet

Question wxj3e. Establish strategic vision (1.1.4). Asked on 28 December 2026.

  The constraints is not written down yet, and only a person can give the first one.

  Waiting for it: Define the strategic vision.

  naive process yes wxj3e --by <you>
  naive process no wxj3e --by <you>   if you do not have it yet

Question nbhhv. Establish strategic vision (1.1.4). Asked on 28 December 2026.

  The vision is not written down yet, and only a person can give the first one.

  Waiting for it: Communicate strategic vision to stakeholders.

  What it needs:
    statement (needed): The vision in one sentence, as it is printed

  naive process yes nbhhv --by <you> --set statement="..."
  naive process no nbhhv --by <you>   if you do not have it yet
(exit 5)
```

## 4. I write the vision straight into the database, and it says that my test plan is missing

Layers: records, rules. As it should be.

```
$ sh -c 'psql "$NAIVE_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -c "$1" -c "$2"' sh 'select person from sign_in('\''test-key-founder'\'', null)' 'select change('\''vision'\'', '\''test-vision'\'', 0, '\''{"id":"test-vision","statement":"TEST vision: every test team keeps one clear plan"}'\'', null, null, null, null) ->> '\''saved'\'' as saved'
person    
--------------
 test-founder
(1 row)

ERROR:  vision may be drafted at any time, but it goes live only once there is a test plan, and the test plan is missing: no record is live at strategy/pre-registration: write it, and a person accepts it if it has to be approved (EE-700). Say why to make it live anyway: the reason is kept with it.
DETAIL:  live-after
CONTEXT:  PL/pgSQL function refuse(text,text) line 1 at RAISE
SQL statement "SELECT refuse('live-after', format('%s. Say why to make it live anyway: the reason is kept with it.', held ->> 'why'))"
PL/pgSQL function live_despite(text,jsonb,text) line 5 at PERFORM
PL/pgSQL function change(text,text,integer,json,jsonb,text,jsonb,text) line 21 at RETURN
(exit 1)
```

## 5. My AI writes one and gives a reason, and it waits for me

Layers: identity, rules. As it should be.

```
$ sh -c 'psql "$NAIVE_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -c "$1" -c "$2"' sh 'select person from sign_in('\''test-key-founders-ai'\'', null)' 'select change('\''vision'\'', '\''test-vision'\'', 0, '\''{"id":"test-vision","statement":"TEST vision: every test team keeps one clear plan"}'\'', null, null, null, '\''TEST reason of an AI'\'') ->> '\''saved'\'' as saved'
person    
--------------
 test-founder
(1 row)

 saved 
-------
 
(1 row)
(exit 0)
```

## 6. Its vision is a draft, and none is live

Layers: records. As it should be.

```
$ psql <database> -c 'select concat_ws('\'' and '\'', (select count(*) from version where type = '\''vision'\'') || '\'' live'\'', (select count(*) from draft where type = '\''vision'\'' and verdict is null) || '\'' waiting'\'') as visions'
visions
0 live and 1 waiting
(exit 0)
```

## 7. I say yes to it, and the yes is refused until there is a test plan

Layers: records, rules. As it should be.

```
$ sh -c 'psql "$NAIVE_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -c "$1" -c "$2"' sh 'select person from sign_in('\''test-key-founder'\'', null)' 'select decide((select draft from draft where type = '\''vision'\'' and verdict is null), true, null) ->> '\''saved'\'' as saved'
person    
--------------
 test-founder
(1 row)

ERROR:  vision may be drafted at any time, but it goes live only once there is a test plan, and the test plan is missing: no record is live at strategy/pre-registration: write it, and a person accepts it if it has to be approved (EE-700). Say why to make it live anyway: the reason is kept with it.
DETAIL:  live-after
CONTEXT:  PL/pgSQL function refuse(text,text) line 1 at RAISE
SQL statement "SELECT refuse('live-after', format('%s. Say why to make it live anyway: the reason is kept with it.', held ->> 'why'))"
PL/pgSQL function live_despite(text,jsonb,text) line 5 at PERFORM
PL/pgSQL function decide(uuid,boolean,text,json,integer,text,text) line 29 at RETURN
(exit 1)
```

## 8. I write down what would change my mind

Layers: records, rules. As it should be.

```
$ sh -c 'psql "$NAIVE_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -c "$1" -c "$2"' sh 'select person from sign_in('\''test-key-founder'\'', null)' 'select change('\''pre-registration'\'', '\''test-plan'\'', 0, '\''{"id":"test-plan","status":"draft","thesis":{"statement":"TEST thesis: test teams pay for one clear plan"}}'\'', null, null, null, null) ->> '\''saved'\'' as saved'
person    
--------------
 test-founder
(1 row)

                          saved                          
---------------------------------------------------------
 {"n": 1, "id": "test-plan", "type": "pre-registration"}
(1 row)
(exit 0)
```

## 9. I say yes again, and it is live

Layers: records, rules. As it should be.

```
$ sh -c 'psql "$NAIVE_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -c "$1" -c "$2"' sh 'select person from sign_in('\''test-key-founder'\'', null)' 'select decide((select draft from draft where type = '\''vision'\'' and verdict is null), true, null) ->> '\''saved'\'' as saved'
person    
--------------
 test-founder
(1 row)

                      saved                      
-------------------------------------------------
 {"n": 1, "id": "test-vision", "type": "vision"}
(1 row)
(exit 0)
```

## 10. Postgres holds it once, on my yes, with nothing passed

Layers: records. As it should be.

```
$ psql <database> -c 'select id, person, approved, despite is null as nothing_passed, value->>'\''statement'\'' as statement from version where type = '\''vision'\'''
id,person,approved,nothing_passed,statement
test-vision,test-founder,t,t,TEST vision: every test team keeps one clear plan
(exit 0)
```
