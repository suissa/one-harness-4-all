import type { HarnessConfig } from "../config/harness-config.js";
import { HarnessRuntime } from "./harness-runtime.js";

export interface GeneratedHarness {
  readonly runtime: HarnessRuntime;
  readonly manifest: {
    readonly name: string;
    readonly queueEngine: string;
    readonly documentEngine: string;
    readonly vectorEngine: "pgvector";
    readonly graphEngine: "neo4j";
    readonly eventSourcingEngine: "postgres";
    readonly observabilityEngine: "postgres";
  };
}

export const generateHarness = (config: HarnessConfig): GeneratedHarness => ({
  runtime: new HarnessRuntime(config),
  manifest: {
    name: config.harnessName,
    queueEngine: config.queue.engine,
    documentEngine: config.documentStore.engine,
    vectorEngine: "pgvector",
    graphEngine: "neo4j",
    eventSourcingEngine: "postgres",
    observabilityEngine: "postgres",
  },
});
