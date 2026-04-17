import { generateHarness } from "../core/harness-generator.js";
import type { HarnessedAgent } from "./agent-contracts.js";
import { automationHarnessConfig } from "../presets/harness-presets.js";
import { toIsoDate, type AggregateId, type CorrelationId, type EventId, type TenantId } from "../domain/semantic-types.js";

export class AutomationAgent implements HarnessedAgent {
  public readonly agentName = "AutomationAgent";

  public async run(): Promise<void> {
    const harness = generateHarness(automationHarnessConfig);
    await harness.runtime.start();

    await harness.runtime.executeAction(
      "backoffice_batch",
      {
        batchId: "BATCH-77",
        jobs: 50,
        executionWindowMinutes: 30,
      },
      {
        eventId: "evt-automation-1" as EventId,
        aggregateId: "agg-automation" as AggregateId,
        tenantId: "tenant-main" as TenantId,
        correlationId: "corr-automation-run" as CorrelationId,
        name: "AGENT_TOOL_CALLED",
        occurredAt: toIsoDate(new Date()),
        payload: {
          tool: "scheduler",
        },
      },
    );

    await harness.runtime.stop();
  }
}
