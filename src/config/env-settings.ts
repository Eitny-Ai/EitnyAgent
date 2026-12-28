import { ENV_DEFAULTS } from "./config-schema.js";

/**
 * The one table of settings that come from environment variables (ATO-41).
 *
 * Most settings live in `<stateDir>/config.json` (see
 * `settings-reference.ts`). The variables below are read by `loadConfig`
 * (and the analytics kill switch) from the process environment or from
 * `<stateDir>/.env`. Two kinds:
 *
 *   - `overrides` set: the variable wins over that config.json key when
 *     both are set (an operator override; the start-up log names the
 *     source for the local-model pair).
 *   - `overrides` null: env-only. There is no config.json key; this table
 *     is the only place they are listed for users.
 *
 * Defaults are taken from `ENV_DEFAULTS` wherever one exists, so this
 * table cannot quote a stale number. `env-settings.test.ts` scans `src/`
 * and fails when an `EITNY_AGENT_*` name is read that is neither here
 * nor in `INTERNAL_ENV_NAMES`, so a new variable cannot stay undocumented.
 */
export interface EnvSetting {
  /** Variable name, e.g. `EITNY_AGENT_STATE_DIR`. */
  readonly name: string;
  /** The config.json key this variable wins over, or null when env-only. */
  readonly overrides: string | null;
  /** Value used when the variable is unset; null when there is none. */
  readonly default: string | number | boolean | null;
  /** One-sentence description for people. */
  readonly description: string;
}

const env = (
  name: string,
  defaultValue: EnvSetting["default"],
  description: string,
  overrides: string | null = null,
): EnvSetting => ({ name, overrides, default: defaultValue, description });

