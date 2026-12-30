"use client";

import { useRef, useState, type FormEvent } from "react";
import { Check, Printer, RotateCcw } from "lucide-react";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import ToolNextStepsCard from "../ToolNextStepsCard";
import { analyzeResume } from "@/lib/editorial/curriculo-ats/analyzeResume";
import { extractTextFromUpload, MAX_UPLOAD_BYTES } from "@/lib/editorial/curriculo-ats/parser";

const primary =
  "min-h-12 rounded-lg bg-[#0A2540] px-5 py-3 font-bold text-white hover:bg-[#13385e] disabled:opacity-60";
const secondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-400 px-4 py-2 font-semibold hover:bg-slate-50";
const field = "mt-2 block w-full rounded-lg border border-slate-400 bg-white p-3 text-base";

async function readFile(file: File) {
  if (!/\.(pdf|docx)$/i.test(file.name)) throw new Error("Escolha um arquivo PDF ou Word (.docx).");
  if (!file.size) throw new Error("O arquivo está vazio. Escolha outro arquivo ou cole o texto.");
  if (file.size > MAX_UPLOAD_BYTES)
    throw new Error("O arquivo ultrapassa 5 MB. Escolha um menor ou cole o texto.");
  try {
    return await extractTextFromUpload(file.name, new Uint8Array(await file.arrayBuffer()));
  } catch (error) {
    const message = error instanceof Error ? error.name + " " + error.message : "";
    if (/password|senha|encrypted/i.test(message)) {
      throw new Error("O documento está protegido. Abra uma cópia sem senha ou cole o texto.");
    }
    if (/escaneada|texto legível/i.test(message)) {
      throw new Error(
        "Não foi possível ler o texto. Se o documento for uma imagem, cole o texto ou escolha um arquivo com texto selecionável.",
      );
    }
    throw new Error(
      "Não foi possível abrir o arquivo. Confira se ele está íntegro, sem senha, ou cole o texto.",
    );
  }
}

