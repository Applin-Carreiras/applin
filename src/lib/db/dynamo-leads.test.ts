import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  GetCommand,
  PutCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import * as dynamoModule from "./dynamo";

/**
 * Simulador em memória de DynamoDB (suporta Put, Get e Update com SET + if_not_exists)
 * para validar a preservação de emailStatus, unsubscribedAt e createdAt no recadastro.
 */
function createInMemoryDynamoStore() {
  const store = new Map<string, Record<string, unknown>>();

  const keyOf = (key: Record<string, unknown>) => `${String(key.PK)}::${String(key.SK)}`;

  const send = vi.fn(async (command: unknown) => {
    if (command instanceof PutCommand) {
      const item = { ...(command.input.Item ?? {}) };
      store.set(keyOf(item), item);
      return {};
    }

    if (command instanceof GetCommand) {
      const key = command.input.Key ?? {};
      const item = store.get(keyOf(key));
      return { Item: item ? { ...item } : undefined };
    }

    if (command instanceof UpdateCommand) {
      const key = command.input.Key ?? {};
      const k = keyOf(key);
      const current: Record<string, unknown> = store.get(k)
        ? { ...store.get(k)! }
        : { ...key };

      const expr = command.input.UpdateExpression ?? "";
      const names = command.input.ExpressionAttributeNames ?? {};
      const values = command.input.ExpressionAttributeValues ?? {};

      const setBody = expr.replace(/^\s*SET\s+/i, "");
      const clauses: string[] = [];
      let depth = 0;
      let start = 0;
      for (let i = 0; i < setBody.length; i++) {
        const ch = setBody[i];
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        else if (ch === "," && depth === 0) {
          clauses.push(setBody.slice(start, i));
          start = i + 1;
        }
      }
      clauses.push(setBody.slice(start));

      for (const clause of clauses) {
        const trimmed = clause.trim();
        if (!trimmed) continue;
        const eqIdx = trimmed.indexOf("=");
        const rawAttr = trimmed.slice(0, eqIdx).trim();
        const rhs = trimmed.slice(eqIdx + 1).trim();
        const attr = names[rawAttr] ?? rawAttr;

        const ifNotExistsMatch = rhs.match(/^if_not_exists\(\s*([^,]+)\s*,\s*([^)]+)\s*\)$/);
        if (ifNotExistsMatch) {
          const checkAttr = names[ifNotExistsMatch[1].trim()] ?? ifNotExistsMatch[1].trim();
          const valToken = ifNotExistsMatch[2].trim();
          if (current[checkAttr] === undefined) {
            current[attr] = values[valToken];
          }
        } else {
          current[attr] = values[rhs];
        }
      }

      store.set(k, current);
      return { Attributes: { ...current } };
    }

    throw new Error(`Unsupported command in test mock: ${String(command)}`);
  });

  return { store, send };
}

describe("DynamoDB Lead Upsert ([Funil 02])", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("preserva emailStatus, unsubscribedAt e createdAt após descadastrar e recadastrar", async () => {
    const { send } = createInMemoryDynamoStore();
    const docClient = dynamoModule.getDynamoDocClient();
    vi.spyOn(docClient, "send").mockImplementation(send as never);

    const firstCreatedAt = "2026-10-01T10:00:00.000Z";
    await dynamoModule.saveLeadToDynamo({
      id: "lead-original",
      email: "Leitor@Exemplo.com",
      name: "Carlos",
      source: "editorial_footer",
      status: "active",
      createdAt: firstCreatedAt,
      updatedAt: firstCreatedAt,
    });

    const initial = await dynamoModule.getLeadFromDynamo("leitor@exemplo.com");
    expect(initial?.emailStatus).toBe("active");
    expect(initial?.createdAt).toBe(firstCreatedAt);
    expect(initial?.unsubscribedAt).toBeUndefined();

    // 1. Descadastrar
    const unsub = await dynamoModule.markLeadUnsubscribedInDynamo("leitor@exemplo.com");
    const afterUnsub = await dynamoModule.getLeadFromDynamo("leitor@exemplo.com");
    expect(afterUnsub?.emailStatus).toBe("unsubscribed");
    expect(afterUnsub?.unsubscribedAt).toBe(unsub.unsubscribedAt);

    // 2. Recadastrar o mesmo e-mail com novos dados
    const secondAttemptAt = "2026-12-16T12:00:00.000Z";
    await dynamoModule.saveLeadToDynamo({
      id: "lead-novo",
      email: "leitor@exemplo.com",
      name: "Carlos Silva",
      source: "analise_funil",
      status: "active",
      createdAt: secondAttemptAt,
      updatedAt: secondAttemptAt,
    });

    // 3. Conferir que descadastro e createdAt original foram preservados
    const afterResignup = await dynamoModule.getLeadFromDynamo("leitor@exemplo.com");
    expect(afterResignup?.emailStatus).toBe("unsubscribed");
    expect(afterResignup?.unsubscribedAt).toBe(unsub.unsubscribedAt);
    expect(afterResignup?.createdAt).toBe(firstCreatedAt);
    expect(afterResignup?.id).toBe("lead-original");
    expect(afterResignup?.name).toBe("Carlos Silva");
    expect(afterResignup?.source).toBe("analise_funil");
    expect(afterResignup?.updatedAt).toBe(secondAttemptAt);
  });
});
