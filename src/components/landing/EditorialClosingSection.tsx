import Link from "next/link";
import { ChevronDown, HelpCircle, Mail } from "lucide-react";
import type { ReactNode } from "react";

export interface FaqItem {
  question: string;
  answer: ReactNode;
}

export function FaqSection({ questions = [] }: { questions?: FaqItem[] }) {
  if (!questions || questions.length === 0) return null;

  return (
    <section id="faq" className="py-20 md:py-28 bg-background" aria-labelledby="faq-main-title">
      <div className="mx-auto max-w-5xl px-4 sm:px-8 lg:px-12">
        <h2 id="faq-main-title" className="mb-12 text-center text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
          Dúvidas frequentes
        </h2>

        <div className="w-full divide-y divide-border/60 border-y border-border/60">
          {questions.map((item, index) => (
            <details key={index} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-left text-base font-semibold tracking-tight text-foreground transition-colors group-open:text-primary md:text-lg marker:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 group-open:text-primary"
                  aria-hidden="true"
                />
              </summary>
              <div className="pb-4 pt-1 text-sm font-medium leading-relaxed text-muted-foreground md:text-base">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

interface EditorialClosingSectionProps {
  faqQuestions: FaqItem[];
}

export default function EditorialClosingSection({
  faqQuestions,
}: EditorialClosingSectionProps) {
  return (
    <div className="border-t border-border/70 bg-background">
      {/* FAQ Editorial */}
      <FaqSection questions={faqQuestions} />

      {/* Bloco de Encerramento Sóbrio */}
      <section
        id="atendimento-redacao"
        aria-labelledby="atendimento-redacao-title"
        className="border-t border-border/60 bg-muted/30 py-14 sm:py-16"
      >
        <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-10">
            <h2
              id="atendimento-redacao-title"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Precisa de ajuda ou quer propor uma pauta?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Nossa redação e equipe de suporte editorial respondem dúvidas sobre os guias publicados, recebem relatos profissionais e apuram sugestões da comunidade.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                href="/ajuda"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border bg-background px-6 py-2.5 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                Central de Ajuda
              </Link>
              <Link
                href="/contato-redacao"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contato da Redação
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-border/60 pt-6 text-xs text-muted-foreground">
              <Link
                href="/quem-somos"
                className="inline-flex min-h-[44px] items-center hover:text-foreground hover:underline"
              >
                Quem Somos
              </Link>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <Link
                href="/politica-editorial"
                className="inline-flex min-h-[44px] items-center hover:text-foreground hover:underline"
              >
                Política Editorial
              </Link>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <Link
                href="/politica-de-correcoes"
                className="inline-flex min-h-[44px] items-center hover:text-foreground hover:underline"
              >
                Política de Correções
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
