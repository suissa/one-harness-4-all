import type { HarnessConfig } from "../config/harness-config.js";
import type {
  CacheProvider,
  DocumentStoreProvider,
  EventStoreProvider,
  GraphProvider,
  LogStoreProvider,
  MetricsStoreProvider,
  QueueProvider,
  VectorProvider,
} from "../plugins/contracts.js";
import type { DomainEvent } from "../domain/semantic-types.js";
import { createQueueProvider } from "../providers/queue-providers.js";
import { RedisCacheProvider } from "../providers/redis-cache-provider.js";
import { PgVectorProvider } from "../providers/pgvector-provider.js";
import { createDocumentStoreProvider } from "../providers/document-store-providers.js";
import { Neo4jGraphProvider } from "../providers/neo4j-graph-provider.js";
import { PostgresEventStore } from "../providers/postgres-event-store.js";
import { PostgresLogStore, PostgresMetricsStore } from "../providers/postgres-observability.js";

export class HarnessRuntime {
  public readonly queue: QueueProvider;
  public readonly cache: CacheProvider;
  public readonly vectorDb: VectorProvider;
  public readonly documentStore: DocumentStoreProvider;
  public readonly graphDb: GraphProvider;
  public readonly eventStore: EventStoreProvider;
  public readonly logs: LogStoreProvider;
  public readonly metrics: MetricsStoreProvider;

  public constructor(public readonly config: HarnessConfig) {
    this.queue = createQueueProvider(config.queue.engine, config.queue.connectionString);
    this.cache = new RedisCacheProvider(config.cache.redisUrl);
    this.vectorDb = new PgVectorProvider(config.vectorDb.pgUrl, config.vectorDb.embeddingDimensions);
    this.documentStore = createDocumentStoreProvider(config.documentStore.engine, config.documentStore.connectionString);
    this.graphDb = new Neo4jGraphProvider(config.graphDb.neo4jUrl, config.graphDb.user, config.graphDb.password);
    this.eventStore = new PostgresEventStore(config.eventSourcing.databaseUrl, config.eventSourcing.schema);
    this.logs = new PostgresLogStore(config.observability.logsDatabaseUrl);
    this.metrics = new PostgresMetricsStore(config.observability.metricsDatabaseUrl);
  }

  public async start(): Promise<void> {
    await Promise.all([
      this.queue.start(),
      this.cache.start(),
      this.vectorDb.start(),
      this.documentStore.start(),
      this.graphDb.start(),
      this.eventStore.start(),
      this.logs.start(),
      this.metrics.start(),
    ]);
  }

  public async stop(): Promise<void> {
    await Promise.all([
      this.queue.stop(),
      this.cache.stop(),
      this.vectorDb.stop(),
      this.documentStore.stop(),
      this.graphDb.stop(),
      this.eventStore.stop(),
      this.logs.stop(),
      this.metrics.stop(),
    ]);
  }

  public async executeAction<
    TActionPayload extends Record<string, unknown>,
    TEventPayload extends Record<string, unknown>,
  >(
    actionName: string,
    payload: TActionPayload,
    event: DomainEvent<TEventPayload>,
  ): Promise<void> {
    await this.eventStore.append(event);
    await this.queue.publish(`agent.actions.${actionName}`, payload);
    await this.logs.write("info", `Action executed: ${actionName}`, payload);
    await this.metrics.increment(`harness.action.${actionName}.count`, 1);
  }
}
