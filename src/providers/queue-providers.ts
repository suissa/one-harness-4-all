import type { QueueProvider } from "../plugins/contracts.js";
import { InMemoryBase } from "./in-memory-base.js";

class GenericQueueProvider extends InMemoryBase implements QueueProvider {
  public constructor(private readonly engine: string, private readonly connectionString: string) {
    super();
  }

  public async publish<TPayload extends Record<string, unknown>>(topic: string, message: TPayload): Promise<void> {
    this.assertStarted();
    const sink = `${this.engine}:${this.connectionString}:${topic}`;
    void sink;
    void message;
  }
}

export const createQueueProvider = (engine: "rabbitmq" | "nats" | "kafka" | "bullmq", connectionString: string): QueueProvider =>
  new GenericQueueProvider(engine, connectionString);
