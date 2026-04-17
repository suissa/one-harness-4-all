import { generateHarness } from "../core/harness-generator.js";
import type { HarnessedAgent } from "./agent-contracts.js";
import { supportHarnessConfig } from "../presets/harness-presets.js";
import { toIsoDate, type AggregateId, type CorrelationId, type EventId, type TenantId } from "../domain/semantic-types.js";

export class SupportAgent implements HarnessedAgent {
  public readonly agentName = "SupportAgent";

  public async run(): Promise<void> {
    const harness = generateHarness(supportHarnessConfig);
    await harness.runtime.start();

    await harness.runtime.executeAction(
      "customer_resolution",
      {
        ticketId: "TCK-123",
        intent: "refund",
        priority: "high",
      },
      {
        eventId: "evt-support-1" as EventId,
        aggregateId: "agg-support" as AggregateId,
        tenantId: "tenant-main" as TenantId,
        correlationId: "corr-support-run" as CorrelationId,
        name: "AGENT_RUN_COMPLETED",
        occurredAt: toIsoDate(new Date()),
        payload: {
          resolution: "approved",
        },
      },
    );


    await harness.runtime.searchLogs("refund", 5);
    await harness.runtime.searchEventHistory("approved", 5);

    await harness.runtime.stop();
  }
}
