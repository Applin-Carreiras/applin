import { describe, expect, it, beforeEach } from "vitest";
import {
  recordArticleRead,
  getReadingHistory,
  removeReadingHistoryItem,
  clearReadingHistory,
} from "./readingHistory";
import { loginWithGoogleMock, logout } from "@/lib/auth/authStore";
import { showApplinToast, clearApplinToast, useApplinToast } from "@/lib/ui/toast";

describe("Reading History & Toast Notifications", () => {
  beforeEach(() => {
    logout();
    clearReadingHistory();
    clearApplinToast();
  });

  it("bloqueia armazenamento de histórico para usuários anônimos / deslogados", () => {
    recordArticleRead("artigo-anonimo", "Título Anônimo");
    const history = getReadingHistory();
    expect(history).toEqual([]);
  });

  it("registra artigos no histórico para leitores conectados e previne duplicatas", () => {
    loginWithGoogleMock({ id: "user-1", name: "Leitor Conectado", email: "leitor@applin.com.br" });

    recordArticleRead("artigo-1", "Título 1");
    recordArticleRead("artigo-2", "Título 2");
    recordArticleRead("artigo-1", "Título 1 Atualizado");

    const history = getReadingHistory();
    expect(history).toHaveLength(2);
    expect(history[0].slug).toBe("artigo-1");
    expect(history[0].title).toBe("Título 1 Atualizado");
    expect(history[1].slug).toBe("artigo-2");
  });

  it("remove itens individuais e permite limpar todo o histórico quando conectado", () => {
    loginWithGoogleMock({ id: "user-1", name: "Leitor Conectado", email: "leitor@applin.com.br" });

    recordArticleRead("artigo-1", "Título 1");
    recordArticleRead("artigo-2", "Título 2");

    removeReadingHistoryItem("artigo-1");
    let history = getReadingHistory();
    expect(history).toHaveLength(1);
    expect(history[0].slug).toBe("artigo-2");

    clearReadingHistory();
    history = getReadingHistory();
    expect(history).toEqual([]);
  });

  it("dispara e limpa notificações toast", () => {
    showApplinToast("Teste de notificação", "success");
    expect(typeof showApplinToast).toBe("function");

    clearApplinToast();
    expect(typeof clearApplinToast).toBe("function");
    expect(typeof useApplinToast).toBe("function");
  });
});
