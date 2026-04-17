import type { HarnessRuntime } from "../../core/harness-runtime.js";
import type { AggregateId, CorrelationId, EventId, TenantId } from "../../domain/semantic-types.js";
import { toIsoDate } from "../../domain/semantic-types.js";
import type { WhatsappAgentDefinition, WhatsappRule, WhatsappRuleCondition } from "./config-types.js";
import type { WhatsappFunctionRegistry } from "./function-registry.js";

export interface WhatsappMessage {
  readonly from: string;
  readonly text: string;
}

export interface WhatsappReply {
  readonly to: string;
  readonly text: string;
}

const matchesCondition = (message: string, condition: WhatsappRuleCondition): boolean => {
  const normalized = message.trim().toLowerCase();

  if (condition.equals && normalized === condition.equals.trim().toLowerCase()) {
    return true;
  }

  if (condition.startsWith && normalized.startsWith(condition.startsWith.trim().toLowerCase())) {
    return true;
  }

  if (condition.containsAny && condition.containsAny.some((term) => normalized.includes(term.trim().toLowerCase()))) {
    return true;
  }

  if (condition.regex) {
    const pattern = new RegExp(condition.regex, "i");
    return pattern.test(message);
  }

  return false;
};

const selectRule = (message: string, rules: readonly WhatsappRule[]): WhatsappRule | undefined =>
  rules.find((rule) => matchesCondition(message, rule.when));

export class WhatsappAgent {
  public constructor(
    private readonly definition: WhatsappAgentDefinition,
    private readonly runtime: HarnessRuntime,
    private readonly functions: WhatsappFunctionRegistry,
  ) {}

  public async handleIncomingMessage(inbound: WhatsappMessage): Promise<WhatsappReply> {
    const rule = selectRule(inbound.text, this.definition.rules);

    if (!rule) {
      await this.registerEvent("fallback", inbound, { usedFallback: true });
      return {
        to: inbound.from,
        text: this.definition.defaultReply,
      };
    }

    if (rule.action.type === "reply") {
      await this.registerEvent(rule.id, inbound, {
        ruleType: "reply",
        response: rule.action.response,
      });

      return {
        to: inbound.from,
        text: rule.action.response,
      };
    }

    const functionResult = await this.functions.execute(rule.action.functionName, {
      from: inbound.from,
      message: inbound.text,
    });

    await this.registerEvent(rule.id, inbound, {
      ruleType: "function",
      functionName: rule.action.functionName,
      functionOk: functionResult.ok,
      functionOutput: functionResult.output,
    });

    if (functionResult.ok) {
      return {
        to: inbound.from,
        text: rule.action.responseOnSuccess ?? functionResult.output,
      };
    }

    return {
      to: inbound.from,
      text: rule.action.responseOnFailure ?? this.definition.defaultReply,
    };
  }

  private async registerEvent(ruleId: string, inbound: WhatsappMessage, payload: Record<string, unknown>): Promise<void> {
    await this.runtime.executeAction(
      "whatsapp_message_received",
      {
        from: inbound.from,
        message: inbound.text,
        ruleId,
      },
      {
        eventId: `evt-wa-${Date.now()}` as EventId,
        aggregateId: `agg-wa-${inbound.from}` as AggregateId,
        tenantId: "tenant-main" as TenantId,
        correlationId: `corr-wa-${Date.now()}` as CorrelationId,
        name: "AGENT_STEP_EXECUTED",
        occurredAt: toIsoDate(new Date()),
        payload,
      },
    );
  }
}
