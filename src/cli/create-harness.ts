import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { HarnessConfig } from "../config/harness-config.js";
import { generateHarness } from "../core/harness-generator.js";

const run = async (): Promise<void> => {
  const configPath = process.argv[2];
  if (!configPath) {
    throw new Error("Usage: node dist/cli/create-harness.js <config.json>");
  }

  const absolutePath = resolve(process.cwd(), configPath);
  const fileContents = await readFile(absolutePath, "utf-8");
  const config = JSON.parse(fileContents) as HarnessConfig;

  const harness = generateHarness(config);
  await harness.runtime.start();

  console.log(JSON.stringify(harness.manifest, null, 2));

  await harness.runtime.stop();
};

void run();
