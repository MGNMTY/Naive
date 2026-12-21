----------------------------- MODULE DrivenPort -----------------------------
(* Models EE-373 and EE-423: one driven port per physical realization role
   defined by an open standard, adapters registered as vendor registry data
   (never named in code) only when a real user needs one, and self-built tools
   only after a recorded gap and a person's decision. *)
EXTENDS Naturals

CONSTANTS
  RequireUserNeedForAdapter,
  ForbidVendorInCode,
  RequireGapAndPersonToBuild

VARIABLES
  portDesigned,
  userNeed,
  adapterExists,
  vendorInRegistry,
  vendorInCode,
  gapRecorded,
  personDecided,
  selfBuilt,
  step

vars == <<portDesigned, userNeed, adapterExists, vendorInRegistry, vendorInCode,
          gapRecorded, personDecided, selfBuilt, step>>

TypeOK ==
  /\ portDesigned \in BOOLEAN
  /\ userNeed \in BOOLEAN
  /\ adapterExists \in BOOLEAN
  /\ vendorInRegistry \in BOOLEAN
  /\ vendorInCode \in BOOLEAN
  /\ gapRecorded \in BOOLEAN
  /\ personDecided \in BOOLEAN
  /\ selfBuilt \in BOOLEAN
  /\ step \in 0..6

Init ==
  /\ portDesigned = FALSE
  /\ userNeed = FALSE
  /\ adapterExists = FALSE
  /\ vendorInRegistry = FALSE
  /\ vendorInCode = FALSE
  /\ gapRecorded = FALSE
  /\ personDecided = FALSE
  /\ selfBuilt = FALSE
  /\ step = 0

DesignPort ==
  /\ step < 6
  /\ portDesigned = FALSE
  /\ portDesigned' = TRUE
  /\ UNCHANGED <<userNeed, adapterExists, vendorInRegistry, vendorInCode, gapRecorded, personDecided, selfBuilt>>
  /\ step' = step + 1

RecordUserNeed ==
  /\ step < 6
  /\ userNeed = FALSE
  /\ userNeed' = TRUE
  /\ UNCHANGED <<portDesigned, adapterExists, vendorInRegistry, vendorInCode, gapRecorded, personDecided, selfBuilt>>
  /\ step' = step + 1

RegisterVendorAdapter ==
  /\ step < 6
  /\ portDesigned = TRUE
  /\ adapterExists = FALSE
  /\ (RequireUserNeedForAdapter => userNeed = TRUE)
  /\ adapterExists' = TRUE
  /\ vendorInRegistry' = TRUE
  /\ UNCHANGED <<portDesigned, userNeed, vendorInCode, gapRecorded, personDecided, selfBuilt>>
  /\ step' = step + 1

HardcodeVendorInCode ==
  /\ step < 6
  /\ ~ForbidVendorInCode
  /\ portDesigned = TRUE
  /\ userNeed = TRUE
  /\ vendorInCode = FALSE
  /\ vendorInCode' = TRUE
  /\ adapterExists' = TRUE
  /\ UNCHANGED <<portDesigned, userNeed, vendorInRegistry, gapRecorded, personDecided, selfBuilt>>
  /\ step' = step + 1

RecordVendorGap ==
  /\ step < 6
  /\ portDesigned = TRUE
  /\ gapRecorded = FALSE
  /\ gapRecorded' = TRUE
  /\ UNCHANGED <<portDesigned, userNeed, adapterExists, vendorInRegistry, vendorInCode, personDecided, selfBuilt>>
  /\ step' = step + 1

PersonApprovesBuild ==
  /\ step < 6
  /\ gapRecorded = TRUE
  /\ personDecided = FALSE
  /\ personDecided' = TRUE
  /\ UNCHANGED <<portDesigned, userNeed, adapterExists, vendorInRegistry, vendorInCode, gapRecorded, selfBuilt>>
  /\ step' = step + 1

BuildOwnTool ==
  /\ step < 6
  /\ portDesigned = TRUE
  /\ selfBuilt = FALSE
  /\ (RequireGapAndPersonToBuild => (gapRecorded = TRUE /\ personDecided = TRUE))
  /\ selfBuilt' = TRUE
  /\ UNCHANGED <<portDesigned, userNeed, adapterExists, vendorInRegistry, vendorInCode, gapRecorded, personDecided>>
  /\ step' = step + 1

Stutter ==
  /\ step = 6
  /\ UNCHANGED vars

Next ==
  \/ DesignPort
  \/ RecordUserNeed
  \/ RegisterVendorAdapter
  \/ HardcodeVendorInCode
  \/ RecordVendorGap
  \/ PersonApprovesBuild
  \/ BuildOwnTool
  \/ Stutter

Spec == Init /\ [][Next]_vars

AdapterNeedsPortAndUser ==
  adapterExists => (portDesigned /\ userNeed)

CodeNamesNoVendor ==
  ~vendorInCode

SelfBuildRequiresGapAndPerson ==
  selfBuilt => (gapRecorded /\ personDecided)

=============================================================================
