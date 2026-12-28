export { EitnyAgent, DEFAULT_SIDECAR_BINARY } from "./agent.js";
export type { EitnyAgentOptions, StartThreadOptions } from "./agent.js";
export { Thread } from "./thread.js";
export type {
  ApprovalDecision,
  ApprovalHandler,
  RunOptions,
  RunResult,
  StreamedRun,
} from "./thread.js";
export { EitnyAgentError, SidecarConnection, SidecarExitedError } from "./transport.js";
export type { SidecarConnectionOptions } from "./transport.js";
export * from "./protocol.js";
