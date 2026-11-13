import { describe, it, expect } from "vitest";
import {
  sanitizeCommentText,
  sanitizeAuthorName,
  validateCommentSubmission,
} from "./comments";

describe("Comentários - Validação e Moderação Automática sem Riscos", () => {
  it("remove tags HTML e injeções de script do texto do comentário", () => {
    const malicious = '<script>alert("hack")</script>Olá <b>equipe</b>! Tenho uma dúvida prática.';
    const sanitized = sanitizeCommentText(malicious);
    expect(sanitized).toBe("alert(\"hack\")Olá equipe! Tenho uma dúvida prática.");
    expect(sanitized).not.toContain("<");
    expect(sanitized).not.toContain(">");
  });

  it("limita e sanitiza o nome do autor", () => {
    const longName = "<b>Pedro de Alcântara João Carlos Leopoldo Salvador Bibiano Francisco Xavier</b>";
    const sanitized = sanitizeAuthorName(longName);
    expect(sanitized).not.toContain("<b>");
    expect(sanitized.length).toBeLessThanOrEqual(60);
  });

  it("rejeita envio anônimo quando não há authorEmail nem authorId", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Anônimo",
      text: "Tenho uma dúvida prática sobre como formatar o currículo.",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("necessário acessar sua conta");
  });

  it("rejeita comentários com termos de apostas, cassino e variações leetspeak", () => {
    const resultCasino = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Leitor Conectado",
      authorEmail: "leitor@email.com",
      text: "Ganhe dinheiro fácil jogando no c a s s i n o online agora!",
    });
    expect(resultCasino.valid).toBe(false);
    expect(resultCasino.error).toContain("termos promocionais");

    const resultTigrinho = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Leitor Conectado",
      authorEmail: "leitor@email.com",
      text: "Venha lucrar com o robô do tigrinho oficial!",
    });
    expect(resultTigrinho.valid).toBe(false);
    expect(resultTigrinho.error).toContain("termos promocionais");
  });

  it("rejeita estritamente qualquer link externo ou encurtador (Zero Links)", () => {
    const resultUrl = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Leitor Conectado",
      authorEmail: "leitor@email.com",
      text: "Confira meu modelo no site https://meuportifolio.com/modelo",
    });
    expect(resultUrl.valid).toBe(false);
    expect(resultUrl.error).toContain("links ou endereços");

    const resultShortener = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Leitor Conectado",
      authorEmail: "leitor@email.com",
      text: "Fale comigo no link bit.ly/meu-contato-cv para trocarmos ideias.",
    });
    expect(resultShortener.valid).toBe(false);
    expect(resultShortener.error).toContain("links ou endereços");
  });

  it("protege a privacidade do usuário contra exposição de CPF (LGPD)", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Maria Souza",
      authorEmail: "maria@email.com",
      text: "Meu nome é Maria, meu CPF é 123.456.789-00, favor entrar em contato para vaga.",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("CPF");
  });

  it("protege o usuário contra exposição de telefone / WhatsApp", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "João Silva",
      authorEmail: "joao@email.com",
      text: "Gostei muito do artigo, meu WhatsApp é (11) 98765-4321 para contato.",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("telefone ou WhatsApp");
  });

  it("rejeita flood de repetição de caracteres", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Usuário",
      authorEmail: "user@email.com",
      text: "Muito bommmmmmmm esse conteúdo me ajudou muito!",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("repetições excessivas");
  });

  it("rejeita comentários excessivamente curtos (< 15 caracteres)", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Usuário",
      authorEmail: "user@email.com",
      text: "Muito legal!",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("pelo menos 15 caracteres");
  });

  it("aprova comentários legítimos de usuários autenticados", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Carlos Souza",
      authorEmail: "carlos@email.com",
      authorId: "usr_123",
      text: "Tenho 48 anos e estou mudando de área. O modelo funcional é bem aceito na Gupy?",
    });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
