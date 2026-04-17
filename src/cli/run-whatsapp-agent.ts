import { resolve } from "node:path";
import { generateHarness } from "../core/harness-generator.js";
import { supportHarnessConfig } from "../presets/harness-presets.js";
import { loadWhatsappAgentDefinition } from "../agents/whatsapp/config-loader.js";
import { WhatsappAgent } from "../agents/whatsapp/whatsapp-agent.js";
import { createDefaultWhatsappFunctions } from "../agents/whatsapp/function-registry.js";

const run = async (): Promise<void> => {
  const configArg = process.argv[2];
  const inboundArg = process.argv[3];

  if (!configArg || !inboundArg) {
    throw new Error("Uso: node dist/cli/run-whatsapp-agent.js <agent-config.(json|yaml)> <mensagem>");
  }

  const configPath = resolve(process.cwd(), configArg);
  const definition = await loadWhatsappAgentDefinition(configPath);

  const harness = generateHarness({
    ...supportHarnessConfig,
    harnessName: `${definition.agentName}-harness`,
  });

  const functions = createDefaultWhatsappFunctions();
  const agent = new WhatsappAgent(definition, harness.runtime, functions);

  await harness.runtime.start();

  const reply = await agent.handleIncomingMessage({
    from: "+5511999999999",
    text: inboundArg,
  });

  console.log(`[${definition.agentName}] -> ${reply.text}`);

  await harness.runtime.stop();
};

void run();
