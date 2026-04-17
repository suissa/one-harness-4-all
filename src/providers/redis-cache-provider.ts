import type { CacheProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";

export class RedisCacheProvider extends InMemoryBase implements CacheProvider {
  private readonly memory = new Map<string, string>();

  public constructor(private readonly redisUrl: string) {
    super();
    void this.redisUrl;
  }

  public async put(key: string, value: string, _ttlSeconds?: number): Promise<void> {
    this.assertStarted();
    this.memory.set(key, value);
  }

  public async get(key: string): Promise<string | null> {
    this.assertStarted();
    return this.memory.get(key) ?? null;
  }
}
