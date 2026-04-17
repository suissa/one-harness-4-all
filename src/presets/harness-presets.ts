import type { HarnessConfig } from "../config/harness-config.js";

const defaultObservability = {
  logsDatabaseUrl: "postgres://postgres:postgres@localhost:5432/logs",
  metricsDatabaseUrl: "postgres://postgres:postgres@localhost:5432/metrics",
} as const;

const defaultEventSourcing = {
  databaseUrl: "postgres://postgres:postgres@localhost:5432/events",
  schema: "event_store",
} as const;

export const researchHarnessConfig: HarnessConfig = {
  harnessName: "research-agent-harness",
  queue: {
    engine: "kafka",
    connectionString: "kafka://localhost:9092",
  },
  cache: {
    redisUrl: "redis://localhost:6379/0",
  },
  vectorDb: {
    pgUrl: "postgres://postgres:postgres@localhost:5432/research_vectors",
    embeddingDimensions: 3072,
  },
  documentStore: {
    engine: "postgres",
    connectionString: "postgres://postgres:postgres@localhost:5432/research_docs",
  },
  graphDb: {
    neo4jUrl: "bolt://localhost:7687",
    user: "neo4j",
    password: "secret",
  },
  eventSourcing: defaultEventSourcing,
  observability: defaultObservability,
};

export const supportHarnessConfig: HarnessConfig = {
  harnessName: "support-agent-harness",
  queue: {
    engine: "nats",
    connectionString: "nats://localhost:4222",
  },
  cache: {
    redisUrl: "redis://localhost:6379/1",
  },
  vectorDb: {
    pgUrl: "postgres://postgres:postgres@localhost:5432/support_vectors",
    embeddingDimensions: 1536,
  },
  documentStore: {
    engine: "mongodb",
    connectionString: "mongodb://localhost:27017/support_docs",
  },
  graphDb: {
    neo4jUrl: "bolt://localhost:7687",
    user: "neo4j",
    password: "secret",
  },
  eventSourcing: defaultEventSourcing,
  observability: defaultObservability,
};

export const automationHarnessConfig: HarnessConfig = {
  harnessName: "automation-agent-harness",
  queue: {
    engine: "bullmq",
    connectionString: "redis://localhost:6379/2",
  },
  cache: {
    redisUrl: "redis://localhost:6379/2",
  },
  vectorDb: {
    pgUrl: "postgres://postgres:postgres@localhost:5432/automation_vectors",
    embeddingDimensions: 1024,
  },
  documentStore: {
    engine: "postgres",
    connectionString: "postgres://postgres:postgres@localhost:5432/automation_docs",
  },
  graphDb: {
    neo4jUrl: "bolt://localhost:7687",
    user: "neo4j",
    password: "secret",
  },
  eventSourcing: defaultEventSourcing,
  observability: defaultObservability,
};
