---- MODULE SourceHash_TTrace_1797386416 ----
EXTENDS Sequences, TLCExt, SourceHash, Toolbox, Naturals, TLC

_expression ==
    LET SourceHash_TEExpression == INSTANCE SourceHash_TEExpression
    IN SourceHash_TEExpression!expression
----

_trace ==
    LET SourceHash_TETrace == INSTANCE SourceHash_TETrace
    IN SourceHash_TETrace!trace
----

_inv ==
    ~(
        TLCGet("level") = Len(_TETrace)
        /\
        act = ("met")
        /\
        edits = (1)
        /\
        page = (1)
        /\
        seen = (1)
        /\
        hash = (0)
        /\
        changed = (FALSE)
    )
----

_init ==
    /\ changed = _TETrace[1].changed
    /\ seen = _TETrace[1].seen
    /\ edits = _TETrace[1].edits
    /\ page = _TETrace[1].page
    /\ hash = _TETrace[1].hash
    /\ act = _TETrace[1].act
----

_next ==
    /\ \E i,j \in DOMAIN _TETrace:
        /\ \/ /\ j = i + 1
              /\ i = TLCGet("level")
        /\ changed  = _TETrace[i].changed
        /\ changed' = _TETrace[j].changed
        /\ seen  = _TETrace[i].seen
        /\ seen' = _TETrace[j].seen
        /\ edits  = _TETrace[i].edits
        /\ edits' = _TETrace[j].edits
        /\ page  = _TETrace[i].page
        /\ page' = _TETrace[j].page
        /\ hash  = _TETrace[i].hash
        /\ hash' = _TETrace[j].hash
        /\ act  = _TETrace[i].act
        /\ act' = _TETrace[j].act

\* Uncomment the ASSUME below to write the states of the error trace
\* to the given file in Json format. Note that you can pass any tuple
\* to `JsonSerialize`. For example, a sub-sequence of _TETrace.
    \* ASSUME
    \*     LET J == INSTANCE Json
    \*         IN J!JsonSerialize("SourceHash_TTrace_1797386416.json", _TETrace)

=============================================================================

 Note that you can extract this module `SourceHash_TEExpression`
  to a dedicated file to reuse `expression` (the module in the 
  dedicated `SourceHash_TEExpression.tla` file takes precedence 
  over the module `SourceHash_TEExpression` below).

---- MODULE SourceHash_TEExpression ----
EXTENDS Sequences, TLCExt, SourceHash, Toolbox, Naturals, TLC

expression == 
    [
        \* To hide variables of the `SourceHash` spec from the error trace,
        \* remove the variables below.  The trace will be written in the order
        \* of the fields of this record.
        changed |-> changed
        ,seen |-> seen
        ,edits |-> edits
        ,page |-> page
        ,hash |-> hash
        ,act |-> act
        
        \* Put additional constant-, state-, and action-level expressions here:
        \* ,_stateNumber |-> _TEPosition
        \* ,_changedUnchanged |-> changed = changed'
        
        \* Format the `changed` variable as Json value.
        \* ,_changedJson |->
        \*     LET J == INSTANCE Json
        \*     IN J!ToJson(changed)
        
        \* Lastly, you may build expressions over arbitrary sets of states by
        \* leveraging the _TETrace operator.  For example, this is how to
        \* count the number of times a spec variable changed up to the current
        \* state in the trace.
        \* ,_changedModCount |->
        \*     LET F[s \in DOMAIN _TETrace] ==
        \*         IF s = 1 THEN 0
        \*         ELSE IF _TETrace[s].changed # _TETrace[s-1].changed
        \*             THEN 1 + F[s-1] ELSE F[s-1]
        \*     IN F[_TEPosition - 1]
    ]

=============================================================================



Parsing and semantic processing can take forever if the trace below is long.
 In this case, it is advised to uncomment the module below to deserialize the
 trace from a generated binary file.

\*
\*---- MODULE SourceHash_TETrace ----
\*EXTENDS IOUtils, SourceHash, TLC
\*
\*trace == IODeserialize("SourceHash_TTrace_1797386416.bin", TRUE)
\*
\*=============================================================================
\*

---- MODULE SourceHash_TETrace ----
EXTENDS SourceHash, TLC

trace == 
    <<
    ([act |-> "drafted",edits |-> 0,page |-> 0,seen |-> 99,hash |-> 99,changed |-> FALSE]),
    ([act |-> "read",edits |-> 0,page |-> 0,seen |-> 0,hash |-> 0,changed |-> FALSE]),
    ([act |-> "read",edits |-> 1,page |-> 1,seen |-> 0,hash |-> 0,changed |-> FALSE]),
    ([act |-> "met",edits |-> 1,page |-> 1,seen |-> 0,hash |-> 0,changed |-> FALSE]),
    ([act |-> "read",edits |-> 1,page |-> 1,seen |-> 1,hash |-> 0,changed |-> FALSE]),
    ([act |-> "met",edits |-> 1,page |-> 1,seen |-> 1,hash |-> 0,changed |-> FALSE])
    >>
----


=============================================================================

---- CONFIG SourceHash_TTrace_1797386416 ----
CONSTANTS
    Compare = FALSE
    MaxChanges = 2

INVARIANT
    _inv

CHECK_DEADLOCK
    \* CHECK_DEADLOCK off because of PROPERTY or INVARIANT above.
    FALSE

INIT
    _init

NEXT
    _next

CONSTANT
    _TETrace <- _trace

ALIAS
    _expression
=============================================================================
\* Generated on Wed Dec 16 02:00:16 UTC 2026