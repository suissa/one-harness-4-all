import type { Startable } from "../plugins/contracts.js";

export abstract class InMemoryBase implements Startable {
  private active = false;

  public async start(): Promise<void> {
    this.active = true;
  }

  public async stop(): Promise<void> {
    this.active = false;
  }

  protected assertStarted(): void {
    if (!this.active) {
      throw new Error(`${this.constructor.name} must be started before usage.`);
    }
  }
}
