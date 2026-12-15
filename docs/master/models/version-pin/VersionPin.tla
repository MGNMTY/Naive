---- MODULE VersionPin ----
\* R5: everything versioned is pinned, and a breaking change migrates.
\* One versioned definition (a record-type schema, an ICOM contract, a
\* persisted message schema, derived-module code or the Effect pin) goes
\* from v1 to v2, and v2 breaks v1. Three kinds of dependents are live:
\*   a stored record, which lives for ever, so it is MIGRATED;
\*   a run (or a persisted message), which ends, so it DRAINS on v1;
\*   a derived value in a cache, which is keyed by the code version.
CONSTANTS MigrateOn,   \* a breaking change ships with a migration act over stored records
          GuardOn,     \* v1 is not unloaded while a live run is pinned to it
          UpcastOn,    \* the door migrates a write from a run pinned to v1 before storing it
          CacheKeyOn   \* the derived cache key holds the code version
VARIABLES current, loaded, recVer, runLive, runVer, cacheVer, servedVer
vars == <<current, loaded, recVer, runLive, runVer, cacheVer, servedVer>>

Init == /\ current = 1 /\ loaded = {1}
        /\ recVer = 0 /\ runLive = FALSE /\ runVer = 0
        /\ cacheVer = 0 /\ servedVer = 0

StartRun == /\ ~runLive
            /\ runLive' = TRUE /\ runVer' = current
            /\ UNCHANGED <<current, loaded, recVer, cacheVer, servedVer>>

EndRun == /\ runLive
          /\ runLive' = FALSE
          /\ UNCHANGED <<current, loaded, recVer, runVer, cacheVer, servedVer>>

\* the live run stores the record through the door, in its pinned version's shape
RunWrite == /\ runLive /\ runVer \in loaded
            /\ recVer' = IF UpcastOn THEN current ELSE runVer
            /\ UNCHANGED <<current, loaded, runLive, runVer, cacheVer, servedVer>>

\* a Naive pull request publishes v2, which breaks v1
Publish == /\ current = 1
           /\ current' = 2 /\ loaded' = {1, 2}
           /\ recVer' = IF MigrateOn /\ recVer = 1 THEN 2 ELSE recVer
           /\ servedVer' = 0  \* only reads after the publish are checked
           /\ UNCHANGED <<runLive, runVer, cacheVer>>

\* v1 is unloaded
Retire == /\ current = 2 /\ 1 \in loaded
          /\ (GuardOn => ~(runLive /\ runVer = 1))
          /\ loaded' = {2}
          /\ UNCHANGED <<current, recVer, runLive, runVer, cacheVer, servedVer>>

\* a reader asks for the derived value; with the key it recomputes after a code change
ReadDerived == \/ /\ cacheVer /= 0 /\ (~CacheKeyOn \/ cacheVer = current)
                  /\ servedVer' = cacheVer
                  /\ UNCHANGED <<current, loaded, recVer, runLive, runVer, cacheVer>>
               \/ /\ (cacheVer = 0 \/ (CacheKeyOn /\ cacheVer /= current))
                  /\ cacheVer' = current /\ servedVer' = current
                  /\ UNCHANGED <<current, loaded, recVer, runLive, runVer>>

Done == /\ current = 2 /\ ~runLive /\ UNCHANGED vars

Next == StartRun \/ EndRun \/ RunWrite \/ Publish \/ Retire \/ ReadDerived \/ Done
Spec == Init /\ [][Next]_vars

\* every stored record decodes under the current definition
RecordReadable == recVer \in {0, current}
\* a live run's pinned version is still loaded
RunVersionLoaded == runLive => runVer \in loaded
\* a derived value served was computed by the current code
DerivedFresh == servedVer \in {0, current}
====
