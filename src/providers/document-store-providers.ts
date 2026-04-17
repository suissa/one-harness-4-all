import type { DocumentStoreProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";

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
}

export const createDocumentStoreProvider = (
  engine: "postgres" | "mongodb",
  connectionString: string,
): DocumentStoreProvider => new GenericDocumentStoreProvider(engine, connectionString);