export const ENV_SETTINGS: readonly EnvSetting[] = [
  // Where everything lives.
  env("EITNY_AGENT_STATE_DIR", ENV_DEFAULTS.STATE_DIR, "State directory: config.json, .env, sessions, memory, models and traces. Shared by the terminal agent and the desktop app."),
  env("EITNY_AGENT_GRAMMARS_DIR", null, "Folder with the tool-call grammars. Unset: the copy shipped next to the binary."),

  // Env variables that win over a config.json key.
  env("EITNY_AGENT_LLAMA_MAX_TOKENS", null, "Cap on tokens one local-model reply may produce, 64 to 131072. Wins over the config value when set.", "localModels.completionMaxTokens"),
  env("EITNY_AGENT_LLAMA_REQUEST_TIMEOUT_MS", null, "Budget of one local-model request (the idle gap for a stream), in ms. Wins over the config value when set.", "localModels.requestTimeoutMs"),
  env("EITNY_AGENT_SKILLS_CATALOG_BUDGET", null, "Token budget of the skills list in the prompt, 1 to 100000. Wins over the config value when set.", "skills.catalogTokenBudget"),
  env("EITNY_AGENT_BROWSER_CDP_URL", null, "Attach the browser tools to an already running Chrome at this DevTools URL. Wins over the config value when set.", "browser.cdpUrl"),

  // Local model connection.
  env("EITNY_AGENT_LLAMA_API_KEY", null, "API key sent to the local model server. Unset: the managed server's own key, or none."),
  env("EITNY_AGENT_LLAMA_HEALTH_TIMEOUT_MS", ENV_DEFAULTS.HEALTH_TIMEOUT_MS, "Timeout of one health check of the local model server, in ms."),
  env("EITNY_AGENT_LLAMA_FIRST_TOKEN_TIMEOUT_MS", ENV_DEFAULTS.FIRST_TOKEN_TIMEOUT_MS, "How long a local stream may wait for its first token, in ms."),
  env("EITNY_AGENT_LLAMA_STREAM_TOTAL_TIMEOUT_MS", ENV_DEFAULTS.STREAM_TOTAL_TIMEOUT_MS, "Backstop on one whole streaming reply from a local model, in ms."),
  env("EITNY_AGENT_LLAMA_HEALTH_RETRIES", ENV_DEFAULTS.HEALTH_RETRIES, "Health-check attempts before the local model server counts as down."),
  env("EITNY_AGENT_LLAMA_HEALTH_BACKOFF_MS", ENV_DEFAULTS.HEALTH_BACKOFF_MS, "Pause between health-check attempts, in ms."),
  env("EITNY_AGENT_LLAMA_COMPLETION_RETRIES", ENV_DEFAULTS.COMPLETION_RETRIES, "Retries of a failed local completion request."),
  env("EITNY_AGENT_LLAMA_COMPLETION_RETRY_BACKOFF_MS", ENV_DEFAULTS.COMPLETION_RETRY_BACKOFF_MS, "Pause between local completion retries, in ms."),
  env("EITNY_AGENT_LLAMA_DEFAULT_SLOT", ENV_DEFAULTS.DEFAULT_SLOT_ID, "llama.cpp slot id used for the chat."),

  // Agent loop.
  env("EITNY_AGENT_STABLE_PREFIX_SALT", ENV_DEFAULTS.STABLE_PREFIX_SALT, "Salt of the prompt-prefix hash. Changing it invalidates cached prompt prefixes."),
  env("EITNY_AGENT_LOADED_TOOLS_CAP", ENV_DEFAULTS.LOADED_TOOLS_CAP, "How many rarely used tool schemas a session keeps loaded, 1 to 64."),
  env("EITNY_AGENT_LOADED_TOOLS_MAX_TOKENS", ENV_DEFAULTS.LOADED_TOOLS_MAX_TOKENS, "Token cap of the loaded-tools prompt section, 0 to 8000."),
  env("EITNY_AGENT_AUTO_EXPAND_RARE_ON_ERROR", ENV_DEFAULTS.AUTO_EXPAND_RARE_ON_ERROR, "Attach a rare tool's full schema after the tool fails."),
  env("EITNY_AGENT_MAX_PARALLEL_TOOL_CALLS", ENV_DEFAULTS.MAX_PARALLEL_TOOL_CALLS, "Soft cap on tool calls in one step, 1 to 16."),
  env("EITNY_AGENT_BATCH_TOOL_RESULT_CHAR_CAP", ENV_DEFAULTS.BATCH_TOOL_RESULT_CHAR_CAP, "Cap on the combined characters of all tool results in one step."),
  env("EITNY_AGENT_SHELL_TOOL_RESULT_CHAR_CAP", ENV_DEFAULTS.SHELL_TOOL_RESULT_CHAR_CAP, "Cap on the characters of one shell command result the model sees."),
  env("EITNY_AGENT_SHELL_TOOL_RESULT_TAIL_LINES", ENV_DEFAULTS.SHELL_TOOL_RESULT_TAIL_LINES, "How many last lines of a shell command result the model sees."),
  env("EITNY_AGENT_LOOP_WARNING_THRESHOLD", ENV_DEFAULTS.LOOP_WARNING_THRESHOLD, "Repeats of the same call before the model is told it is not making progress."),
  env("EITNY_AGENT_LOOP_CRITICAL_THRESHOLD", ENV_DEFAULTS.LOOP_CRITICAL_THRESHOLD, "Identical call-and-result streak that blocks the next identical call."),
  env("EITNY_AGENT_LOOP_BREAKER_VETO_STREAK", ENV_DEFAULTS.LOOP_BREAKER_VETO_STREAK, "Blocked calls in a row before the agent is made to reply instead."),
  env("EITNY_AGENT_LOOP_HISTORY_SIZE", ENV_DEFAULTS.LOOP_HISTORY_SIZE, "How many recent calls the loop detector remembers."),
  env("EITNY_AGENT_LOOP_WANDERING_THRESHOLD", ENV_DEFAULTS.LOOP_WANDERING_THRESHOLD, "Calls with varied arguments to one tool before the model is redirected."),
  env("EITNY_AGENT_LOOP_WANDERING_ESCALATION", ENV_DEFAULTS.LOOP_WANDERING_ESCALATION, "Calls with varied arguments to one tool before the agent is made to reply."),
  env("EITNY_AGENT_REPLY_POLISH", true, "Clean up the final reply before a chat surface shows it."),

  // Safe Mode: the OS sandbox around the agent's shell commands (ATO-469, ATO-472).
  env("EITNY_AGENT_SANDBOX", "off", "Set to workspace to run the agent's shell commands in the OS sandbox: writes only in the working folder (not when it is the home folder or above it) and temp, package caches in a private sandbox cache under temp, no reads of credential folders or the state directory, and, even in the working folder, `.git` (and a git folder with another name, such as a bare `.bare`) read-only whole (on Linux and macOS alike, so `git add`, `git commit`, `git branch`, `git checkout -b`, `git stash`, `git fetch` and `git merge` fail in a shell command, and so does making a new git folder; the `os.git.*` tools still work), hook folders (`.husky`, `.githooks`, the `core.hooksPath` folder), shell rc files, `.envrc`, git's and fish's config and editor settings (`.vscode`, `.idea`). Where no sandbox exists (Windows, Linux without bwrap) commands are refused. Unset or any other value: off."),
  env("EITNY_AGENT_SANDBOX_NETWORK", "off", "Set to on to let commands inside the Safe Mode sandbox reach the network; loopback always works. Unset or any other value: no network inside the sandbox, and no local sockets (Docker, ssh-agent, D-Bus): all of them on macOS and on x64 and arm64 Linux (a seccomp filter), the known socket places on other Linux hosts (see `src/sandbox/README.md`)."),

  // Browser tools.
  env("EITNY_AGENT_BROWSER_ENABLED", ENV_DEFAULTS.BROWSER_ENABLED, "Register the browser tools."),
  env("EITNY_AGENT_BROWSER_CHANNEL", ENV_DEFAULTS.BROWSER_CHANNEL, "Browser to launch: chrome, msedge or chromium."),
  env("EITNY_AGENT_BROWSER_HEADLESS", ENV_DEFAULTS.BROWSER_HEADLESS, "Run the agent's browser without a window."),
  env("EITNY_AGENT_BROWSER_EXECUTABLE_PATH", null, "Path of the browser binary to launch instead of the channel's default."),
  env("EITNY_AGENT_BROWSER_NO_SANDBOX", ENV_DEFAULTS.BROWSER_NO_SANDBOX, "Launch the browser without its sandbox (some containers need this)."),
  env("EITNY_AGENT_BROWSER_LAUNCH_TIMEOUT_MS", ENV_DEFAULTS.BROWSER_LAUNCH_TIMEOUT_MS, "How long to wait for the browser to start, in ms."),

  // Background tasks.
  env("EITNY_AGENT_TASKS_ENABLED", ENV_DEFAULTS.TASKS_ENABLED, "Background task queue."),
  env("EITNY_AGENT_TASKS_MAX_ATTEMPTS", ENV_DEFAULTS.TASKS_MAX_ATTEMPTS, "Attempts before a failing task is marked failed."),
  env("EITNY_AGENT_TASKS_BACKOFF_INITIAL_MS", ENV_DEFAULTS.TASKS_BACKOFF_INITIAL_MS, "First retry delay of a failed task, in ms."),
  env("EITNY_AGENT_TASKS_BACKOFF_MAX_MS", ENV_DEFAULTS.TASKS_BACKOFF_MAX_MS, "Longest retry delay of a failed task, in ms."),
  env("EITNY_AGENT_TASKS_RUN_ON_CREATE", ENV_DEFAULTS.TASKS_RUN_ON_CREATE, "Start a task as soon as it is created."),
  env("EITNY_AGENT_TASKS_STALE_AFTER_MS", ENV_DEFAULTS.TASKS_STALE_AFTER_MS, "A running task with no progress for this long is put back in the queue, in ms."),
  env("EITNY_AGENT_TASKS_SCHEDULER_ENABLED", ENV_DEFAULTS.TASKS_SCHEDULER_ENABLED, "Scheduler that wakes up timed and repeating tasks."),
  env("EITNY_AGENT_TASKS_SCHEDULER_TICK_MS", ENV_DEFAULTS.TASKS_SCHEDULER_TICK_MS, "Scheduler polling interval, in ms."),
  env("EITNY_AGENT_TASKS_SCHEDULER_BATCH", ENV_DEFAULTS.TASKS_SCHEDULER_BATCH, "Most due tasks started per scheduler tick."),
  env("EITNY_AGENT_TASKS_AGENT_TOOLS_ENABLED", ENV_DEFAULTS.TASKS_AGENT_TOOLS_ENABLED, "Let the agent schedule, list and cancel tasks itself."),
  env("EITNY_AGENT_TASKS_MIN_INTERVAL_MS", ENV_DEFAULTS.TASKS_MIN_INTERVAL_MS, "Shortest allowed interval of a repeating task, in ms."),
  env("EITNY_AGENT_TASKS_REPORT_QUIET_HOURS", null, "Hold task reports in this local-time window and send one digest after it, e.g. 23:00-08:00."),
  env("EITNY_AGENT_STATUS_SNAPSHOT_EVERY_STEPS", ENV_DEFAULTS.STATUS_SNAPSHOT_EVERY_STEPS, "Post a status snapshot of a long run every this many steps; 0 turns it off."),
  env("EITNY_AGENT_STATUS_SNAPSHOT_EVERY_MS", ENV_DEFAULTS.STATUS_SNAPSHOT_EVERY_MS, "Post a status snapshot of a long run this often, in ms; 0 turns it off."),

  env("EITNY_AGENT_SESSION_TOOLS_ENABLED", ENV_DEFAULTS.SESSION_TOOLS_ENABLED, "Let the agent list, read and message its other sessions (the sessions.* tools)."),
  env("EITNY_AGENT_TASKS_KEEP_AWAKE", null, "Keep the computer awake for tasks and turns: off or while-working. Unset or any other value: off."),

  // Next-step suggestions from a separate model (ATO-1097).
  env("EITNY_AGENT_NEXT_STEP_URL", null, "OpenAI-compatible server (a second llama-server, LM Studio, Ollama) that writes the next-step suggestion instead of the chat model, e.g. http://127.0.0.1:8081/v1. Only used while tui.nextStepSuggestions is on. Unset: the chat model writes it."),
  env("EITNY_AGENT_NEXT_STEP_MODEL", null, "Model name sent to EITNY_AGENT_NEXT_STEP_URL. Unset: no model name is sent."),
  env("EITNY_AGENT_NEXT_STEP_API_KEY", null, "Bearer key sent to EITNY_AGENT_NEXT_STEP_URL. Unset: none."),

  // Persona, network and server.
  env("EITNY_AGENT_PERSONA", null, "Persona name to use for this process, above every config.json setting."),
  env("EITNY_AGENT_LANG", null, "Interface language of the terminal UI when `tui.language` is `auto`: en or ru. Unset: taken from LC_ALL, LC_MESSAGES or LANG, else English."),
  env("EITNY_AGENT_OFFLINE", null, "Set to 1 to turn offline mode on for this process, whatever config.json says. It cannot be turned off for a running process."),
  env("EITNY_AGENT_PROXY", null, "Send the agent's web traffic through this HTTP(S) proxy, as `network.proxy.url` does. Wins over the config value when set.", "network.proxy.url"),
  env("EITNY_AGENT_ALLOWED_ORIGINS", null, "Comma-separated web origins, besides loopback ones, that may call serve's `/mcp` endpoint from a browser; the API key is still required. Exact origins only, plus a trailing `*` for an extension scheme (`chrome-extension://*`); a lone `*` and `http(s)` wildcards are ignored. No other route reads it."),
  env("EITNY_AGENT_MODEL_CATALOG_URL", null, "URL of the extra local-model catalog JSON. Unset: the catalog hosted on github.com/EitnyAi/EitnyAgent."),
  env("EITNY_AGENT_RERANK_URL", null, "Local reranker (llama-server /v1/rerank style) that re-orders My files search hits. Unset: off. Only a server on this machine or the local network is used."),

  // Channels and media.
  env("EITNY_AGENT_TELEGRAM_STREAM_REPLIES", null, "Stream Telegram replies into the owner's DM (private) or not (off). Wins over telegram.streamReplies when set."),
  env("EITNY_AGENT_WHISPER_BIN", null, "Path of the whisper.cpp CLI for audio transcription. Unset: the downloaded copy, then the PATH."),
  env("EITNY_AGENT_WHISPER_MODEL", null, "Whisper model file or catalog id to transcribe with. Unset: the saved default (base)."),
  env("EITNY_AGENT_FFMPEG_BIN", null, "Path of ffmpeg, used to convert audio before transcription. Unset: the PATH."),
  env("EITNY_AGENT_INLINE_IMAGES", null, "Set to 1 to show images inline in the terminal (kitty and iTerm2 graphics)."),
  env("EITNY_AGENT_NO_INLINE_IMAGES", null, "Set to 1 to never show inline images in the terminal; wins over EITNY_AGENT_INLINE_IMAGES."),

  // Updates and analytics.
  env("EITNY_AGENT_UPDATE_CHECK_ON_STARTUP", ENV_DEFAULTS.UPDATE_CHECK_ON_STARTUP, "Check GitHub Releases for a newer version when the TUI starts."),
  env("EITNY_AGENT_REPO", ENV_DEFAULTS.UPDATE_REPO, "GitHub owner/repo used for update checks and self-update."),
  env("EITNY_AGENT_ANALYTICS", null, "Set to off to turn anonymous analytics and crash reports off for this process, whatever analytics.enabled says. Not saved."),
  env("DO_NOT_TRACK", null, "Set to 1 to turn analytics and crash reports off, the same as EITNY_AGENT_ANALYTICS=off."),
];

