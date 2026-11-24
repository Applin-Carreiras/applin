import Link from "next/link";
import { ArrowRight, MessageSquareText } from "lucide-react";
import WhatsAppMessageCopyBox from "@/components/editorial/WhatsAppMessageCopyBox";

const FEATURED_WHATSAPP_MESSAGE = `Olá, [Nome do Recrutador ou Empresa]! 

Me chamo [Seu Nome] e me candidatei à vaga de [Nome do Cargo]. Tenho experiência prática comprovada, disponibilidade de horário e residência próxima ao local.

Enviei meu currículo em formato PDF pelo canal oficial da vaga e fico à disposição para esclarecer qualquer dúvida ou realizar uma entrevista presencial. 

Obrigado pela oportunidade!`;

export default function WhatsAppFeaturedSection() {
  return (
    <section
      id="mensagens-prontas-whatsapp"
      aria-labelledby="whatsapp-featured-heading"
      className="scroll-mt-20 my-12 sm:my-16 rounded-2xl border border-emerald-600/25 bg-emerald-50/20 p-6 sm:p-8 dark:border-emerald-500/20 dark:bg-emerald-950/10"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500">
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
              Modelo Pronto para Copiar
            </span>
          </div>

          <h2
            id="whatsapp-featured-heading"
            className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            Como Enviar Mensagem para o Recrutador no WhatsApp
          </h2>

          <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Nunca envie apenas <em>&quot;Oi&quot;</em> ou um arquivo sem texto. Copie o modelo abaixo, substitua os campos entre colchetes com os seus dados e envie na conversa.
          </p>
        </div>

        <Link
          href="/blog/como-enviar-curriculo-pelo-whatsapp"
          className="group inline-flex items-center gap-1.5 self-start rounded-xl border border-emerald-600/30 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-800 shadow-2xs transition-colors hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-zinc-800 shrink-0"
        >
          <span>Ler guia completo de WhatsApp</span>
          <ArrowRight className="h-4 w-4 text-emerald-600 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>

      <WhatsAppMessageCopyBox
        title="Mensagem Curta de Confirmação de Candidatura"
        roleContext="Modelo para enviar após submeter currículo"
        messageText={FEATURED_WHATSAPP_MESSAGE}
        instructions="Clique no botão abaixo para copiar a mensagem completa para a sua área de transferência. Depois, cole na conversa do WhatsApp."
        className="my-3 bg-white/80 dark:bg-zinc-900/80"
      />
    </section>
  );
}
