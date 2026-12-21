// Written by packages/naive/importers/record-type-modules.ts from the data model and team.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Team as Record } from "./records.d.ts";

/** One team as Team Topologies defines it (EE-276): one of four topologies (stream-aligned, platform, enabling, complicated-subsystem), a mission, what it owns (its bounded context: functions, record types and routes, each record type and route owned by one team at most), a lead (a role or a person), its seats (a role, held by a worker, a person or nobody yet, several of one role allowed) and its interactions with other teams in one of three modes (collaboration, x-as-a-service, facilitating). The team plan says which roles the venture needs and when; a team says who works together on what. A team spans functions, so the type names none (function null), and no function agent's reach holds it. Route operations/teams/[id] */
export const Team = recordType<Record>()({
  id: "team",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/operations/teams/*.json"],
  schema: "team.schema.json",
});
export type Team = Record;
