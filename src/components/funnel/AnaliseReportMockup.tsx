export default function AnaliseReportMockup() {
  return (
    <section
      aria-labelledby="exemplo"
      className="bg-[#edf3f7] px-5 py-14 sm:px-8 lg:py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-[#BA2221]">
            Exemplo de revisão
          </p>
          <h2
            id="exemplo"
            className="mt-4 text-3xl font-bold text-[#0A2540] sm:text-4xl"
          >
            Como descrever melhor uma experiência?
          </h2>
          <p className="mt-4 leading-relaxed sm:text-lg">
            Imagine uma vaga de assistente de vendas que pede experiência com
            Excel. Se você já usava o programa, conte em qual tarefa e com que
            frequência.
          </p>
        </div>
        <figure className="border-l-4 border-[#BA2221] bg-white p-6 sm:p-10">
          <figcaption className="border-b border-slate-300 pb-4 text-xl font-bold">
            Experiência profissional
          </figcaption>
          <p className="mt-5 text-base font-bold">Antes</p>
          <blockquote className="mt-1 font-heading text-xl">
            “Responsável pelo atendimento ao cliente.”
          </blockquote>
          <p className="mt-6 text-base font-bold text-[#BA2221]">Depois</p>
          <blockquote className="mt-1 font-heading text-xl leading-relaxed sm:text-2xl">
            “Atendia clientes por telefone e{" "}
            <em className="underline decoration-[#BA2221] underline-offset-4">
              registrava os pedidos no Excel
            </em>{" "}
            todos os dias.”
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
