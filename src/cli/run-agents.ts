import { AutomationAgent } from "../agents/automation-agent.js";
import { ResearchAgent } from "../agents/research-agent.js";
import { SupportAgent } from "../agents/support-agent.js";

const run = async (): Promise<void> => {
  const agents = [new ResearchAgent(), new SupportAgent(), new AutomationAgent()];

  for (const agent of agents) {
    await agent.run();
    console.log(`${agent.agentName} executed with its dedicated harness.`);
  }
};

void run();
