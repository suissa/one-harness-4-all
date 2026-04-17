import { generateHarness } from "../core/harness-generator.js";
import type { HarnessedAgent } from "./agent-contracts.js";
import { researchHarnessConfig } from "../presets/harness-presets.js";
import { toIsoDate, type AggregateId, type CorrelationId, type EventId, type TenantId } from "../domain/semantic-types.js";

export class ResearchAgent implements HarnessedAgent {
  public readonly agentName = "ResearchAgent";

  public async run(): Promise<void> {
    const harness = generateHarness(researchHarnessConfig);
    await harness.runtime.start();

    await harness.runtime.executeAction(
      "deep_research",
      {
        objective: "Mapear tendências de mercado de IA",
        sources: ["papers", "benchmarks", "news"],
      },
      {
        eventId: "evt-research-1" as EventId,
        aggregateId: "agg-research" as AggregateId,
        tenantId: "tenant-main" as TenantId,
        correlationId: "corr-research-run" as CorrelationId,
        name: "AGENT_STEP_EXECUTED",
        occurredAt: toIsoDate(new Date()),
        payload: {
          step: "collect_evidence",
        },
      },
    );

    await harness.runtime.stop();
  }
}
