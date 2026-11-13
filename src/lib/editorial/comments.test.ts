import { describe, it, expect } from "vitest";
import {
  sanitizeCommentText,
  sanitizeAuthorName,
  validateCommentSubmission,
} from "./comments";

describe("Comentários - Validação e Sanitização Anti-Spam (Opção 3)", () => {
  it("remove tags HTML e injeções de script do texto do comentário", () => {
    const malicious = '<script>alert("hack")</script>Olá <b>equipe</b>! Tenho uma dúvida.';
    const sanitized = sanitizeCommentText(malicious);
    expect(sanitized).toBe("alert(\"hack\")Olá equipe! Tenho uma dúvida.");
    expect(sanitized).not.toContain("<");
    expect(sanitized).not.toContain(">");
  });

  it("limita e sanitiza o nome do autor", () => {
    const longName = "<b>Pedro de Alcântara João Carlos Leopoldo Salvador Bibiano Francisco Xavier</b>";
    const sanitized = sanitizeAuthorName(longName);
    expect(sanitized).not.toContain("<b>");
    expect(sanitized.length).toBeLessThanOrEqual(60);
  });

  it("rejeita comentários com palavras de spam/golpes", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Robô",
      text: "Ganhe dinheiro fácil jogando no cassino agora!",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("termos não permitidos");
  });

  it("rejeita múltiplos links para evitar fazendas de links (link farming)", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Spammer",
      text: "Visite https://site1.com e também https://site2.com para mais vagas.",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("múltiplos links");
  });

  it("aprova comentários legítimos com dúvidas práticas de carreira", () => {
    const result = validateCommentSubmission({
      articleSlug: "como-fazer-curriculo",
      authorName: "Carlos Souza",
      text: "Tenho 48 anos e estou mudando de área. O modelo funcional é bem aceito na Gupy?",
    });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
