import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import type { WhatsappAgentDefinition } from "./config-types.js";

interface ParsedLine {
  readonly indent: number;
  readonly raw: string;
}

const stripComments = (line: string): string => {
  const hashIndex = line.indexOf("#");
  return hashIndex >= 0 ? line.slice(0, hashIndex) : line;
};

const parseScalar = (value: string): string | number | boolean | null | readonly string[] => {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^['\"]|['\"]$/g, ""))
      .filter((item) => item.length > 0);
  }

  if ((trimmed.startsWith("\"") && trimmed.endsWith("\"")) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }

  if (trimmed === "true") {
    return true;
  }
  if (trimmed === "false") {
    return false;
  }
  if (trimmed === "null") {
    return null;
  }

  const maybeNumber = Number(trimmed);
  if (!Number.isNaN(maybeNumber) && trimmed !== "") {
    return maybeNumber;
  }

  return trimmed;
};

const parseYaml = (content: string): unknown => {
  const lines: ParsedLine[] = content
    .split("\n")
    .map((line) => stripComments(line))
    .map((line) => ({
      indent: line.match(/^\s*/)?.[0].length ?? 0,
      raw: line.trimEnd(),
    }))
    .filter((line) => line.raw.trim().length > 0);

  const parseBlock = (startIndex: number, indentLevel: number): { value: unknown; nextIndex: number } => {
    const obj: Record<string, unknown> = {};
    const arr: unknown[] = [];
    let mode: "object" | "array" | null = null;
    let i = startIndex;

    while (i < lines.length) {
      const line = lines[i];
      if (!line) {
        break;
      }

      if (line.indent < indentLevel) {
        break;
      }

      if (line.indent > indentLevel) {
        throw new Error(`Indentação YAML inválida: ${line.raw}`);
      }

      const trimmed = line.raw.trim();

      if (trimmed.startsWith("- ")) {
        mode = "array";
        const entryText = trimmed.slice(2).trim();

        if (!entryText.includes(":")) {
          arr.push(parseScalar(entryText));
          i += 1;
          continue;
        }

        const sep = entryText.indexOf(":");
        const key = entryText.slice(0, sep).trim();
        const right = entryText.slice(sep + 1).trim();
        if (!key) {
          throw new Error(`Item YAML inválido: ${line.raw}`);
        }

        const item: Record<string, unknown> = {};
        item[key] = right ? parseScalar(right) : null;
        i += 1;

        while (i < lines.length) {
          const child = lines[i];
          if (!child || child.indent <= indentLevel) {
            break;
          }

          const childTrimmed = child.raw.trim();
          const childSep = childTrimmed.indexOf(":");
          if (childSep <= 0) {
            throw new Error(`Linha YAML inválida: ${child.raw}`);
          }

          const childKey = childTrimmed.slice(0, childSep).trim();
          const childValue = childTrimmed.slice(childSep + 1).trim();

          if (childValue) {
            item[childKey] = parseScalar(childValue);
            i += 1;
            continue;
          }

          const nested = parseBlock(i + 1, child.indent + 2);
          item[childKey] = nested.value;
          i = nested.nextIndex;
        }

        arr.push(item);
        continue;
      }

      mode = "object";
      const sep = trimmed.indexOf(":");
      if (sep <= 0) {
        throw new Error(`Linha YAML inválida: ${line.raw}`);
      }

      const key = trimmed.slice(0, sep).trim();
      const right = trimmed.slice(sep + 1).trim();
      if (!key) {
        throw new Error(`Chave YAML inválida: ${line.raw}`);
      }

      if (right) {
        obj[key] = parseScalar(right);
        i += 1;
        continue;
      }

      const nested = parseBlock(i + 1, indentLevel + 2);
      obj[key] = nested.value;
      i = nested.nextIndex;
    }

    return {
      value: mode === "array" ? arr : obj,
      nextIndex: i,
    };
  };

  return parseBlock(0, 0).value;
};

const assertDefinition = (value: unknown): WhatsappAgentDefinition => {
  if (!value || typeof value !== "object") {
    throw new Error("Configuração de agente inválida: raiz deve ser objeto.");
  }

  const candidate = value as Partial<WhatsappAgentDefinition>;
  if (!candidate.agentName || !candidate.defaultReply || !candidate.rules || !Array.isArray(candidate.rules)) {
    throw new Error("Configuração inválida: agentName, defaultReply e rules são obrigatórios.");
  }

  return candidate as WhatsappAgentDefinition;
};

export const loadWhatsappAgentDefinition = async (configPath: string): Promise<WhatsappAgentDefinition> => {
  const source = await readFile(configPath, "utf-8");
  const extension = extname(configPath).toLowerCase();

  if (extension === ".json") {
    return assertDefinition(JSON.parse(source) as unknown);
  }

  if (extension === ".yaml" || extension === ".yml") {
    return assertDefinition(parseYaml(source));
  }

  throw new Error(`Formato não suportado: ${extension}. Use .json, .yaml ou .yml`);
};
