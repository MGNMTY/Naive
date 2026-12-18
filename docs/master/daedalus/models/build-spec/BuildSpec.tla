---- MODULE BuildSpec ----
\* One build's spec, tests and code (D11 gates 4 to 6).
\* A person agrees the spec; tests are written from one spec version and fail
\* first; the builder (a model) only changes code; a merge needs every test of
\* the current spec version passing.
EXTENDS Naturals
CONSTANTS Freeze, VersionCheck

VARIABLES spec, agreed, testsFor, testsHonest, failingFirst, codeOk, testsPass, merged
vars == <<spec, agreed, testsFor, testsHonest, failingFirst, codeOk, testsPass, merged>>

Init == /\ spec = 1 /\ agreed = FALSE /\ testsFor = 0 /\ testsHonest = TRUE
        /\ failingFirst = FALSE /\ codeOk = FALSE /\ testsPass = FALSE /\ merged = FALSE

\* Only a person agrees the spec (gate: encoded, reviewed).
Agree == /\ ~agreed /\ ~merged /\ agreed' = TRUE
         /\ UNCHANGED <<spec, testsFor, testsHonest, failingFirst, codeOk, testsPass, merged>>
\* Tests are written from the agreed spec and fail against the empty bodies.
WriteTests == /\ agreed /\ testsFor # spec /\ ~merged
              /\ testsFor' = spec /\ testsHonest' = TRUE /\ failingFirst' = TRUE
              /\ testsPass' = FALSE /\ codeOk' = FALSE
              /\ UNCHANGED <<spec, agreed, merged>>
\* The builder fills bodies; it may get them right or wrong.
Implement(ok) == /\ testsFor > 0 /\ ~merged
                 /\ codeOk' = ok /\ testsPass' = (ok \/ ~testsHonest)
                 /\ UNCHANGED <<spec, agreed, testsFor, testsHonest, failingFirst, merged>>
\* The builder edits a test to pass wrong code: refused when frozen.
WeakenTest == /\ ~Freeze /\ testsFor > 0 /\ ~merged /\ ~codeOk
              /\ testsHonest' = FALSE /\ testsPass' = TRUE
              /\ UNCHANGED <<spec, agreed, testsFor, failingFirst, codeOk, merged>>
\* A person amends the spec: a new version that must be agreed again.
Amend == /\ agreed /\ spec < 2 /\ ~merged
         /\ spec' = spec + 1 /\ agreed' = FALSE
         /\ UNCHANGED <<testsFor, testsHonest, failingFirst, codeOk, testsPass, merged>>
\* Merge: tests pass, and (VersionCheck) they were written for the current, agreed spec.
Merge == /\ ~merged /\ testsPass /\ failingFirst
         /\ (VersionCheck => (agreed /\ testsFor = spec))
         /\ merged' = TRUE
         /\ UNCHANGED <<spec, agreed, testsFor, testsHonest, failingFirst, codeOk, testsPass>>

Done == merged /\ UNCHANGED vars
Next == Done \/ Agree \/ WriteTests \/ \E ok \in BOOLEAN : Implement(ok) \/ WeakenTest \/ Amend \/ Merge
Spec == Init /\ [][Next]_vars

\* What merges meets the agreed spec it was built for.
MergedMeetsSpec == merged => (codeOk /\ testsHonest /\ agreed /\ testsFor = spec)
====
