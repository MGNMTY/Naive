---- MODULE RuleLife ----
\* The rule registry's lifecycle: one id per rule, and the gates between a rule being written and a rule
\* being allowed to refuse a pull request.
\*
\* A rule is written in a branch, claims an id, merges into the registry as advisory or as required, may be
\* promoted by a person, and may be retired. Its state is derived on every read from the registry, the
\* required checks and the corpus, never stored: the same shape as the four kinds in
\* packages/daedalus/src/kinds.ts, whose checkState this extends with advisory and retired.
\*
\* Four constants switch one design rule off each, one per bug config:
\*   SeeOpenPRs      an id claim avoids the ids in force on main and the ids every other open pull request
\*                   claims. FALSE is today's behaviour: scripts/decisions.ts --check sees one tree, which
\*                   is Daedalus's "Found on main" item 8.
\*   RequireCanary   a rule becomes required only once the corpus holds a known-good and a known-bad case
\*                   for it (EE-359).
\*   AdvisoryBlocks  an advisory rule may refuse a pull request. FALSE is the design: advisory means it
\*                   reports and never fails, as the candidate checks require.
\*   RequireWired    a registry entry lands only together with the suite step that runs it, which is what
\*                   scripts/check-registries.ts already enforces for every other registry. FALSE is the
\*                   enforcer-unrun finding of check-decisions.ts: a rule is named and nothing runs it.
\*   ReuseRetiredId  a retired rule's id may be handed to another rule. FALSE is the design: an id is
\*                   permanent, so a decision's enforcer pin never comes to point at another rule.
EXTENDS Naturals, FiniteSets
CONSTANTS MaxR, SeeOpenPRs, RequireCanary, AdvisoryBlocks, ReuseRetiredId, RequireWired

Rules == 1..MaxR
Ids == 1..MaxR

VARIABLES
  idOf,        \* [Rules -> 0..MaxR]: the id the registry records for a rule, 0 before it lands. Permanent.
  claimed,     \* [Rules -> 0..MaxR]: the id a rule's open pull request claims, 0 when it has none
  reg,         \* the rules the registry holds live on main
  wired,       \* the rules a step of the suite actually runs
  adv,         \* the live entries marked advisory
  req,         \* the rules a required status check runs
  good,        \* the rules the corpus covers with a known-good case
  bad,         \* the rules the corpus covers with a known-bad case
  ret,         \* the retired rules; their ids stay spent
  advRefused,  \* TRUE once an advisory rule has refused a pull request
  last         \* the last action, for the chart

vars == <<idOf, claimed, reg, wired, adv, req, good, bad, ret, advRefused, last>>

\* The ids live on main, the ids retirement has spent, and the ids open pull requests claim.
UsedOnMain == {idOf[r] : r \in reg} \ {0}
Spent == {idOf[r] : r \in ret} \ {0}
ClaimedOpen == {claimed[r] : r \in Rules} \ {0}
\* What a new claim must avoid.
Taken ==
  (IF ReuseRetiredId THEN UsedOnMain ELSE UsedOnMain \cup Spent)
    \cup (IF SeeOpenPRs THEN ClaimedOpen ELSE {})

Init ==
  /\ idOf = [r \in Rules |-> 0]
  /\ claimed = [r \in Rules |-> 0]
  /\ reg = {} /\ wired = {} /\ adv = {} /\ req = {} /\ good = {} /\ bad = {} /\ ret = {}
  /\ advRefused = FALSE
  /\ last = "start"

\* An agent writes a rule in a branch and claims an id for it.
Claim(r, i) ==
  /\ r \notin reg /\ r \notin ret
  /\ claimed[r] = 0
  /\ i \notin Taken
  /\ claimed' = [claimed EXCEPT ![r] = i]
  /\ last' = "an agent claims an id for a new rule"
  /\ UNCHANGED <<idOf, reg, wired, adv, req, good, bad, ret, advRefused>>

\* The pull request merges. The entry lands advisory, or required at once when its author asks for that.
\* RequireCanary is the gate: nothing becomes required before the corpus can show it still fires.
Merge(r) ==
  /\ claimed[r] # 0
  /\ \E lands \in {"advisory", "registered", "required"} :
       /\ (lands = "required" /\ RequireCanary) => (r \in good /\ r \in bad)
       /\ adv' = IF lands = "advisory" THEN adv \cup {r} ELSE adv
       /\ req' = IF lands = "required" THEN req \cup {r} ELSE req
  /\ idOf' = [idOf EXCEPT ![r] = claimed[r]]
  /\ claimed' = [claimed EXCEPT ![r] = 0]
  /\ reg' = reg \cup {r}
  /\ wired' = IF RequireWired THEN wired \cup {r} ELSE wired
  /\ last' = "the rule's pull request merges"
  /\ UNCHANGED <<good, bad, ret, advRefused>>

