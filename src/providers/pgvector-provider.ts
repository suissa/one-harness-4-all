import type { VectorProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";

interface StoredVector {
  readonly id: string;
  readonly values: readonly number[];
}

export class PgVectorProvider extends InMemoryBase implements VectorProvider {
  private readonly vectors = new Map<string, StoredVector>();

  public constructor(private readonly pgUrl: string, private readonly dimensions: number) {
    super();
    void this.pgUrl;
  }

  public async upsertVector(id: string, values: readonly number[]): Promise<void> {
    this.assertStarted();
    if (values.length !== this.dimensions) {
      throw new Error(`Expected vector with ${this.dimensions} dimensions, got ${values.length}.`);
    }

    this.vectors.set(id, { id, values });
  }

  public async similaritySearch(values: readonly number[], limit: number): Promise<readonly string[]> {
    this.assertStarted();
    if (values.length !== this.dimensions) {
      throw new Error(`Expected vector with ${this.dimensions} dimensions, got ${values.length}.`);
    }

    return [...this.vectors.values()].slice(0, limit).map((item) => item.id);
  }
}
