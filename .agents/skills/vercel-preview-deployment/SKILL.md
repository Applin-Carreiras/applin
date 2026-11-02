---
name: vercel-preview-deployment
description: Protocolo de gerenciamento de deploys na Vercel, ciclo de vida de URLs efêmeras vs domínios fixos (dev.applin.com.br), inspeção de headers Edge (HTTP 410/301/200) e purga ISR no Applin.
---

# Vercel Preview & Deployment Protocol (Applin)

Padrão de operação e verificação de deployments na **Vercel** para o portal Applin. Abrange a hierarquia de domínios, verificação de status de build, testes remotos de cabeçalhos Edge e purga de cache ISR.

---

## 1. Topologia de Domínios do Applin na Vercel

* **Produção (Branch `main`):**
  * Domínio canônico público: **`https://applin.com.br`**
  * Domínio Vercel padrão: `https://applin-bay.vercel.app`
* **Staging / Homologação (Branch `developer`):**
  * Domínio fixo de preview: **`https://dev.applin.com.br`**
  * Conectado automaticamente à branch `developer` nas configurações do projeto Vercel.
* **Deployments Imutáveis por Commit:**
  * Cada submissão para o GitHub gera uma URL única de snapshot (ex: `https://applin-j53x6rzjd-genildoburgos-projects.vercel.app`).
  * Ideal para validar exatamente o que foi compilado naquele commit isolado.

---

## 2. Como Monitorar o Status do Deploy via CLI (`gh`)

Após executar `git push origin developer`, acompanhe a conclusão do build na Vercel pelo terminal:

```bash
# 1. Verificar o status do commit mais recente (pending vs success)
gh api repos/genildoburgos/applin/commits/developer/statuses

# 2. Obter a URL de preview exata gerada para o commit
gh api repos/genildoburgos/applin/commits/developer/check-runs \
  --jq '.check_runs[] | select(.name=="Vercel Preview Comments") | .output.summary'
```

---

## 3. Protocolo de Testes no Edge via `curl -I`

Sempre valide o comportamento do Edge da Vercel no domínio de staging (`https://dev.applin.com.br`) antes de abrir Pull Request para a `main`.

### A. Validação de Artigo Ativo (HTTP 200 OK)
```bash
curl -I https://dev.applin.com.br/blog/curriculo-simples-pronto
```
* **Esperado:** `HTTP/2 200`
* **Headers:** `content-type: text/html`, `x-matched-path`, `x-vercel-cache: HIT` ou `PRERENDER`.

### B. Validação de Conteúdo Descontinuado / Poda (HTTP 410 Gone)
```bash
curl -I https://dev.applin.com.br/blog/<slug-podado>
curl -I https://dev.applin.com.br/<slug-podado>
```
* **Esperado:** `HTTP/2 410`
* **Headers:** `x-robots-tag: noindex, nofollow`, `cache-control: public, max-age=...`.

### C. Validação de Redirecionamento 301 Permanente (Fusão / Consolidação)
```bash
curl -I https://dev.applin.com.br/blog/<slug-secundario>
```
* **Esperado:** `HTTP/2 301`
* **Headers:** `location: https://dev.applin.com.br/blog/<slug-lider>` (ou caminho canônico).

### D. Validação de Higienização do Sitemap
```bash
# Confirmar ausência de artigo podado
curl -s https://dev.applin.com.br/sitemap.xml | grep "<slug-podado>"
# Retorno esperado: vazio

# Confirmar presença de artigo ativo
curl -s https://dev.applin.com.br/sitemap.xml | grep "curriculo-simples-pronto"
# Retorno esperado: tag <loc> completa com URLs de imagem
```

---

## 4. On-Demand ISR e Revalidação de Cache

O Next.js 16 no Applin utiliza ISR com tags de cache para entregar páginas instantaneamente sem custos contínuos de computação.

### Disparo de Revalidação
Quando um artigo for promovido ou atualizado no DynamoDB, revalide o cache invocando o endpoint protegido:

```bash
curl -X POST "https://dev.applin.com.br/api/revalidate?secret=applin-editorial-revalidate-secret" \
  -H "Content-Type: application/json" \
  -d '{"tags": ["blog-feed", "news-feed", "sitemap-news"]}'
```

* **Resposta de Sucesso:** `{"revalidated":true,"now":...}` (HTTP 200).

---

## 5. Cuidados com Cache Local vs Edge

1. **Cache Permanente de 301 no Navegador:**
   * Redirecionamentos 301 são gravados agressivamente em disco pelo navegador. Ao testar regras de redirecionamento, utilize sempre **Aba Anônima** ou limpe o cache de rede nas Ferramentas de Desenvolvedor (F12 > Network > Disable cache).
2. **Atualização do `src/middleware.ts`:**
   * Ao criar ou alterar o `src/middleware.ts`, lembre-se de que o servidor local `next dev` precisa ser reiniciado para carregar o novo bundle do middleware.
3. **Ordem de Precedência:**
   * Em Next.js, regras cadastradas em `next.config.ts` (`redirects`) rodam antes do Edge Middleware. Se uma rota precisa retornar 410 Gone via middleware, remova qualquer redirect correspondente de `next.config.ts`.

---

## 6. Fluxo de Promoção Staging (`developer`) -> Produção (`main`)

Após validar 100% no ambiente de staging (`https://dev.applin.com.br`):

1. **Sanitização de arquivos voláteis do Next.js:**
   O Next.js frequentemente gera alterações transitórias em `next-env.d.ts` durante a execução local. Antes do merge, reverta o arquivo para evitar falha no `--ff-only`:
   ```bash
   git checkout next-env.d.ts
   ```

2. **Merge Fast-Forward & Push:**
   ```bash
   git checkout main
   git merge developer --ff-only
   git push origin main
   ```

3. **Monitoramento do Deploy de Produção via CLI:**
   ```bash
   gh api repos/genildoburgos/applin/commits/main/statuses --jq '.[0] | {state: .state, description: .description, target_url: .target_url}'
   ```
   Acompanhe até `state: "success"` e `description: "Deployment has completed"`.

4. **Reindexação e Purga On-Demand de Produção:**
   ```bash
   npm run seo:reindex -- --revalidate --target prod
   ```
   Isso purga o cache ISR em `https://applin.com.br` e notifica o IndexNow com o lote prioritário.

5. **Retorno à branch de desenvolvimento:**
   ```bash
   git checkout developer
   ```
