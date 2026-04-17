import type { DomainEvent } from "../domain/semantic-types.js";

export interface Startable {
  start(): Promise<void>;
  stop(): Promise<void>;
}

export interface QueueProvider extends Startable {
  publish<TPayload extends Record<string, unknown>>(topic: string, message: TPayload): Promise<void>;
}

export interface CacheProvider extends Startable {
  put(key: string, value: string, ttlSeconds?: number): Promise<void>;
  get(key: string): Promise<string | null>;
}

export interface VectorProvider extends Startable {
  upsertVector(id: string, values: readonly number[], metadata?: Record<string, unknown>): Promise<void>;
  similaritySearch(values: readonly number[], limit: number): Promise<readonly string[]>;
}

export interface DocumentStoreProvider extends Startable {
  saveDocument(collection: string, id: string, document: Record<string, unknown>): Promise<void>;
  searchDocumentsFuzzy(collection: string, query: string, limit: number): Promise<readonly Record<string, unknown>[]>;
}

export interface GraphProvider extends Startable {
  upsertNode(label: string, id: string, properties: Record<string, unknown>): Promise<void>;
  upsertEdge(fromId: string, toId: string, relation: string): Promise<void>;
  searchNodesFuzzy(label: string, query: string, limit: number): Promise<readonly Record<string, unknown>[]>;
}

export interface EventStoreProvider extends Startable {
  append<TPayload extends Record<string, unknown>>(event: DomainEvent<TPayload>): Promise<void>;
  stream(aggregateId: string): Promise<readonly DomainEvent<Record<string, unknown>>[]>;
  searchEventsFuzzy(query: string, limit: number): Promise<readonly DomainEvent<Record<string, unknown>>[]>;
}

export interface LogStoreProvider extends Startable {
  write(level: "debug" | "info" | "warn" | "error", message: string, context?: Record<string, unknown>): Promise<void>;
  searchLogsFuzzy(query: string, limit: number): Promise<readonly {
    level: string;
    message: string;
    context?: Record<string, unknown> | undefined;
  }[]>;
}

export interface MetricsStoreProvider extends Startable {
  increment(metricName: string, value?: number, tags?: Record<string, string>): Promise<void>;
}
