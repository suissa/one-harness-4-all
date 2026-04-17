export type QueueEngine = "rabbitmq" | "nats" | "kafka" | "bullmq";
export type DocumentEngine = "postgres" | "mongodb";

export interface HarnessConfig {
  readonly harnessName: string;
  readonly queue: {
    readonly engine: QueueEngine;
    readonly connectionString: string;
  };
  readonly cache: {
    readonly redisUrl: string;
  };
  readonly vectorDb: {
    readonly pgUrl: string;
    readonly embeddingDimensions: number;
  };
  readonly documentStore: {
    readonly engine: DocumentEngine;
    readonly connectionString: string;
  };
  readonly graphDb: {
    readonly neo4jUrl: string;
    readonly user: string;
    readonly password: string;
  };
  readonly eventSourcing: {
    readonly databaseUrl: string;
    readonly schema: string;
  };
  readonly observability: {
    readonly logsDatabaseUrl: string;
    readonly metricsDatabaseUrl: string;
  };
}
