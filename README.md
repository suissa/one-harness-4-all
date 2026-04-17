# one-harness-4-all

Harness gerador para agentes de IA com arquitetura padronizada, componentizável e plugável.

## Stack suportada

- **Fila plugável:** RabbitMQ, NATS, Kafka ou BullMQ.
- **Cache:** Redis.
- **Vector DB:** pgvector.
- **Armazenamento documental:** PostgreSQL ou MongoDB.
- **Grafo:** Neo4j.
- **Event sourcing:** banco dedicado para trilha completa de ações.
- **Observabilidade:** bancos dedicados para logs e métricas.

## Princípios de implementação

- TypeScript em **strict mode**.
- Tipagem semântica via tipos `Brand<T, BrandName>`.
- Contratos independentes de provider para permitir troca de infraestrutura sem quebrar domínio.
- Runtime único para orquestrar inicialização, parada e execução de ações.

## Estrutura

- `src/config`: contratos de configuração do harness.
- `src/domain`: tipos semânticos e eventos de domínio.
- `src/plugins`: interfaces padronizadas para cada componente.
- `src/providers`: adapters plugáveis (fila, cache, vetores, storage, grafos, eventos e observabilidade).
- `src/core`: gerador e runtime do harness.
- `src/presets`: harnesses prontos para diferentes perfis de agentes.
- `src/agents`: agentes com comportamentos diferentes, cada um usando seu harness dedicado.
- `src/cli`: CLIs para geração e execução.

## Agents prontos com harnesses diferentes

1. **ResearchAgent**
   - Harness orientado a pesquisa profunda.
   - Usa Kafka + Postgres docs + pgvector (3072 dims).
2. **SupportAgent**
   - Harness orientado a suporte em tempo quase real.
   - Usa NATS + MongoDB docs + pgvector (1536 dims).
3. **AutomationAgent**
   - Harness orientado a processamento batch/backoffice.
   - Usa BullMQ + Postgres docs + pgvector (1024 dims).


## Buscas e RAG com fuzzy search

Agora os providers possuem buscas semânticas/fuzzy para recuperar dados operacionais:

- `DocumentStoreProvider.searchDocumentsFuzzy(...)`
- `GraphProvider.searchNodesFuzzy(...)`
- `LogStoreProvider.searchLogsFuzzy(...)`
- `EventStoreProvider.searchEventsFuzzy(...)`

No runtime, o método `ragSearch(...)` faz busca híbrida para RAG:

- similaridade vetorial (`pgvector` via `similaritySearch`)
- busca fuzzy em documentos
- busca fuzzy em nós de grafo

Além disso, existem helpers de histórico observável:

- `searchLogs(...)`
- `searchEventHistory(...)`


## Agent completo para WhatsApp (JSON/YAML)

Foi adicionado um agent de WhatsApp orientado a configuração que:

- carrega definição via `.json`, `.yaml` ou `.yml`;
- avalia regras por `containsAny`, `equals`, `startsWith` ou `regex`;
- responde texto direto (`type: reply`) ou chama função (`type: function`);
- registra toda interação com `event sourcing` via `executeAction`;
- permite fallback para resposta padrão quando nenhuma regra casa.

Arquivos principais:

- `src/agents/whatsapp/config-types.ts`
- `src/agents/whatsapp/config-loader.ts`
- `src/agents/whatsapp/function-registry.ts`
- `src/agents/whatsapp/whatsapp-agent.ts`
- `src/cli/run-whatsapp-agent.ts`

Exemplos de definição:

- `examples/whatsapp-agent.json`
- `examples/whatsapp-agent.yaml`

Executar exemplo:

```bash
npm run build
node dist/cli/run-whatsapp-agent.js ./examples/whatsapp-agent.json "quero consultar meu pedido"
```

## Uso

1. Instale dependências:

```bash
npm install
```

2. Valide tipos:

```bash
npm run typecheck
```

3. Build:

```bash
npm run build
```

4. Rode o gerador (manifest único via config):

```bash
node dist/cli/create-harness.js ./harness.config.json
```

5. Rode os agents pré-configurados (cada um com harness próprio):

```bash
npm run run:agents
```

Exemplo de `harness.config.json`:

```json
{
  "harnessName": "ai-agent-harness",
  "queue": {
    "engine": "nats",
    "connectionString": "nats://localhost:4222"
  },
  "cache": {
    "redisUrl": "redis://localhost:6379"
  },
  "vectorDb": {
    "pgUrl": "postgres://postgres:postgres@localhost:5432/vectors",
    "embeddingDimensions": 1536
  },
  "documentStore": {
    "engine": "postgres",
    "connectionString": "postgres://postgres:postgres@localhost:5432/docs"
  },
  "graphDb": {
    "neo4jUrl": "bolt://localhost:7687",
    "user": "neo4j",
    "password": "secret"
  },
  "eventSourcing": {
    "databaseUrl": "postgres://postgres:postgres@localhost:5432/events",
    "schema": "event_store"
  },
  "observability": {
    "logsDatabaseUrl": "postgres://postgres:postgres@localhost:5432/logs",
    "metricsDatabaseUrl": "postgres://postgres:postgres@localhost:5432/metrics"
  }
}
```
