import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ProfileEditModal from "./ProfileEditModal";
import * as authStoreModule from "@/lib/auth/authStore";

describe("ProfileEditModal (Passo 3 - Gestão de Perfil do Leitor)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("não renderiza nada quando isOpen é false", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "u-1",
      name: "Maria Silva",
      email: "maria@gmail.com",
      provider: "email",
    });

    const html = renderToStaticMarkup(
      <ProfileEditModal isOpen={false} onClose={() => {}} />
    );
    expect(html).toBe("");
  });

  it("renderiza campos de edição com dados pré-preenchidos do usuário quando isOpen é true", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "u-1",
      name: "Carlos Eduardo",
      email: "carlos@gmail.com",
      state: "SP",
      city: "Campinas",
      provider: "google",
    });

    const html = renderToStaticMarkup(
      <ProfileEditModal isOpen={true} onClose={() => {}} />
    );

    // Título e cabeçalho
    expect(html).toContain("Meu Perfil");
    expect(html).toContain("Gerencie seus dados e preferências regionais");

    // E-mail em modo somente leitura
    expect(html).toContain('value="carlos@gmail.com"');
    expect(html).toContain("disabled");

    // Nome
    expect(html).toContain('value="Carlos Eduardo"');
    expect(html).toContain('id="profile-name"');

    // Localização
    expect(html).toContain('id="profile-state"');
    expect(html).toContain('id="profile-city"');
    expect(html).toContain('value="Campinas"');

    // UFs do Brasil
    expect(html).toContain('<option value="SP" selected="">SP</option>');
    expect(html).toContain('<option value="RJ">RJ</option>');

    // Botões
    expect(html).toContain("Salvar Alterações");
    expect(html).toContain("Cancelar");
  });
});
