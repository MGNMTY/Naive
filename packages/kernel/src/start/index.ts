// What whoever runs an application takes from the kernel: the one call that starts it, the two hosts the kernel brings,
// and the door over HTTP. An application's own files name nothing in here, which only-the-kernel.ts holds them to.
export { start } from "./start.ts";
export { folder, memory, type Folder } from "./hosts.ts";
export { answers, serve, type Listen } from "./http.ts";
