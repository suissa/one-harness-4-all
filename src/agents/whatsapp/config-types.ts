export interface WhatsappRuleCondition {
  readonly containsAny?: readonly string[];
  readonly equals?: string;
  readonly startsWith?: string;
  readonly regex?: string;
}

export interface WhatsappFunctionAction {
  readonly type: "function";
  readonly functionName: string;
  readonly responseOnSuccess?: string;
  readonly responseOnFailure?: string;
}

export interface WhatsappReplyAction {
  readonly type: "reply";
  readonly response: string;
}

export type WhatsappRuleAction = WhatsappFunctionAction | WhatsappReplyAction;

export interface WhatsappRule {
  readonly id: string;
  readonly description?: string;
  readonly when: WhatsappRuleCondition;
  readonly action: WhatsappRuleAction;
}

export interface WhatsappAgentDefinition {
  readonly agentName: string;
  readonly welcomeMessage?: string;
  readonly defaultReply: string;
  readonly rules: readonly WhatsappRule[];
}
