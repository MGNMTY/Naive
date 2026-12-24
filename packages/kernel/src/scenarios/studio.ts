// The registries the scenarios run the made-up product under: its kinds as they are, and as its next release has them.
import { registryOf } from "../registry/kind-registry.ts";
import { STUDIO, STUDIO_NEXT } from "./studio-app.ts";

export * from "./studio-app.ts";
export const studio = registryOf([STUDIO]);
export const studioNext = registryOf([STUDIO_NEXT]);
