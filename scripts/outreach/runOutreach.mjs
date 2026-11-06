import { OUTREACH_TARGETS } from './targets.mjs';
import { createGmailDraft, sendGmailEmail } from './gmailClient.mjs';

const mode = process.argv.includes('--send') ? 'send' : 'draft';

console.log(`\n========================================`);
console.log(`🚀 INICIANDO DISPARADOR DE OUTREACH APPLIN`);
console.log(`Modo de execução: ${mode === 'send' ? 'ENVIAR E-MAILS DIRETAMENTE' : 'CRIAR RASCUNHOS NO GMAIL (DRAFTS)'}`);
console.log(`Total de alvos mapeados: ${OUTREACH_TARGETS.length}`);
console.log(`========================================\n`);

async function run() {
  const results = [];

  for (const target of OUTREACH_TARGETS) {
    console.log(`➡️ Processando: [${target.domain}] (${target.type})`);
    console.log(`   Destinatário: ${target.contactEmail}`);
    console.log(`   Assunto: "${target.subject}"`);

    try {
      if (mode === 'send') {
        const sent = await sendGmailEmail({
          to: target.contactEmail,
          subject: target.subject,
          body: target.body
        });
        console.log(`   ✅ ENVIADO com sucesso! Message ID: ${sent.id}`);
        results.push({ ...target, status: 'Enviado', messageId: sent.id });
      } else {
        const draft = await createGmailDraft({
          to: target.contactEmail,
          subject: target.subject,
          body: target.body
        });
        console.log(`   📝 RASCUNHO CRIADO no Gmail! Draft ID: ${draft.id}`);
        results.push({ ...target, status: 'Rascunho Pronto', draftId: draft.id });
      }
    } catch (err) {
      console.error(`   ❌ ERRO ao processar [${target.domain}]:`, err.message);
      results.push({ ...target, status: 'Erro', error: err.message });
    }
    console.log('----------------------------------------');
  }

  console.log(`\n✨ Finalizado! ${results.filter(r => !r.error).length}/${OUTREACH_TARGETS.length} ações concluídas.`);
  if (mode === 'draft') {
    console.log(`👉 Abra seu Gmail (gnldburgos@gmail.com) na pasta "Rascunhos" para revisar os e-mails!`);
  }
}

run().catch(console.error);
