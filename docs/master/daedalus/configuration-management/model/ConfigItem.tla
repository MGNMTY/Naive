---- MODULE ConfigItem ----
\* Lifecycle of a repository's canonical configuration manifest, generated inventory blocks,
\* package/plugin metadata, and operational prose references (ISO/IEC/IEEE 15288 6.3.5, EIA-649).
EXTENDS Naturals, FiniteSets

CONSTANTS Sources,          \* candidate places that may claim to be authoritative for a config item
          RequireFreshCI,   \* TRUE: CI fails on inventory drift, stale metadata, or broken prose paths
          SingleSource      \* TRUE: at most one place may be authoritative for a registered item

VARIABLES manifestRev,      \* 0 = uninitialized, 1..2 = canonical manifest revisions
          inventoryRev,     \* revision the generated inventory blocks reflect
          metadataValid,    \* TRUE when package.json and plugin.json match manifest + filesystem
          proseValid,       \* TRUE when all backticked paths across covered roots and docs resolve
          ciState,          \* "pending" | "failed" | "passed"
          authoritative     \* subset of Sources claiming authority for the configuration item

vars == <<manifestRev, inventoryRev, metadataValid, proseValid, ciState, authoritative>>

Init ==
  /\ manifestRev = 0
  /\ inventoryRev = 0
  /\ metadataValid = FALSE
  /\ proseValid = FALSE
  /\ ciState = "pending"
  /\ authoritative = {}

RegisterManifest(s) ==
  /\ manifestRev = 0
  /\ s \in Sources
  /\ manifestRev' = 1
  /\ inventoryRev' = 1
  /\ metadataValid' = TRUE
  /\ proseValid' = TRUE
  /\ ciState' = "pending"
  /\ authoritative' = {s}

UpdateManifest ==
  /\ manifestRev = 1
  /\ manifestRev' = 2
  /\ inventoryRev' = inventoryRev
  /\ metadataValid' = FALSE
  /\ proseValid' = proseValid
  /\ ciState' = "pending"
  /\ UNCHANGED authoritative

RegenerateInventory ==
  /\ manifestRev > 0
  /\ inventoryRev < manifestRev
  /\ inventoryRev' = manifestRev
  /\ ciState' = "pending"
  /\ UNCHANGED <<manifestRev, metadataValid, proseValid, authoritative>>

AlignMetadata ==
  /\ manifestRev > 0
  /\ metadataValid = FALSE
  /\ metadataValid' = TRUE
  /\ ciState' = "pending"
  /\ UNCHANGED <<manifestRev, inventoryRev, proseValid, authoritative>>

BreakProseReference ==
  /\ manifestRev > 0
  /\ proseValid = TRUE
  /\ proseValid' = FALSE
  /\ ciState' = "pending"
  /\ UNCHANGED <<manifestRev, inventoryRev, metadataValid, authoritative>>

RepairProseReference ==
  /\ manifestRev > 0
  /\ proseValid = FALSE
  /\ proseValid' = TRUE
  /\ ciState' = "pending"
  /\ UNCHANGED <<manifestRev, inventoryRev, metadataValid, authoritative>>

RunCI ==
  /\ manifestRev > 0
  /\ ciState = "pending"
  /\ IF (inventoryRev = manifestRev /\ metadataValid /\ proseValid)
     THEN ciState' = "passed"
     ELSE IF RequireFreshCI
          THEN ciState' = "failed"
          ELSE ciState' = "passed"
  /\ UNCHANGED <<manifestRev, inventoryRev, metadataValid, proseValid, authoritative>>

ClaimSecondSource(s) ==
  /\ s \in Sources
  /\ s \notin authoritative
  /\ authoritative /= {}
  /\ (~SingleSource)
  /\ authoritative' = authoritative \cup {s}
  /\ UNCHANGED <<manifestRev, inventoryRev, metadataValid, proseValid, ciState>>

Next ==
  \/ (\E s \in Sources : RegisterManifest(s))
  \/ UpdateManifest
  \/ RegenerateInventory
  \/ AlignMetadata
  \/ BreakProseReference
  \/ RepairProseReference
  \/ RunCI
  \/ (\E s \in Sources : ClaimSecondSource(s))
  \/ (manifestRev = 2 /\ ciState = "passed" /\ UNCHANGED vars)

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ manifestRev \in 0..2
  /\ inventoryRev \in 0..2
  /\ metadataValid \in BOOLEAN
  /\ proseValid \in BOOLEAN
  /\ ciState \in {"pending", "failed", "passed"}
  /\ authoritative \subseteq Sources

CleanMergeImpliesConsistent ==
  ciState = "passed" => (inventoryRev = manifestRev /\ metadataValid /\ proseValid)

SingleAuthoritativeSource ==
  Cardinality(authoritative) <= 1

Invariants ==
  /\ TypeOK
  /\ CleanMergeImpliesConsistent
  /\ SingleAuthoritativeSource
====
