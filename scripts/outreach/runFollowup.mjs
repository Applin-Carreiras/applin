import { getValidAccessToken } from './gmailClient.mjs';

export const ONDA_1_TARGETS = [
  { domain: 'rhportal.com.br', email: 'contato@rhportal.com.br', type: 'broken-link' },
  { domain: 'portoenoticias.com.br', email: 'contato@portoenoticias.com.br', type: 'broken-link' },
  { domain: 'novaesperanca.pr.gov.br', email: 'ouvidoria@novaesperanca.pr.gov.br', type: 'public-agency' },
  { domain: 'quintana.sp.gov.br', email: 'ouvidoria@quintana.sp.gov.br', type: 'public-agency' },
  { domain: 'kultivi.com', email: 'contato@kultivi.com', type: 'broken-link' },
  { domain: 'estagioonline.com', email: 'contato@estagioonline.com', type: 'broken-link' },
  { domain: 'napratica.org.br', email: 'contato@institutobtg.org', type: 'broken-link' },
  { domain: 'campinas.sp.gov.br', email: 'secretaria.trabalhoerenda@campinas.sp.gov.br', type: 'public-agency' },
  { domain: 'londrina.pr.gov.br', email: 'secretaria.trabalho@londrina.pr.gov.br', type: 'public-agency' },
  { domain: 'maringa.pr.gov.br', email: 'agenciadotrabalhador@maringa.pr.gov.br', type: 'public-agency' },
  { domain: 'pucpr.br', email: 'puc.carreiras@pucpr.br', type: 'university' },
  { domain: 'santoandre.sp.gov.br', email: 'cpetr@santoandre.sp.gov.br', type: 'public-agency' },
  { domain: 'sjc.sp.gov.br', email: 'prefeitura@sjc.sp.gov.br', type: 'public-agency' },
  { domain: 'sorocaba.sp.gov.br', email: 'captacao.vagas@sorocaba.sp.gov.br', type: 'public-agency' },
  { domain: 'santos.sp.gov.br', email: 'cpetvagas@santos.sp.gov.br', type: 'public-agency' },
  { domain: 'joinville.sc.gov.br', email: 'cepat.imo@joinville.sc.gov.br', type: 'public-agency' },
  { domain: 'unicesumar.edu.br', email: 'convenios.ead@unicesumar.edu.br', type: 'university' }
];

export const ONDA_2_TARGETS = [
  { domain: 'uberlandia.mg.gov.br', email: 'sine.uberlandia@social.mg.gov.br', type: 'public-agency' },
  { domain: 'blumenau.sc.gov.br', email: 'blumenau@sine.sc.gov.br', type: 'public-agency' },
  { domain: 'caxias.rs.gov.br', email: 'vagascaxias@fgtas.rs.gov.br', type: 'public-agency' },
  { domain: 'anhembi.br', email: 'contato@animaeducacao.com.br', type: 'university' },
  { domain: 'piracicaba.sp.gov.br', email: 'trabalho@piracicaba.sp.gov.br', type: 'public-agency' },
  { domain: 'bauru.sp.gov.br', email: 'empregabauru@bauru.sp.gov.br', type: 'public-agency' },
  { domain: 'mackenzie.br', email: 'carreiras@mackenzie.br', type: 'university' },
  { domain: 'ufpr.br', email: 'estagio@ufpr.br', type: 'university' },
  { domain: 'contagem.mg.gov.br', email: 'sine.contagem@contagem.mg.gov.br', type: 'public-agency' },
  { domain: 'atibaia.sp.gov.br', email: 'patatibaia@sde.sp.gov.br', type: 'public-agency' },
  { domain: 'ufsc.br', email: 'estagios@contato.ufsc.br', type: 'university' },
  { domain: 'unesp.br', email: 'estagio.feb@unesp.br', type: 'university' },
  { domain: 'pontagrossa.pr.gov.br', email: 'sine@pontagrossa.pr.gov.br', type: 'public-agency' },
  { domain: 'usp.br', email: 'estagiosfea@usp.br', type: 'university' },
  { domain: 'ufmg.br', email: 'estagio@prograd.ufmg.br', type: 'university' },
  { domain: 'avare.sp.gov.br', email: 'patavare@sde.sp.gov.br', type: 'public-agency' },
  { domain: 'mirassol.sp.gov.br', email: 'patmirassol@sde.sp.gov.br', type: 'public-agency' }
];

