import type { GraphProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";

export class Neo4jGraphProvider extends InMemoryBase implements GraphProvider {
  private readonly nodes = new Map<string, Record<string, unknown>>();
  private readonly edges = new Set<string>();

  public constructor(
    private readonly neo4jUrl: string,
    private readonly user: string,
    private readonly password: string,
  ) {
    super();
    void this.neo4jUrl;
    void this.user;
    void this.password;
  }

  public async upsertNode(label: string, id: string, properties: Record<string, unknown>): Promise<void> {
    this.assertStarted();
    this.nodes.set(`${label}:${id}`, properties);
  }

  public async upsertEdge(fromId: string, toId: string, relation: string): Promise<void> {
    this.assertStarted();
    this.edges.add(`${fromId}-${relation}-${toId}`);
  }
}
