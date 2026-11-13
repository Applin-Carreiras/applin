import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import AuthModal from "./AuthModal";

describe("AuthModal - Cadastro Simples com Nome, Estado e Cidade (Passo 1)", () => {
  it("não renderiza nada quando isOpen é false", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={false} onClose={() => {}} />
    );
    expect(html).toBe("");
  });

  it("renderiza campos de cadastro com Nome, Estado (UF) e Cidade por padrão na aba Criar Conta", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={true} onClose={() => {}} initialTab="register" />
    );

    // Cabeçalho e Benefícios
    expect(html).toContain("Crie sua conta no Applin");
    expect(html).toContain("Criar conta grátis");
    expect(html).toContain("Já tenho conta");

    // Campos do formulário de cadastro simples
    expect(html).toContain("Seu nome completo");
    expect(html).toContain('id="auth-name"');
    expect(html).toContain("Estado");
    expect(html).toContain('id="auth-state"');
    expect(html).toContain("Cidade");
    expect(html).toContain('id="auth-city"');
    expect(html).toContain("Seu e-mail de acesso");
    expect(html).toContain('id="auth-email"');

    // As 27 UFs do Brasil no select
    expect(html).toContain('<option value="SP">SP</option>');
    expect(html).toContain('<option value="RJ">RJ</option>');
    expect(html).toContain('<option value="MG">MG</option>');
    expect(html).toContain('<option value="BA">BA</option>');
    expect(html).toContain('<option value="RS">RS</option>');

    // Botão de ação com altura de acessibilidade WCAG AAA (>= 48px)
    expect(html).toContain("min-h-[48px]");
    expect(html).toContain("Cadastrar e receber código de acesso");
  });

  it("renderiza aba Já Tenho Conta apenas com campo de e-mail simplificado", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={true} onClose={() => {}} initialTab="login" />
    );

    expect(html).toContain("Acesse sua conta no Applin");
    expect(html).toContain("Seu e-mail de acesso");
    expect(html).toContain('id="auth-email"');

    // Não deve conter os campos de cadastro nesta aba
    expect(html).not.toContain('id="auth-name"');
    expect(html).not.toContain('id="auth-state"');
    expect(html).not.toContain('id="auth-city"');

    // Botão com texto de login
    expect(html).toContain("Entrar com e-mail");
  });

  it("renderiza botão acessível de fechar com aria-label", () => {
    const html = renderToStaticMarkup(
      <AuthModal isOpen={true} onClose={() => {}} />
    );

    expect(html).toContain('aria-label="Fechar janela de login"');
    expect(html).toContain("min-h-[44px]");
  });
});
