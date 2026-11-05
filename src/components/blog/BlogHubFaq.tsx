import { ChevronDown } from "lucide-react";

interface BlogHubFaqProps {
  items: readonly { question: string; answer: string }[];
}

export default function BlogHubFaq({ items }: BlogHubFaqProps) {
  if (!items.length) return null;
  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-10" aria-labelledby="blog-hub-faq-title">
      <h2 id="blog-hub-faq-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Dúvidas frequentes
      </h2>
      <div className="mt-6 space-y-3.5">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 sm:p-5 shadow-xs transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 marker:hidden group-open:text-emerald-800 dark:group-open:text-emerald-400">
              <span>{item.question}</span>
              <ChevronDown className="h-5 w-5 shrink-0 text-zinc-600 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180 group-open:text-emerald-700" aria-hidden="true" />
            </summary>
            <p className="mt-3 max-w-3xl text-base sm:text-lg leading-[1.75] text-zinc-700 dark:text-zinc-300">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