function getFollowupBody(type) {
  if (type === 'university') {
    return `Olá! Tudo bem?

Passando apenas para saber se a equipe teve a oportunidade de avaliar o estudo técnico gratuito sobre os robôs de triagem (ATS) e legibilidade de currículos que enviamos na última semana.

O material segue à inteira disposição caso queiram disponibilizá-lo como recurso complementar de orientação profissional aos alunos e formandos:
https://applin.com.br/blog/curriculo-ats-o-que-e

Um abraço e um ótimo final de semana!

Genildo Burgos
Pesquisador de Ergonomia Digital & Editor do Applin
contato@applin.com.br | https://applin.com.br`;
  }

  if (type === 'broken-link') {
    return `Olá! Tudo bem?

Passando rapidamente para checar se conseguiram avaliar a nossa sugestão de substituição do link desatualizado na matéria pelo guia prático do Applin.

Seguimos à inteira disposição caso precisem de qualquer detalhe ou adequação de formato.

Um abraço e um excelente final de semana!

Genildo Burgos
Equipe Editorial Applin
contato@applin.com.br | https://applin.com.br`;
  }

  // public-agency
  return `Olá! Tudo bem?

Passando apenas para saber se a equipe teve a oportunidade de avaliar a indicação do nosso guia gratuito de apoio ao trabalhador e recolocação, que compartilhamos na última semana.

O conteúdo segue à inteira disposição caso queiram utilizá-lo como material informativo de apoio aos munícipes atendidos no posto:
https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho

Um abraço e um excelente final de semana!

Genildo Burgos
Applin — Guias Práticos de Carreira
contato@applin.com.br | https://applin.com.br`;
}

export async function runFollowup(targets) {
  const { token, email: senderEmail } = await getValidAccessToken();
  console.log(`\n========================================`);
  console.log(`🚀 INICIANDO DISPARADOR DE FOLLOW-UP APPLIN`);
  console.log(`Total de alvos a processar: ${targets.length}`);
  console.log(`========================================\n`);

  const results = [];

  for (const t of targets) {
    console.log(`➡️ Processando Follow-up: [${t.domain}] (${t.email})`);

    try {
      // Find original sent message
      const query = `to:${t.email} from:${senderEmail}`;
      const searchRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=5`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const searchData = await searchRes.json();

      if (!searchData.messages || searchData.messages.length === 0) {
        throw new Error(`Mensagem original enviada para ${t.email} não encontrada no Gmail.`);
      }

      // Take the most recent message in the thread
      const msgId = searchData.messages[0].id;
      const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const msgData = await msgRes.json();
      const threadId = msgData.threadId;
      const headers = msgData.payload.headers || [];

      const origSubject = headers.find(h => h.name === 'Subject')?.value || 'Sugestão de material informativo Applin';
      const msgIdHeader = headers.find(h => h.name === 'Message-ID')?.value || '';

      const replySubject = origSubject.startsWith('Re:') ? origSubject : `Re: ${origSubject}`;
      const body = getFollowupBody(t.type);

      const utf8Subject = `=?utf-8?B?${Buffer.from(replySubject).toString('base64')}?=`;
      const messageParts = [
        `From: ${senderEmail}`,
        `To: ${t.email}`,
        `Subject: ${utf8Subject}`,
        msgIdHeader ? `In-Reply-To: ${msgIdHeader}` : '',
        msgIdHeader ? `References: ${msgIdHeader}` : '',
        `Content-Type: text/plain; charset=utf-8`,
        `MIME-Version: 1.0`,
        '',
        body
      ].filter(Boolean);

      const raw = Buffer.from(messageParts.join('\r\n'))
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ raw, threadId })
      });

      if (!sendRes.ok) {
        const err = await sendRes.text();
        throw new Error(`Erro ao enviar (${sendRes.status}): ${err}`);
      }

      const sent = await sendRes.json();
      console.log(`   ✅ ENVIADO com sucesso! Msg ID: ${sent.id} (Thread: ${threadId})`);
      results.push({ ...t, status: 'Follow-up 1 Enviado', msgId: sent.id, threadId });

      // Small delay between sends to respect rate limits
      await new Promise(r => setTimeout(r, 1200));

    } catch (err) {
      console.error(`   ❌ ERRO ao processar [${t.domain}]:`, err.message);
      results.push({ ...t, status: 'Erro', error: err.message });
    }
    console.log('----------------------------------------');
  }

  const successCount = results.filter(r => !r.error).length;
  console.log(`\n✨ Finalizado! ${successCount}/${targets.length} follow-ups enviados com sucesso.\n`);
  return results;
}

if (process.argv[1].endsWith('runFollowup.mjs')) {
  const waveArg = process.argv.find(arg => arg.startsWith('--wave=')) || '--wave=2';
  const wave = waveArg.includes('1') ? 1 : 2;
  const targetList = wave === 1 ? ONDA_1_TARGETS : ONDA_2_TARGETS;
  console.log(`Executando onda selecionada: Onda ${wave}`);
  runFollowup(targetList).catch(console.error);
}
