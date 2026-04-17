import type { DomainEvent } from "../domain/semantic-types.js";
import type { EventStoreProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";
import { fuzzyFilter } from "../core/fuzzy-search.js";

export class PostgresEventStore extends InMemoryBase implements EventStoreProvider {
  private readonly events: DomainEvent<Record<string, unknown>>[] = [];

  public constructor(private readonly databaseUrl: string, private readonly schema: string) {
    super();
    void this.databaseUrl;
    void this.schema;
  }

  public async append<TPayload extends Record<string, unknown>>(event: DomainEvent<TPayload>): Promise<void> {
    this.assertStarted();
    this.events.push(event as DomainEvent<Record<string, unknown>>);
  }

  public async stream(aggregateId: string): Promise<readonly DomainEvent<Record<string, unknown>>[]> {
    this.assertStarted();
    return this.events.filter((event) => event.aggregateId === aggregateId);
  }

  public async searchEventsFuzzy(query: string, limit: number): Promise<readonly DomainEvent<Record<string, unknown>>[]> {
    this.assertStarted();
    return fuzzyFilter(query, this.events, (event) => JSON.stringify(event), 0.35, limit);
  }
}
