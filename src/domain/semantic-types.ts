export type Brand<T, TBrand extends string> = T & { readonly __brand: TBrand };

export type AgentId = Brand<string, "AgentId">;
export type TenantId = Brand<string, "TenantId">;
export type CorrelationId = Brand<string, "CorrelationId">;
export type EventId = Brand<string, "EventId">;
export type AggregateId = Brand<string, "AggregateId">;
export type IsoDate = Brand<string, "IsoDate">;

export type EventName =
  | "HARNESS_CREATED"
  | "HARNESS_STARTED"
  | "HARNESS_STOPPED"
  | "AGENT_STEP_EXECUTED"
  | "AGENT_TOOL_CALLED"
  | "AGENT_RUN_FAILED"
  | "AGENT_RUN_COMPLETED";

export interface DomainEvent<TPayload extends Record<string, unknown>> {
  readonly eventId: EventId;
  readonly aggregateId: AggregateId;
  readonly tenantId: TenantId;
  readonly correlationId: CorrelationId;
  readonly name: EventName;
  readonly occurredAt: IsoDate;
  readonly payload: Readonly<TPayload>;
}

export const toIsoDate = (value: Date): IsoDate => value.toISOString() as IsoDate;