/**
 * `EITNY_AGENT_*` names the code reads that are not settings: values the
 * apps pass to each other, or names on a deny list. Kept so the coverage
 * test can tell "deliberately not a setting" from "forgot to document".
 */
export const INTERNAL_ENV_NAMES: ReadonlyMap<string, string> = new Map([
  ["EITNY_AGENT_API_KEY", "a secret name kept out of the shell tool's child environment"],
  ["EITNY_AGENT_OPENAI_API_KEY", "a secret name kept out of child process environments"],
  ["EITNY_AGENT_GIT_CREDENTIAL", "set only on the git child process to pass the GitHub token"],
  ["EITNY_AGENT_SECRET_KEY", "set only on a cmd:// secret helper's child process to pass the key it resolves"],
  ["EITNY_AGENT_SURFACE", "set by the desktop app on the agent it starts"],
  ["EITNY_AGENT_DESKTOP_VERSION", "set by the desktop app on the agent it starts"],
  ["EITNY_AGENT_MCP_APPS_UI", "set by the desktop app on the agent it starts, which draws MCP Apps pages"],
  ["EITNY_AGENT_INSTALL_CHANNEL", "set by installers for analytics"],
  ["EITNY_AGENT_INSTALL_ID_FILE", "the shared analytics install id file, passed through by the desktop app"],
  ["EITNY_AGENT_TEAM", "marks team test runs in analytics"],
  ["EITNY_AGENT_SESSION_PARENT_PID", "set by the desktop app on every agent process it starts"],
  ["EITNY_AGENT_USER_PATH_B64", "used internally by the Windows uninstaller"],
  ["EITNY_AGENT_INSTALL_SOURCE", "set by the install scripts for analytics"],
  ["EITNY_AGENT_INSTALL_PAGE", "set by the install scripts for analytics: the github.com/EitnyAi/EitnyAgent article the install came from"],
  ["EITNY_AGENT_KEYCHAIN_PROBE", "a throwaway keychain account name, not a variable"],
  ["EITNY_AGENT_INK_INCREMENTAL", "a one-off switch for the session-swap render measurement, not a user setting"],
  ["EITNY_AGENT_TOKEN", "set by `atag launch` on the CLI it starts (Codex, OpenCode) to carry the serve key"],
  ["EITNY_AGENT_LAUNCH_SERVE", "set by `atag launch` on the serve it starts, so no other launch reuses that serve"],
]);

/** The env variable that wins over `configKey`, or null. */
export function envOverrideFor(configKey: string, table: readonly EnvSetting[] = ENV_SETTINGS): string | null {
  return table.find((setting) => setting.overrides === configKey)?.name ?? null;
}
