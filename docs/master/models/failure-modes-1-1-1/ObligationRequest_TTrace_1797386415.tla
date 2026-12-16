---- MODULE ObligationRequest_TTrace_1797386415 ----
EXTENDS Sequences, TLCExt, ObligationRequest, Toolbox, Naturals, TLC

_expression ==
    LET ObligationRequest_TEExpression == INSTANCE ObligationRequest_TEExpression
    IN ObligationRequest_TEExpression!expression
----

_trace ==
    LET ObligationRequest_TETrace == INSTANCE ObligationRequest_TETrace
    IN ObligationRequest_TETrace!trace
----

_inv ==
    ~(
        TLCGet("level") = Len(_TETrace)
        /\
        tries = (1)
        /\
        request = (FALSE)
        /\
        named = (TRUE)
        /\
        act = ("met")
        /\
        cell = (TRUE)
    )
----

_init ==
    /\ tries = _TETrace[1].tries
    /\ request = _TETrace[1].request
    /\ named = _TETrace[1].named
    /\ cell = _TETrace[1].cell
    /\ act = _TETrace[1].act
----

_next ==
    /\ \E i,j \in DOMAIN _TETrace:
        /\ \/ /\ j = i + 1
              /\ i = TLCGet("level")
        /\ tries  = _TETrace[i].tries
        /\ tries' = _TETrace[j].tries
        /\ request  = _TETrace[i].request
        /\ request' = _TETrace[j].request
        /\ named  = _TETrace[i].named
        /\ named' = _TETrace[j].named
        /\ cell  = _TETrace[i].cell
        /\ cell' = _TETrace[j].cell
        /\ act  = _TETrace[i].act
        /\ act' = _TETrace[j].act

\* Uncomment the ASSUME below to write the states of the error trace
\* to the given file in Json format. Note that you can pass any tuple
\* to `JsonSerialize`. For example, a sub-sequence of _TETrace.
    \* ASSUME
    \*     LET J == INSTANCE Json
    \*         IN J!JsonSerialize("ObligationRequest_TTrace_1797386415.json", _TETrace)

=============================================================================

 Note that you can extract this module `ObligationRequest_TEExpression`
  to a dedicated file to reuse `expression` (the module in the 
  dedicated `ObligationRequest_TEExpression.tla` file takes precedence 
  over the module `ObligationRequest_TEExpression` below).

---- MODULE ObligationRequest_TEExpression ----
EXTENDS Sequences, TLCExt, ObligationRequest, Toolbox, Naturals, TLC

expression == 
    [
        \* To hide variables of the `ObligationRequest` spec from the error trace,
        \* remove the variables below.  The trace will be written in the order
        \* of the fields of this record.
        tries |-> tries
        ,request |-> request
        ,named |-> named
        ,cell |-> cell
        ,act |-> act
        
        \* Put additional constant-, state-, and action-level expressions here:
        \* ,_stateNumber |-> _TEPosition
        \* ,_triesUnchanged |-> tries = tries'
        
        \* Format the `tries` variable as Json value.
        \* ,_triesJson |->
        \*     LET J == INSTANCE Json
        \*     IN J!ToJson(tries)
        
        \* Lastly, you may build expressions over arbitrary sets of states by
        \* leveraging the _TETrace operator.  For example, this is how to
        \* count the number of times a spec variable changed up to the current
        \* state in the trace.
        \* ,_triesModCount |->
        \*     LET F[s \in DOMAIN _TETrace] ==
        \*         IF s = 1 THEN 0
        \*         ELSE IF _TETrace[s].tries # _TETrace[s-1].tries
        \*             THEN 1 + F[s-1] ELSE F[s-1]
        \*     IN F[_TEPosition - 1]
    ]

=============================================================================



Parsing and semantic processing can take forever if the trace below is long.
 In this case, it is advised to uncomment the module below to deserialize the
 trace from a generated binary file.

\*
\*---- MODULE ObligationRequest_TETrace ----
\*EXTENDS IOUtils, ObligationRequest, TLC
\*
\*trace == IODeserialize("ObligationRequest_TTrace_1797386415.bin", TRUE)
\*
\*=============================================================================
\*

---- MODULE ObligationRequest_TETrace ----
EXTENDS ObligationRequest, TLC

trace == 
    <<
    ([tries |-> 0,request |-> FALSE,named |-> FALSE,act |-> "open",cell |-> FALSE]),
    ([tries |-> 1,request |-> FALSE,named |-> FALSE,act |-> "open",cell |-> TRUE]),
    ([tries |-> 1,request |-> FALSE,named |-> TRUE,act |-> "judged",cell |-> TRUE]),
    ([tries |-> 1,request |-> FALSE,named |-> TRUE,act |-> "met",cell |-> TRUE])
    >>
----


=============================================================================

---- CONFIG ObligationRequest_TTrace_1797386415 ----
CONSTANTS
    RequestGate = FALSE
    MaxTries = 3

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
\* Generated on Wed Dec 16 02:00:15 UTC 2026