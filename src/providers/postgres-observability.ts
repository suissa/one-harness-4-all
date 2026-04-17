import type { LogStoreProvider, MetricsStoreProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";

export class PostgresLogStore extends InMemoryBase implements LogStoreProvider {
  private readonly logs: Array<{ level: string; message: string; context?: Record<string, unknown> | undefined }> = [];

  public constructor(private readonly logsDatabaseUrl: string) {
    super();
    void this.logsDatabaseUrl;
  }

  public async write(level: "debug" | "info" | "warn" | "error", message: string, context?: Record<string, unknown>): Promise<void> {
    this.assertStarted();
    this.logs.push({ level, message, context });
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
