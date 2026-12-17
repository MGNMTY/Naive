---- MODULE VendorFact ----
\* One fact about a vendor (a price, a limit, a licence) as the registry holds it, while the world changes under it
\* and a recommendation reads it. DERIVED = TRUE is the design: freshness is worked out from the checked date on every
\* read. DERIVED = FALSE is the bug: freshness is a flag set when someone checks the fact and never cleared by time,
\* which is how the standard kind reads `checked` today (checked once, checked forever).
EXTENDS Naturals
CONSTANTS MaxAge, Horizon, DERIVED
VARIABLES now, checkedAt, recorded, world, flag, used, staleRank
vars == <<now, checkedAt, recorded, world, flag, used, staleRank>>

Fresh == IF DERIVED THEN now - checkedAt <= MaxAge ELSE flag

Init == now = 0 /\ checkedAt = 0 /\ recorded = 0 /\ world = 0 /\ flag = TRUE /\ used = "none" /\ staleRank = FALSE

\* Time passes.
Tick == now < Horizon /\ now' = now + 1 /\ UNCHANGED <<checkedAt, recorded, world, flag, used, staleRank>>
\* The vendor changes the fact in the world (a price rise); the registry does not know yet.
VendorChanges == world < 2 /\ world' = world + 1 /\ UNCHANGED <<now, checkedAt, recorded, flag, used, staleRank>>
\* Someone re-reads the source and records what it says now.
Recheck == checkedAt' = now /\ recorded' = world /\ flag' = TRUE /\ UNCHANGED <<now, world, used, staleRank>>
\* A recommendation reads the fact: it ranks on it only when fresh, else it marks the score unknown.
Rank == /\ used' = IF Fresh THEN "ranked" ELSE "unknown"
        /\ staleRank' = (staleRank \/ (Fresh /\ now - checkedAt > MaxAge))
        /\ UNCHANGED <<now, checkedAt, recorded, world, flag>>
Done == now = Horizon /\ UNCHANGED vars

Next == Tick \/ VendorChanges \/ Recheck \/ Rank \/ Done

\* Rule: a fact counts as fresh only within MaxAge of the day someone last checked it.
FreshMeansRecent == Fresh => now - checkedAt <= MaxAge
\* Rule: a ranking never rests on a fact older than MaxAge.
NeverRankedOnStale == ~staleRank
====
