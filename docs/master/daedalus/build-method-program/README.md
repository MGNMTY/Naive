# The build method as a program

Up: [Daedalus](../README.md)

Our build method is ground, sketch, agree, build, verify, ship, in the purpose-first order of the [architecture standard](../architecture-standard/README.md). [EE-369](../../../decisions/EE-369.json) decides it becomes an Effect program in Daedalus. The program owns the order, the prerequisites, the retries and who may act. It calls pstack skills, and our own skills, as prompt text for single generate or judge steps. A run of the program is a node kind with its own statechart.

| Part | State |
|---|---|
| pstack pinned and vendored read-only, with a check that the pin matches the copy | not built (EE-369) |
| The program and its run kind | not built, and not designed: it needs an architect pass and a model before any code |
| Our skills (gap-hunt, runtime-view, master-design, master-build, decision-record) shipped in each release as versioned prompt text | not built (roadmap item `daedalus-method-program`) |

Today agents follow pstack's skills as prose, and nothing holds the order.

## Which method answers a question

[EE-393](../../../decisions/EE-393.json) decides that the type of a question selects its method.

| Question type | Method |
|---|---|
| Selection: which standard, vendor or option | A standards survey |
| What is missing | A gap hunt |
| Contested: two or more positions survive the survey | A scholastic disputation, which first checks that the question really is contested |

The program's router makes the choice in code, and a model only classifies the question into a type. The router is not built; until it is, the agent running the method applies the table.

