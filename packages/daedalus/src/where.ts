// Where the kit runs, and where a repository keeps its own lists (EE-790). In Naive's own repository the kit is source
// beside what it judges, and Naive's lists sit in the kit's folders. Installed as a package it sits under node_modules:
// then the repository is the folder the command is started in, and its lists are its own, under `.daedalus/`.
//
// All of it follows from the kit's own address and the folder the process started in. GitHub starts check-docs-claims.ts before
// anything is installed, so this file imports no package (ports/before-install-test.ts).
import { fileURLToPath } from "node:url";

/** The folder a repository that installs the kit keeps its lists and settings in. */
export const OWN = ".daedalus";

/** Where GitHub reads the workflow that `daedalus init --workflow` writes. The preflight takes this one path as part of setting a repository up. */
export const WORKFLOW = ".github/workflows/daedalus.yml";

const HERE = fileURLToPath(new URL("../../..", import.meta.url));

/** Whether a kit at this address was installed as a package. */
export const isInstalled = (home: string): boolean => home.split("/").includes("node_modules");

/** The kit runs from an install, and not from its own repository. */
export const INSTALLED: boolean = isInstalled(HERE);

/** The variable that sends a kit's checkout to judge another one: a released kit is handed the checkout under test in it (EE-797). */
export const JUDGES = "DAEDALUS_JUDGES";

// Read once and taken out, so a program this one starts, a test say, judges its own repository unless it is sent on purpose.
const SENT: string | undefined = process.env[JUDGES];
delete process.env[JUDGES];

/** The repository a kit at `home` judges when no --root is given, with a slash at the end. */
export const repositoryOf = (home: string, startedIn: string): string => (isInstalled(home) ? startedIn : home).replace(/\/*$/, "/");

/** The repository this run judges when no --root is given, with a slash at the end. */
export const repository = (): string => (SENT === undefined ? repositoryOf(HERE, process.cwd()) : SENT.replace(/\/*$/, "/"));

/** Where a list of the kit's own repository sits for a repository that installed the kit: `packages/daedalus/src/checks/x.json` is `.daedalus/checks/x.json`. */
export const ownPath = (path: string, installed: boolean): string => (installed ? path.replace(/^packages\/daedalus\/(?:src\/|scripts\/)?/, `${OWN}/`) : path);

/** The path of a list, from the top of the repository this run judges. */
export const listAt = (path: string): string => ownPath(path, INSTALLED);

/** A file of the kit, given by its path in the kit's own repository, as a path that can be started from anywhere. */
export const kitFile = (path: string): string => `${HERE.replace(/\/*$/, "/")}${path}`;

/** The shape of a decision log. The package carries it beside the programs that read it. */
export const DECISION_SCHEMA = "packages/naive/src/records/decision.schema.json";
