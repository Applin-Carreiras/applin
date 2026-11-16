import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import AuthModal from "./AuthModal";

describe("AuthModal - Fluxo Progressivo em Etapas (WCAG AAA & IHC)", () => {
  it("não renderiza nada quando isOpen é false", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={false} onClose={() => {}} />
    );
    expect(html).toBe("");
  });

  it("renderiza Etapa 1 enxuta (apenas e-mail e Google) por padrão sem sobrecarga de campos", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={true} onClose={() => {}} initialTab="register" />
    );

    // Cabeçalho e Benefícios
    expect(html).toContain("Crie sua conta no Applin Carreiras");
    expect(html).toContain("Criar conta grátis");
    expect(html).toContain("Já tenho conta");

    // Campo único de e-mail com zero atrito de entrada
    expect(html).toContain("Seu e-mail de acesso");
    expect(html).toContain('id="auth-email"');

    // Não deve poluir o modal com nome, estado e cidade na tela de entrada
    expect(html).not.toContain('id="auth-complete-name"');
    expect(html).not.toContain('id="auth-complete-state"');
    expect(html).not.toContain('id="auth-complete-city"');

    // Botão de ação com altura de acessibilidade WCAG AAA (>= 48px)
    expect(html).toContain("min-h-[48px]");
    expect(html).toContain("Continuar e receber código de acesso");
  });

  it("renderiza aba Já Tenho Conta também com entrada simplificada de e-mail", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={true} onClose={() => {}} initialTab="login" />
    );

    expect(html).toContain("Acesse sua conta no Applin Carreiras");
    expect(html).toContain("Seu e-mail de acesso");
    expect(html).toContain('id="auth-email"');

    // Botão com texto de login direto
    expect(html).toContain("Entrar com e-mail");
  });

  it("renderiza botão acessível de fechar com aria-label e alvo de toque generoso", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={true} onClose={() => {}} />
    );

    expect(html).toContain('aria-label="Fechar janela de login"');
    expect(html).toContain("min-h-[44px]");
  });
});
