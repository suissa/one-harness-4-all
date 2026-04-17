import type { DocumentStoreProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";
import { fuzzyFilter } from "../core/fuzzy-search.js";

class GenericDocumentStoreProvider extends InMemoryBase implements DocumentStoreProvider {
  private readonly docs = new Map<string, Record<string, unknown>>();

  public constructor(private readonly engine: "postgres" | "mongodb", private readonly connectionString: string) {
    super();
    void this.engine;
    void this.connectionString;
  }

  public async saveDocument(collection: string, id: string, document: Record<string, unknown>): Promise<void> {
    this.assertStarted();
    this.docs.set(`${collection}:${id}`, document);
  }

  public async searchDocumentsFuzzy(collection: string, query: string, limit: number): Promise<readonly Record<string, unknown>[]> {
    this.assertStarted();
    const candidates = [...this.docs.entries()]
      .filter(([key]) => key.startsWith(`${collection}:`))
      .map(([, document]) => document);

    return fuzzyFilter(query, candidates, (item) => JSON.stringify(item), 0.35, limit);
  }
}

export const createDocumentStoreProvider = (
  engine: "postgres" | "mongodb",
  connectionString: string,
): DocumentStoreProvider => new GenericDocumentStoreProvider(engine, connectionString);
