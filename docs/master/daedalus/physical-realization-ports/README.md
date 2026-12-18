# Physical realization ports

Up: [Daedalus](../README.md)

Daedalus designs, simulates, plans and tracks physical systems as well as software. We build the ports, and existing vendors plug in. We build a tool or a dependency ourselves only where a recorded gap shows that no vendor fills it. Then we are a vendor to the ecosystem. Agreed by Torian on 2026-12-17 at 08:28Z ([EE-373](../../../decisions/EE-373.json)).

The rule is ports and adapters: one port per role we do not own, and one adapter per product. A port is ours and an open standard defines it. An adapter is a vendor's product behind that port.

Every port here is a **driven port**: the kit drives it outward, towards a vendor's product. The ports a person, an agent or another program uses to drive the kit are **driving ports**, and they are [their own view](../driving-ports/README.md). Both words are the standard hexagonal ones, and nothing here is called a door ([EE-423](../../../decisions/EE-423.json)).

| Role | Port, defined by | Example adapters (registry data, never code) |
|---|---|---|
| Design and CAD | [ISO 10303](ref:iso-10303) STEP, for product data | Siemens NX, PTC Creo, Dassault CATIA |
| Requirements exchange | [ReqIF](ref:reqif) (OMG) | IBM DOORS, Jama Connect, Polarion |
| System model | [SysML v2](ref:sysml-v2) API and Services (OMG) | any SysML v2 tool |
| Simulation | [FMI](ref:fmi), the Functional Mock-up Interface, for co-simulation (Modelica Association) | Ansys, Dymola, Simulink |
| Plan and realize (factory, MES) | ISA-95, published as [IEC 62264](ref:iec-62264) | Siemens Opcenter, Rockwell FactoryTalk |
| Machine and plant data | OPC UA ([IEC 62541](ref:iec-62541)) | any OPC UA server |
| Digital twin and asset | [Asset Administration Shell](ref:iec-63278-1) (IDTA) | any AAS server |
| Tracking and change control | PLM change orders: the engineering change order is the event, as a merge is for git | Siemens Teamcenter, PTC Windchill, Dassault 3DEXPERIENCE |

```mermaid
flowchart LR
  subgraph daedalus["Daedalus"]
    graph["architecture graph"]
    ports["ports, one per role"]
  end
  registry["vendor registry (data)"]
  subgraph outside["Outside zone"]
    vendors["vendor products"]
    matter["machines, plants, prototypes"]
  end
  graph --> ports
  registry -- "picks the adapter" --> ports
  ports -- "adapter" --> vendors
  vendors --> matter
```

## Rules

- Vendors are adapters. Each vendor is a record in the vendor registry, which is Daedalus data, and code names no vendor.
- Each port is designed from its standard before any adapter exists. No adapter is built until a real user needs one.
- Building a tool ourselves is a registry decision. It starts from a recorded gap. Code ranks the options and a person decides.
- A port reads the outside system's record of what happened, and every state in Daedalus is derived from that record, as it is from git today.

## State

Nothing here is built, and no port contract is designed beyond the table. The standards are named from memory and have not been checked at their published sources. Each becomes a catalog record whose `checked` field is null until someone reads it. Roadmap item `physical-realization-ports` designs the port contracts.
