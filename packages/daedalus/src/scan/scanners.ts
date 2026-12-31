// The scanners Daedalus runs on the code it builds, each at one version and one checksum per machine (EE-729).
// Torian chose the free set on 2026-12-31: Gitleaks, OSV-Scanner and Opengrep. Opengrep comes with our own rules
// (code-rules.ts). The checksums are the ones each maker's release page shows for the file.
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { pinnedFile } from "./pinned.ts";

/** One release file: its name on the release page and its sha256. */
interface Asset { readonly file: string; readonly sha256: string }

export interface Scanner {
  readonly name: string;
  readonly version: string;
  /** The folder the release's files sit in. */
  readonly from: string;
  /** The program's name inside the release file, when that file is an archive. */
  readonly inside?: string;
  /** The release file per machine, named as Node names it: platform, then architecture. */
  readonly files: Readonly<Record<string, Asset>>;
}

export const GITLEAKS: Scanner = {
  name: "gitleaks",
  version: "8.30.1",
  from: "https://github.com/gitleaks/gitleaks/releases/download/v8.30.1",
  inside: "gitleaks",
  files: {
    "linux-x64": { file: "gitleaks_8.30.1_linux_x64.tar.gz", sha256: "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb" },
    "linux-arm64": { file: "gitleaks_8.30.1_linux_arm64.tar.gz", sha256: "e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080" },
    "darwin-x64": { file: "gitleaks_8.30.1_darwin_x64.tar.gz", sha256: "dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709" },
    "darwin-arm64": { file: "gitleaks_8.30.1_darwin_arm64.tar.gz", sha256: "b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5" },
  },
};

export const OPENGREP: Scanner = {
  name: "opengrep",
  version: "2.2.0",
  from: "https://github.com/opengrep/opengrep/releases/download/v2.2.0",
  files: {
    "linux-x64": { file: "opengrep_linux_x86", sha256: "c5c4eaa125fb86348107e90faedee4fb8dfcd69b02eede3d035a7dd798e73a74" },
    "linux-arm64": { file: "opengrep_linux_aarch64", sha256: "135a399a546e555f386dec49fd66ccd4a569245d0e304b0109974c98d97470ca" },
    "darwin-x64": { file: "opengrep_osx_x86", sha256: "764387bef0eab6ce0ce211c4e7c515530a772c1bd08c28e6863963bbe77035fc" },
    "darwin-arm64": { file: "opengrep_osx_arm64", sha256: "d7883ca87e3f6370cf3c86719ac478c688bbc91a6a959b52ed513b4e55f26618" },
  },
};

export const OSV_SCANNER: Scanner = {
  name: "osv-scanner",
  version: "2.8.1",
  from: "https://github.com/google/osv-scanner/releases/download/v2.8.1",
  files: {
    "linux-x64": { file: "osv-scanner_linux_amd64", sha256: "57f5f728d1d2e5fe74c38e9e900d3ce707316b206360cfc3a798eb997d183b1f" },
    "linux-arm64": { file: "osv-scanner_linux_arm64", sha256: "883a9bd165b837e92a745ec87d7a307d663420009f553d1a78415a399a7d63fc" },
    "darwin-x64": { file: "osv-scanner_darwin_amd64", sha256: "a4c9f489224ef5e0696fb7bb4d85bacdf24b668107af0c072f91298d68662c45" },
    "darwin-arm64": { file: "osv-scanner_darwin_arm64", sha256: "93c32a5854767fe0d99a5065ee082d9d9f62a20499b3dae2d0d7d21e62d84fe5" },
  },
};

/** The release file for one machine, or why there is none. Pure. */
export const assetFor = (scanner: Scanner, machine: string): Asset | CannotRun =>
  scanner.files[machine] ?? new CannotRun({ message: `${scanner.name} ${scanner.version} is pinned for ${Object.keys(scanner.files).join(", ")}, and this machine is ${machine}` });

/** The checked program, ready to start. One that comes in an archive is unpacked in `folder`; any other starts where it is kept, because a copy of it would fill the disk when several scans run at once. */
export const programIn = Effect.fn("daedalus.scan.program")(function* (scanner: Scanner, folder: string, machine = `${process.platform}-${process.arch}`) {
  const asset = assetFor(scanner, machine);
  if (asset instanceof CannotRun) return yield* asset;
  const kept = yield* pinnedFile({ name: scanner.name, version: scanner.version, url: `${scanner.from}/${asset.file}`, sha256: asset.sha256, keptAs: `${scanner.version}-${asset.file}` });
  const [command, ...args] = scanner.inside === undefined ? ["chmod", "555", kept] as const : ["tar", "-xzf", kept, "-C", folder, scanner.inside] as const;
  const made = yield* runProcess({ feature: scanner.name, command, args });
  if (made.status !== 0) return yield* new CannotRun({ message: `${scanner.name}: cannot unpack ${kept}: ${made.stderr.trim()}` });
  return scanner.inside === undefined ? kept : join(folder, scanner.inside);
});

/** Runs `use` with an empty folder of its own, and removes the folder however it ends. */
export const inFolder = Effect.fn("daedalus.scan.inFolder")(function* <A, E, R>(use: (folder: string) => Effect.Effect<A, E, R>) {
  const fs = yield* Files;
  const folder = yield* fs.makeTempDirectory("daedalus-scan-").pipe(Effect.mapError((cause) => new CannotRun({ message: `scan: cannot make a folder: ${cause.message}`, cause })));
  return yield* use(folder).pipe(Effect.ensuring(Effect.ignore(fs.remove(folder))));
});
