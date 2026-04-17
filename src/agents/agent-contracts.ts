import type { DomainEvent } from "../domain/semantic-types.js";

export interface AgentAction<TPayload extends Record<string, unknown>> {
  readonly name: string;
  readonly payload: TPayload;
  readonly event: DomainEvent<TPayload>;
}

export interface HarnessedAgent {
  readonly agentName: string;
  run(): Promise<void>;
}
