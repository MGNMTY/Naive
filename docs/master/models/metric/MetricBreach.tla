---- MODULE MetricBreach ----
\* One metric's derived state and the one request a breach raises (B17).
\* Readings are computed by code; the state is derived on every read;
\* a breach raises one request to the owning element until it recovers
\* or a person acknowledges it.
EXTENDS Naturals
CONSTANTS Derived, OnePerBreach, MinCount

Values == 0..2          \* reading value: 0 within, 1 warning, 2 breach band
VARIABLES val, count, stale, stored, requests, acked, defVersion, readVersion
vars == <<val, count, stale, stored, requests, acked, defVersion, readVersion>>

Init == /\ val = 0 /\ count = 0 /\ stale = FALSE /\ stored = "nodata"
        /\ requests = 0 /\ acked = FALSE /\ defVersion = 1 /\ readVersion = 0

StateOf(v, c, s, dv, rv) ==
  IF c = 0 THEN "nodata"
  ELSE IF c < MinCount THEN "insufficient"
  ELSE IF s \/ dv # rv THEN "stale"
  ELSE IF v = 2 THEN "breach"
  ELSE IF v = 1 THEN "warning" ELSE "within"

Now == IF Derived THEN StateOf(val, count, stale, defVersion, readVersion) ELSE stored

\* After a reading, the request count: one new request when a breach is
\* reached and none is open (OnePerBreach) and nobody acknowledged it;
\* leaving breach closes the request and clears the acknowledgement.
NextRequests(st) ==
  IF st = "breach"
  THEN (IF (OnePerBreach => requests = 0) /\ ~acked THEN requests + 1 ELSE requests)
  ELSE 0
NextAcked(st) == IF st = "breach" THEN acked ELSE FALSE

\* Code appends a reading computed from current inputs and the current definition.
Read(v) ==
  LET st == StateOf(v, count + 1, FALSE, defVersion, defVersion) IN
  /\ count < 2
  /\ val' = v /\ count' = count + 1 /\ stale' = FALSE /\ readVersion' = defVersion
  /\ stored' = st /\ requests' = NextRequests(st) /\ acked' = NextAcked(st)
  /\ UNCHANGED defVersion

\* Recompute after a source or definition change: the count stays.
Recompute(v) ==
  LET st == StateOf(v, count, FALSE, defVersion, defVersion) IN
  /\ count > 0
  /\ val' = v /\ stale' = FALSE /\ readVersion' = defVersion
  /\ stored' = st /\ requests' = NextRequests(st) /\ acked' = NextAcked(st)
  /\ UNCHANGED <<count, defVersion>>

\* A source record changes: the reading is stale.
SourceChanges == /\ count > 0 /\ ~stale /\ stale' = TRUE
                 /\ UNCHANGED <<val, count, stored, requests, acked, defVersion, readVersion>>
\* A person changes the definition: a new version, older readings no longer comparable.
Redefine == /\ defVersion < 2 /\ defVersion' = defVersion + 1
            /\ UNCHANGED <<val, count, stale, stored, requests, acked, readVersion>>
\* A person acknowledges the open request; no new request while the breach lasts.
Ack == /\ requests > 0 /\ ~acked /\ acked' = TRUE /\ requests' = 0
       /\ UNCHANGED <<val, count, stale, stored, defVersion, readVersion>>

Next == \/ \E v \in Values : Read(v) \/ Recompute(v)
        \/ SourceChanges \/ Redefine \/ Ack
Spec == Init /\ [][Next]_vars

\* At most one open request per breach.
OneRequest == requests <= 1
\* A breach shown to anyone is a breach of fresh readings under the current definition.
BreachIsFresh == Now = "breach" => (~stale /\ count >= MinCount /\ readVersion = defVersion)
\* A breach that nobody acknowledged has a request open.
BreachNotLost == (StateOf(val, count, stale, defVersion, readVersion) = "breach" /\ ~acked) => requests = 1
====
