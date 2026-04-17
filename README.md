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
- `src/cli`: CLI para geração de harness a partir de JSON.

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

4. Rode o gerador:

```bash
node dist/cli/create-harness.js ./harness.config.json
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