export default function ResumeAnalyzer() {
  const [paste, setPaste] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeResume> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  function focusHeading() {
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    try {
      const file = form.querySelector<HTMLInputElement>('input[type="file"]')?.files?.[0];
      const job = form.querySelector<HTMLTextAreaElement>("#resume-job")?.value ?? "";
      if (!paste && !file)
        throw new Error("Selecione um arquivo ou escolha a opção de colar o texto.");
      const text =
        !paste && file
          ? await readFile(file)
          : (form.querySelector<HTMLTextAreaElement>("#resume-text")?.value ?? "");
      setResult(analyzeResume(text, job));
      form.reset();
      focusHeading();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Confira o documento e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  const tips = result?.dimensions.flatMap((d) => d.suggestions) ?? [];
  return (
    <div
      data-clarity-mask="true"
      className="ph-no-capture space-y-6 text-lg leading-relaxed text-[#0A2540] [overflow-wrap:anywhere]"
    >
      <h2
        ref={heading}
        tabIndex={-1}
        className="scroll-mt-36 font-heading text-2xl font-bold sm:text-3xl"
      >
        {result ? "Resultado da análise" : "Como você prefere incluir seu currículo?"}
      </h2>
      {!result ? (
        <form onSubmit={submit} autoComplete="off" aria-busy={busy}>
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <legend className="sr-only">Origem do currículo</legend>
            <div className="flex flex-wrap gap-2">
              {["Usar arquivo", "Colar texto"].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={paste === Boolean(i)}
                  onClick={() => {
                    setPaste(Boolean(i));
                    setError("");
                  }}
                  className={paste === Boolean(i) ? primary : secondary}
                >
                  {label}
                </button>
              ))}
            </div>
            {paste ? (
              <label className="block font-semibold" htmlFor="resume-text">
                Texto do currículo
                <textarea id="resume-text" rows={8} spellCheck={false} className={field} />
              </label>
            ) : (
              <label className="block font-semibold">
                PDF ou Word (.docx) de até 5 MB
                <input
                  type="file"
                  accept=".pdf,.docx"
                  className="mt-2 block w-full min-w-0 rounded-lg border border-dashed border-slate-400 bg-slate-50 p-3 text-base file:mr-3 file:cursor-pointer file:rounded-md file:bg-white file:px-2 file:py-3 file:font-semibold"
                />
              </label>
            )}
            <p className="border-l-4 border-[#BA2221] pl-4 text-base">
              A leitura acontece no seu navegador, sem IA ou cadastro. O currículo e a vaga ficam no
              seu dispositivo.
            </p>
            <details>
              <summary className="cursor-pointer py-2 font-semibold">
                Comparar com uma vaga (opcional)
              </summary>
              <label htmlFor="resume-job" className="block text-base">
                Cole os requisitos da vaga, sem dados pessoais. A comparação não muda a nota.
              </label>
              <textarea
                id="resume-job"
                rows={4}
                maxLength={10000}
                spellCheck={false}
                className={field}
              />
            </details>
            {error && (
              <p role="alert" className="font-semibold text-[#BA2221]">
                {error}
              </p>
            )}
            <button className={primary + " w-full sm:w-auto"} type="submit">
              {busy ? "Lendo documento…" : "Analisar meu currículo grátis"}
            </button>
          </fieldset>
        </form>
      ) : (
        <div id="resume-report" className="space-y-6">
          <div className="border-l-4 border-[#BA2221] bg-slate-50 p-5">
            <h2 className="hidden print:block font-heading text-2xl font-bold">
              Resultado da análise
            </h2>
            <p className="font-semibold">Índice de qualidade do currículo Applin</p>
            <p className="my-1 font-heading text-2xl font-bold">
              <span className="text-4xl">{result.score}</span>/100 · {result.label}
            </p>
            <p className="text-base">
              Analisamos {result.wordCount} palavras. A nota indica sinais de estrutura no texto.
              Não prevê contratação nem aprovação em sistemas de triagem (ATS).
            </p>
          </div>
          {result.beginner && (
            <p>
              Identificamos uma indicação de primeiro emprego. A experiência profissional ficou fora
              da nota.
            </p>
          )}
          {tips.length ? (
            <section>
              <h3 className="font-heading text-2xl font-bold">Por onde começar</h3>
              <ol className="mt-3 list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#BA2221]">
                {tips.map((tip, i) => (
                  <li key={tip} className="break-inside-avoid pl-1">
                    {i === 3 && <strong className="block">Outros pontos para revisar</strong>}
                    {tip}
                  </li>
                ))}
              </ol>
            </section>
          ) : (
            <p>
              Não encontramos pontos de atenção nas verificações realizadas. Confira se os dados
              estão atualizados antes de enviar.
            </p>
          )}
          <section>
            <h3 className="font-heading text-2xl font-bold">O que identificamos</h3>
            <div className="mt-2 divide-y divide-slate-200">
              {result.dimensions.map((d) => (
                <div key={d.title} className="break-inside-avoid py-3">
                  <h4 className="font-bold">
                    {d.title} · {d.observations.length} de{" "}
                    {d.observations.length + d.suggestions.length} verificações
                  </h4>
                  {d.observations.map((item) => (
                    <p key={item} className="flex gap-2 text-base">
                      <Check aria-hidden className="mt-1 size-4 shrink-0" />
                      {item}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>
          {result.comparison && (
            <section className="space-y-2 border-t pt-4">
              <h3 className="font-heading text-2xl font-bold">Comparação com a vaga</h3>
              <p>
                <strong>Termos encontrados</strong> —{" "}
                {result.comparison.matched.join(", ") || "Nenhum"}
              </p>
              <p>
                <strong>Termos não identificados</strong> —{" "}
                {result.comparison.unmatched.join(", ") || "Nenhum"}
              </p>
              <p className="text-base">
                Comparamos palavras inteiras, sem avaliar sinônimos ou o sentido das frases. Inclua
                somente conhecimentos e experiências reais.
              </p>
            </section>
          )}
          <details className="text-base">
            <summary className="cursor-pointer py-2 font-bold">Como calculamos a nota</summary>
            <p>
              Cada item tem o mesmo valor dentro do seu grupo. Multiplicamos a proporção de itens
              identificados pelo peso de cada grupo e dividimos a soma pelo total dos pesos
              aplicáveis. Arredondamos o resultado para uma escala de 0 a 100.
            </p>
            <ul>
              {result.dimensions.map((d) => (
                <li key={d.title}>
                  {d.title} · peso {d.weight}
                </li>
              ))}
            </ul>
            <p>
              A leitura usa regras de texto. Pode deixar de reconhecer outras formas de escrever a
              mesma informação e não avalia o desenho da página.
            </p>
          </details>
          <div className="flex flex-wrap gap-3 print:hidden">
            <button className={secondary} onClick={() => window.print()}>
              <Printer size={18} aria-hidden />
              Imprimir ou salvar em PDF
            </button>
            <button
              className={secondary}
              onClick={() => {
                setResult(null);
                setPaste(false);
                focusHeading();
              }}
            >
              <RotateCcw size={18} aria-hidden />
              Analisar outro currículo
            </button>
          </div>
          <div className="print:hidden">
            <ToolNextStepsCard toolSlug="analisador-curriculo" />
            <LeadCaptureCard
              variant="quick_alert"
              mode="updates"
              layout="inline"
              sourcePageType="tool"
              sourceSlug="analisador-curriculo"
              leadIntent="tools_updates"
              title="Quer receber dicas de currículo e entrevista?"
              description="Inscreva-se para receber dicas de carreira e novidades das ferramentas por e-mail. É opcional. Seu currículo e sua nota ficam fora do cadastro."
            />
          </div>
        </div>
      )}
    </div>
  );
}
