export interface FunctionExecutionContext {
  readonly from: string;
  readonly message: string;
}

export interface FunctionResult {
  readonly ok: boolean;
  readonly output: string;
}

export type WhatsappFunction = (context: FunctionExecutionContext) => Promise<FunctionResult>;

export class WhatsappFunctionRegistry {
  private readonly handlers = new Map<string, WhatsappFunction>();

  public register(functionName: string, handler: WhatsappFunction): void {
    this.handlers.set(functionName, handler);
  }

  public async execute(functionName: string, context: FunctionExecutionContext): Promise<FunctionResult> {
    const handler = this.handlers.get(functionName);
    if (!handler) {
      return {
        ok: false,
        output: `Função não registrada: ${functionName}`,
      };
    }

    return handler(context);
  }
}

export const createDefaultWhatsappFunctions = (): WhatsappFunctionRegistry => {
  const registry = new WhatsappFunctionRegistry();

  registry.register("abrir_chamado", async ({ from, message }) => ({
    ok: true,
    output: `Chamado aberto para ${from} com descrição: ${message}`,
  }));

  registry.register("consultar_pedido", async ({ from }) => ({
    ok: true,
    output: `Pedido do cliente ${from} está em separação logística.`,
  }));

  registry.register("escalar_humano", async ({ from }) => ({
    ok: true,
    output: `Conversa de ${from} escalada para atendente humano.`,
  }));

  return registry;
};
