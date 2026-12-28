import { loadConfig } from "./load-config.js";
import type { EitnyAgentConfig } from "./config-schema.js";

let cachedConfig: EitnyAgentConfig | null = null;

export function getConfig(): EitnyAgentConfig {
  if (!cachedConfig) {
    cachedConfig = loadConfig();
  }
  return cachedConfig;
}

export function resetConfigCache(): void {
  cachedConfig = null;
}