\* A later pull request adds the suite step that runs a registry entry.
Wire(r) ==
  /\ r \in reg /\ r \notin wired
  /\ wired' = wired \cup {r}
  /\ last' = "the suite gains the step that runs the rule"
  /\ UNCHANGED <<idOf, claimed, reg, adv, req, good, bad, ret, advRefused>>

\* The corpus gains a known-good or a known-bad case for a rule.
AddGood(r) == /\ r \notin good /\ good' = good \cup {r}
              /\ last' = "a known-good case is added"
              /\ UNCHANGED <<idOf, claimed, reg, wired, adv, req, bad, ret, advRefused>>
AddBad(r) == /\ r \notin bad /\ bad' = bad \cup {r}
             /\ last' = "a known-bad case is added"
             /\ UNCHANGED <<idOf, claimed, reg, wired, adv, req, good, ret, advRefused>>

\* A person promotes an advisory rule once its thresholds are set.
Promote(r) ==
  /\ r \in adv
  /\ RequireCanary => (r \in good /\ r \in bad)
  /\ adv' = adv \ {r}
  /\ req' = req \cup {r}
  /\ last' = "a person promotes the rule to required"
  /\ UNCHANGED <<idOf, claimed, reg, wired, good, bad, ret, advRefused>>

\* A person decides a registered rule should only report, so it stops refusing anything.
MarkAdvisory(r) ==
  /\ r \in reg /\ r \notin adv
  /\ adv' = adv \cup {r}
  /\ req' = req \ {r}
  /\ last' = "a person marks the rule advisory"
  /\ UNCHANGED <<idOf, claimed, reg, wired, good, bad, ret, advRefused>>

\* A rule refuses a pull request. A required rule may. An advisory rule may only when the design is off.
Refuse(r) ==
  /\ r \in reg /\ r \in wired
  /\ \/ r \in req
     \/ (AdvisoryBlocks /\ r \in adv)
  /\ advRefused' = IF r \in adv THEN TRUE ELSE advRefused
  /\ last' = "the rule refuses a pull request"
  /\ UNCHANGED <<idOf, claimed, reg, wired, adv, req, good, bad, ret>>

\* A person retires a rule. Its id stays spent unless the design is off.
Retire(r) ==
  /\ r \in reg
  /\ ret' = ret \cup {r}
  /\ reg' = reg \ {r}
  /\ wired' = wired \ {r}
  /\ adv' = adv \ {r}
  /\ req' = req \ {r}
  /\ last' = "a person retires the rule"
  /\ UNCHANGED <<idOf, claimed, good, bad, advRefused>>

\* Every rule has landed and been retired: a valid end state, so NoDeadlock still holds.
Done == ret = Rules /\ UNCHANGED vars

Next ==
  \/ \E r \in Rules : \E i \in Ids : Claim(r, i)
  \/ \E r \in Rules : Merge(r)
  \/ \E r \in Rules : Wire(r)
  \/ \E r \in Rules : AddGood(r)
  \/ \E r \in Rules : AddBad(r)
  \/ \E r \in Rules : Promote(r)
  \/ \E r \in Rules : MarkAdvisory(r)
  \/ \E r \in Rules : Refuse(r)
  \/ \E r \in Rules : Retire(r)
  \/ Done

Spec == Init /\ [][Next]_vars

\* The rule's state, derived on every read. It keeps the order of the four states checkState already has
\* and adds advisory above them and retired above all.
State(r) ==
  IF r \in ret THEN "retired"
  ELSE IF r \notin reg \/ r \notin wired THEN "written"
  ELSE IF r \in adv THEN "advisory"
  ELSE IF r \in req THEN "required"
  ELSE "registered"

\* Rules
TypeOK ==
  /\ idOf \in [Rules -> 0..MaxR]
  /\ claimed \in [Rules -> 0..MaxR]
  /\ reg \subseteq Rules /\ wired \subseteq Rules /\ adv \subseteq Rules /\ req \subseteq Rules
  /\ good \subseteq Rules /\ bad \subseteq Rules /\ ret \subseteq Rules
  /\ advRefused \in BOOLEAN

\* No rule refuses a pull request until the corpus can show it still fires (EE-359).
RequiredIsCanaried == \A r \in req : r \in good /\ r \in bad

\* Advisory means it reports. An advisory rule never fails a build.
AdvisoryNeverBlocks == ~advRefused

\* One id per rule, across main and every open pull request, and a retired id is never handed on.
OneIdPerRule ==
  \A r1, r2 \in Rules :
    (r1 # r2 /\ idOf[r1] # 0 /\ idOf[r2] # 0) => idOf[r1] # idOf[r2]

\* A retired rule runs nowhere.
RetiredNeverRuns == ret \cap (reg \cup adv \cup req) = {}

\* A rule is required only while the registry holds it, so a consumer can always list what refuses its build.
RequiredIsRegistered == req \subseteq reg

\* Advisory and required are exclusive: a rule either reports or refuses, never both.
AdvisoryOrRequired == adv \cap req = {}

\* A rule that refuses a build is one the suite actually runs, so nothing is enforced in name only.
RequiredIsWired == req \subseteq wired
====
