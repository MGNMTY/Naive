---- MODULE Readiness ----
\* The readiness ladder of one Daedalus capability (readiness counts only real use).
\* The rung is derived on every read from the facts the repository holds, never stored, the way a module's state
\* is derived in the architecture graph. The ladder is ordered: the rung is the last gate the capability passes.
\*
\*   unasked    no consumer has asked for it
\*   asked      a consumer's interface request exists, with no spec
\*   specified  a build record with a frozen spec and failing acceptance tests
\*   built      its acceptance tests pass
\*   canaried   it has a known-good and a known-bad case, and the health run saw it fire on main
\*   released   a release tag carries it
\*   proven     a consumer used it in real operation, and a person signed the finding
\*
\* Four kinds of run can happen. Which of them count as use is what the constants decide.
\*   corpus    the canary corpus runs the capability against Daedalus's own checkout
\*   health    the nightly health run seeds a bad input on main
\*   branch    a consumer's pipeline runs the capability from the branch under test
\*   consumer  a consumer's pipeline runs the capability from the pinned release, against the consumer's own
\*             repository at a commit of its own, and the verdict gated a merge
\*
\* Constants:
\*   TestsCount   TRUE: the kit's own corpus and health runs count as use. FALSE (the design): they do not.
\*   FromRelease  TRUE: only a run from the pinned release counts. FALSE: a branch run counts too.
\*   NeedAccept   TRUE: proven also needs a person's signed acceptance of the finding. FALSE: a use is enough.
EXTENDS Naturals, FiniteSets
CONSTANTS TestsCount, FromRelease, NeedAccept
Runs == {"corpus", "health", "branch", "consumer"}
VARIABLES asked, spec, tests, canary, released, ran, accepted
vars == <<asked, spec, tests, canary, released, ran, accepted>>

Init == asked = FALSE /\ spec = FALSE /\ tests = FALSE /\ canary = FALSE /\ released = FALSE
        /\ ran = {} /\ accepted = FALSE

\* Which run kinds the rule counts as use, and which it only records.
Counts(r) == CASE r = "corpus"   -> TestsCount
               []  r = "health"   -> TestsCount
               []  r = "branch"   -> ~FromRelease
               []  r = "consumer" -> TRUE
Counted == {r \in ran : Counts(r)}
RealUse == Counted # {}
Proven  == RealUse /\ (accepted \/ ~NeedAccept)

\* The rung, derived: the last gate it passes. Pure, as `moduleState` is in kinds.ts.
Rung == IF ~asked THEN "unasked"
        ELSE IF ~spec THEN "asked"
        ELSE IF ~tests THEN "specified"
        ELSE IF ~canary THEN "built"
        ELSE IF ~released THEN "canaried"
        ELSE IF ~Proven THEN "released"
        ELSE "proven"

\* A consumer asks, the spec is frozen, the bodies are filled, the canary cases land, the release is cut.
Ask       == ~asked /\ asked' = TRUE /\ UNCHANGED <<spec, tests, canary, released, ran, accepted>>
Freeze    == asked /\ ~spec /\ spec' = TRUE /\ UNCHANGED <<asked, tests, canary, released, ran, accepted>>
PassTests == spec /\ ~tests /\ tests' = TRUE /\ UNCHANGED <<asked, spec, canary, released, ran, accepted>>
AddCanary == tests /\ ~canary /\ canary' = TRUE /\ UNCHANGED <<asked, spec, tests, released, ran, accepted>>
Release   == canary /\ ~released /\ released' = TRUE /\ UNCHANGED <<asked, spec, tests, canary, ran, accepted>>

\* A run of one kind happens. Its guard is what must exist for that run to be possible at all.
Ready(r)  == CASE r = "corpus"   -> tests
               []  r = "health"   -> canary
               []  r = "branch"   -> canary
               []  r = "consumer" -> released
Run(r)    == r \notin ran /\ Ready(r) /\ ran' = ran \cup {r}
             /\ UNCHANGED <<asked, spec, tests, canary, released, accepted>>

\* A person signs the finding of a use with their message id. Only a person does this.
Accept    == RealUse /\ ~accepted /\ accepted' = TRUE /\ UNCHANGED <<asked, spec, tests, canary, released, ran>>
\* Nothing left to do.
Settled   == asked /\ spec /\ tests /\ canary /\ released /\ ran = Runs /\ accepted /\ UNCHANGED vars

Next == Ask \/ Freeze \/ PassTests \/ AddCanary \/ Release \/ (\E r \in Runs : Run(r)) \/ Accept \/ Settled
Spec == Init /\ [][Next]_vars

\* Rule 1: the kit's own tests rank lower. Nothing the corpus or the health run did can carry proven on its own.
TestsRankLower == (Rung = "proven") => ((Counted \ {"corpus", "health"}) # {})
\* Rule 2: the use that proves a capability ran from the pinned release, not from the branch under test.
ProvenFromPinnedRelease == (Rung = "proven") => ("consumer" \in Counted)
\* Rule 3: proven needs a person's signed acceptance of the finding.
ProvenNeedsPerson == (Rung = "proven") => accepted
\* Rule 4: the ladder is ordered. A rung never skips the ones below it.
LadderOrdered == (Rung = "proven") => (asked /\ spec /\ tests /\ canary /\ released)
====
