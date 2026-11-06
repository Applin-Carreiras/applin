import fs from 'fs';

const CREDENTIALS_PATH = 'C:/Users/GenildoBurgosBarros/.gmail-mcp/credentials.json';
const KEYS_PATH = 'C:/Users/GenildoBurgosBarros/.gmail-mcp/gcp-oauth.keys.json';

export async function getValidAccessToken() {
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    throw new Error(`Arquivo de credenciais não encontrado em ${CREDENTIALS_PATH}`);
  }
  const creds = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
  const tokens = creds.tokens || creds;

  const now = Date.now();
  // Se ainda estiver válido com margem de 60s
  if (tokens.access_token && tokens.expiry_date && now < (tokens.expiry_date - 60000)) {
    return { token: tokens.access_token, email: 'gnldburgos@gmail.com' };
  }

  // Renovar via refresh_token
  if (!fs.existsSync(KEYS_PATH)) {
    throw new Error(`Arquivo de chaves OAuth não encontrado em ${KEYS_PATH}`);
  }
  const keys = JSON.parse(fs.readFileSync(KEYS_PATH, 'utf8'));
  const client = keys.installed || keys.web;

  console.log('Renovando token de acesso do Gmail...');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: client.client_id,
      client_secret: client.client_secret,
      refresh_token: tokens.refresh_token,
      grant_type: 'refresh_token'
    })
  });

  const refreshed = await res.json();
  if (!refreshed.access_token) {
    throw new Error('Falha ao renovar token OAuth: ' + JSON.stringify(refreshed));
  }

  // Atualizar credentials.json
  tokens.access_token = refreshed.access_token;
  if (refreshed.expires_in) {
    tokens.expiry_date = Date.now() + (refreshed.expires_in * 1000);
  }
  fs.writeFileSync(CREDENTIALS_PATH, JSON.stringify(creds, null, 2), 'utf8');

  return { token: tokens.access_token, email: 'gnldburgos@gmail.com' };
}

export function encodeRfc822({ to, from = 'gnldburgos@gmail.com', subject, body }) {
  const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString('base64')}?=`;
  const messageParts = [
    `From: ${from}`,
    `To: ${to}`,
    `Content-Type: text/plain; charset=utf-8`,
    `MIME-Version: 1.0`,
    `Subject: ${utf8Subject}`,
    '',
    body
  ];
  return Buffer.from(messageParts.join('\r\n'))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function createGmailDraft({ to, subject, body }) {
  const { token, email } = await getValidAccessToken();
  const raw = encodeRfc822({ to, from: email, subject, body });

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: { raw }
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Erro ao criar rascunho no Gmail (${res.status}): ${err}`);
  }

  const data = await res.json();
  return data;
}

export async function sendGmailEmail({ to, subject, body }) {
  const { token, email } = await getValidAccessToken();
  const raw = encodeRfc822({ to, from: email, subject, body });

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Erro ao enviar e-mail via Gmail (${res.status}): ${err}`);
  }

  return await res.json();
}
