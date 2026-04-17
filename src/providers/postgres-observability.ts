import type { LogStoreProvider, MetricsStoreProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";
import { fuzzyFilter } from "../core/fuzzy-search.js";

interface StoredLog {
  readonly level: string;
  readonly message: string;
  readonly context?: Record<string, unknown> | undefined;
}

export class PostgresLogStore extends InMemoryBase implements LogStoreProvider {
  private readonly logs: StoredLog[] = [];

  public constructor(private readonly logsDatabaseUrl: string) {
    super();
    void this.logsDatabaseUrl;
  }

  public async write(level: "debug" | "info" | "warn" | "error", message: string, context?: Record<string, unknown>): Promise<void> {
    this.assertStarted();
    this.logs.push({ level, message, context });
  }

  public async searchLogsFuzzy(query: string, limit: number): Promise<readonly StoredLog[]> {
    this.assertStarted();
    return fuzzyFilter(query, this.logs, (item) => `${item.level} ${item.message} ${JSON.stringify(item.context ?? {})}`, 0.35, limit);
  }
}

export class PostgresMetricsStore extends InMemoryBase implements MetricsStoreProvider {
  private readonly metrics = new Map<string, number>();

  public constructor(private readonly metricsDatabaseUrl: string) {
    super();
    void this.metricsDatabaseUrl;
  }

  public async increment(metricName: string, value = 1): Promise<void> {
    this.assertStarted();
    this.metrics.set(metricName, (this.metrics.get(metricName) ?? 0) + value);
  }
}
