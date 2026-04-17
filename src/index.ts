export type { HarnessConfig } from "./config/harness-config.js";
export { generateHarness } from "./core/harness-generator.js";
export { HarnessRuntime } from "./core/harness-runtime.js";
export { ResearchAgent } from "./agents/research-agent.js";
export { SupportAgent } from "./agents/support-agent.js";
export { AutomationAgent } from "./agents/automation-agent.js";
export { researchHarnessConfig, supportHarnessConfig, automationHarnessConfig } from "./presets/harness-presets.js";
