import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import readline from 'node:readline';

const CLIENT_FILE = path.resolve(process.cwd(), '.credentials/adsense-client.json');
const TOKENS_FILE = path.resolve(process.cwd(), '.credentials/adsense-tokens.json');
const SCOPES = ['https://www.googleapis.com/auth/adsense.readonly'];

export function loadClientConfig() {
  if (!fs.existsSync(CLIENT_FILE)) {
    throw new Error(`Arquivo de credenciais não encontrado em ${CLIENT_FILE}`);
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_FILE, 'utf8'));
  const client = raw.installed || raw.web;
  if (!client || !client.client_id || !client.client_secret) {
    throw new Error('Formato inválido de credenciais OAuth no JSON.');
  }
  return client;
}

export async function refreshAccessToken(refreshToken, client) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: client.client_id,
      client_secret: client.client_secret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    })
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`Falha ao renovar token OAuth: ${JSON.stringify(data)}`);
  }

  const existing = fs.existsSync(TOKENS_FILE) ? JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf8')) : {};
  const updated = {
    ...existing,
    access_token: data.access_token,
    expires_at: Date.now() + (data.expires_in || 3600) * 1000,
    scope: data.scope || existing.scope
  };
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(updated, null, 2), 'utf8');
  return updated.access_token;
}

export async function exchangeCodeForTokens(code, redirectUri, client) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: client.client_id,
      client_secret: client.client_secret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
    })
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`Erro ao trocar código por tokens: ${JSON.stringify(data)}`);
  }

  const tokenPayload = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + (data.expires_in || 3600) * 1000,
    token_type: data.token_type,
    scope: data.scope
  };

  fs.mkdirSync(path.dirname(TOKENS_FILE), { recursive: true });
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokenPayload, null, 2), 'utf8');
  return tokenPayload.access_token;
}

export async function authorizeInteractive(client) {
  const PORT = 8911;
  const redirectUri = `http://localhost:${PORT}`;

  const authUrl = new URL(client.auth_uri || 'https://accounts.google.com/o/oauth2/auth');
  authUrl.searchParams.set('client_id', client.client_id);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', SCOPES.join(' '));
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');

  console.log('\n======================================================');
  console.log('🔑 AUTORIZAÇÃO DO GOOGLE ADSENSE NECESSÁRIA');
  console.log('======================================================');
  console.log('Abra o link abaixo no seu navegador para autorizar:');
  console.log(`\n\x1b[36m${authUrl.toString()}\x1b[0m\n`);
  console.log('Aguardando retorno da autorização na porta 8911 (ou cole o código)...');

  return new Promise((resolve, reject) => {
    let resolved = false;

    const server = http.createServer(async (req, res) => {
      try {
        const parsed = new URL(req.url, `http://localhost:${PORT}`);
        const code = parsed.searchParams.get('code');
        const error = parsed.searchParams.get('error');

        if (error) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`<h1>Erro na autorização: ${error}</h1><p>Pode fechar esta janela.</p>`);
          if (!resolved) {
            resolved = true;
            server.close();
            reject(new Error(`Autorização rejeitada: ${error}`));
          }
          return;
        }

        if (code) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<h1>✅ Autorização concluída com sucesso!</h1><p>Você pode fechar esta aba e voltar para o terminal do Applin.</p>');
          if (!resolved) {
            resolved = true;
            server.close();
            console.log('Código OAuth recebido com sucesso via navegador!');
            const token = await exchangeCodeForTokens(code, redirectUri, client);
            resolve(token);
          }
        }
      } catch (err) {
        if (!resolved) {
          resolved = true;
          server.close();
          reject(err);
        }
      }
    });

    server.listen(PORT, () => {
      // Servidor escutando
    });

    // Suporte a colar código manual no terminal se necessário
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question('Caso o navegador não redirecione automaticamente, cole o código ou URL de retorno aqui (ou aguarde): ', async (answer) => {
      if (resolved || !answer.trim()) return;
      try {
        let code = answer.trim();
        if (code.includes('code=')) {
          const match = code.match(/code=([^&]+)/);
          if (match) code = decodeURIComponent(match[1]);
        }
        resolved = true;
        server.close();
        rl.close();
        const token = await exchangeCodeForTokens(code, redirectUri, client);
        resolve(token);
      } catch (err) {
        reject(err);
      }
    });
  });
}

export async function getValidAccessToken() {
  const client = loadClientConfig();

  if (fs.existsSync(TOKENS_FILE)) {
    try {
      const tokens = JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf8'));
      const now = Date.now();
      // Se ainda for válido com margem de 60s
      if (tokens.access_token && tokens.expires_at && now < (tokens.expires_at - 60000)) {
        return tokens.access_token;
      }
      if (tokens.refresh_token) {
        console.log('🔄 Renovando token de acesso do AdSense via refresh_token...');
        return await refreshAccessToken(tokens.refresh_token, client);
      }
    } catch {
      // Se arquivo estiver corrompido, refaz o login interativo
    }
  }

  return await authorizeInteractive(client);
}
