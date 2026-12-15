import Link from "next/link";
import { SEGURO_DESEMPREGO_TABLE } from "@/lib/editorial/seguroDesemprego";

function formatBrl(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

interface ToolSeoContentProps {
  toolSlug: string;
}

export default function ToolSeoContent({ toolSlug }: ToolSeoContentProps) {
  if (toolSlug === "calculadora-rescisao-clt") {
    return (
      <section
        aria-labelledby="tabela-rescisao-2026-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-4"
      >
        <h2
          id="tabela-rescisao-2026-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
        >
          Comparativo de Verbas por Tipo de Demissão (CLT 2026/2027)
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Confira o que você recebe em cada modalidade considerando o salário mínimo de{" "}
          <strong>R$ 1.621,00</strong>, teto do INSS de <strong>R$ 8.475,55</strong> e faixas do
          Seguro-Desemprego entre <strong>{formatBrl(SEGURO_DESEMPREGO_TABLE.piso)}</strong> e{" "}
          <strong>{formatBrl(SEGURO_DESEMPREGO_TABLE.teto)}</strong>. Para entender cada verba e
          conferir prazos de pagamento no TRCT, leia o{" "}
          <Link
            href="/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            guia completo de cálculo de rescisão trabalhista CLT
          </Link>
          .
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Modalidade</th>
                <th className="py-2.5 px-3 font-bold">Aviso Prévio</th>
                <th className="py-2.5 px-3 font-bold">Multa FGTS</th>
                <th className="py-2.5 px-3 font-bold">Seguro-Desemprego</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">Sem justa causa</td>
                <td className="py-2.5 px-3">Sim (30 + 3 dias/ano)</td>
                <td className="py-2.5 px-3">40% sobre saldo</td>
                <td className="py-2.5 px-3">Sim (conforme carência)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Pedido de demissão</td>
                <td className="py-2.5 px-3">Cumpre ou desconta</td>
                <td className="py-2.5 px-3">Não recebe</td>
                <td className="py-2.5 px-3">Não tem direito</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Acordo trabalhista (Art. 484-A)</td>
                <td className="py-2.5 px-3">50% se indenizado</td>
                <td className="py-2.5 px-3">20% sobre saldo</td>
                <td className="py-2.5 px-3">Não tem direito</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Justa causa</td>
                <td className="py-2.5 px-3">Não recebe</td>
                <td className="py-2.5 px-3">Não recebe</td>
                <td className="py-2.5 px-3">Não tem direito</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          <strong>Exemplo numérico rápido:</strong> Em uma demissão sem justa causa com salário de{" "}
          <strong>R$ 2.500,00</strong>, 15 dias trabalhados no mês, 1 ano de casa e aviso indenizado
          (33 dias): saldo de salário de R$ 1.250,00 + aviso de R$ 2.750,00 + 13º proporcional (1/12)
          e férias proporcionais com 1/3, além de saque do FGTS com multa de 40%. Se você foi
          demitido sem justa causa, simule também quantas parcelas recebe na{" "}
          <Link
            href="/ferramentas/calculadora-seguro-desemprego"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            Calculadora de Seguro-Desemprego grátis
          </Link>
          .
        </p>
      </section>
    );
  }

  if (toolSlug === "calculadora-salario-liquido-clt") {
    return (
      <section
        aria-labelledby="tabela-salario-2026-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-5"
      >
        <h2
          id="tabela-salario-2026-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
        >
          Tabela Oficial de INSS e Regras do IRPF Aplicadas (2026/2027)
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          O cálculo aplica as alíquotas progressivas oficiais do INSS (Portaria MPS/MF nº 13/2026),
          do salário mínimo de <strong>R$ 1.621,00</strong> até o teto de{" "}
          <strong>R$ 8.475,55</strong> (contribuição máxima de <strong>R$ 988,09</strong>), e a
          regra da Lei nº 15.270/2025 com <strong>isenção total do IRPF até R$ 5.000,00</strong> e
          redutor gradual até <strong>R$ 7.350,00</strong>. Para ver exemplos faixa por faixa,
          acesse nosso guia completo da{" "}
          <Link
            href="/blog/tabela-inss-2027-faixas-aliquotas-calcular"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            tabela do INSS com faixas e alíquotas progressivas
          </Link>
          .
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Faixa Salarial (INSS)</th>
                <th className="py-2.5 px-3 font-bold">Salário de Contribuição</th>
                <th className="py-2.5 px-3 font-bold">Alíquota Progressiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">1ª faixa</td>
                <td className="py-2.5 px-3">Até R$ 1.621,00</td>
                <td className="py-2.5 px-3">7,5%</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">2ª faixa</td>
                <td className="py-2.5 px-3">De R$ 1.621,01 até R$ 2.902,84</td>
                <td className="py-2.5 px-3">9,0%</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">3ª faixa</td>
                <td className="py-2.5 px-3">De R$ 2.902,85 até R$ 4.354,27</td>
                <td className="py-2.5 px-3">12,0%</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">4ª faixa (teto R$ 988,09)</td>
                <td className="py-2.5 px-3">De R$ 4.354,28 até R$ 8.475,55</td>
                <td className="py-2.5 px-3">14,0%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Faixa de Renda Bruta (IRPF — Lei 15.270/2025)</th>
                <th className="py-2.5 px-3 font-bold">Regra Aplicada no Holerite</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">Até R$ 5.000,00</td>
                <td className="py-2.5 px-3">Isenção total de Imposto de Renda retido na fonte (R$ 0,00)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">De R$ 5.000,01 até R$ 7.350,00</td>
                <td className="py-2.5 px-3">Redutor progressivo aplicado sobre o imposto calculado</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Acima de R$ 7.350,00</td>
                <td className="py-2.5 px-3">Tabela progressiva padrão (com comparação automática entre dedução legal e simplificada)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          <strong>Memória de cálculo (exemplo de R$ 3.500,00 brutos, sem dependentes):</strong>{" "}
          primeiro aplica-se o desconto progressivo do INSS por faixa salarial (aproximadamente R$
          304,13); sobre a base restante, aplica-se a regra da Lei nº 15.270/2025 (resultando em{" "}
          <strong>R$ 0,00 de IRPF</strong> abaixo de R$ 5.000,00). O salário líquido final fica em
          torno de <strong>R$ 3.195,87</strong>.
        </p>
      </section>
    );
  }

  if (toolSlug === "calculadora-seguro-desemprego") {
    return (
      <section
        aria-labelledby="tabela-seguro-desemprego-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-5"
      >
        <h2
          id="tabela-seguro-desemprego-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
        >
          Tabela Oficial de Cálculo e Parcelas do Seguro-Desemprego (MTE/CODEFAT)
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          O valor da parcela é calculado sobre a média dos 3 últimos salários brutos anteriores à
          demissão sem justa causa, respeitando o piso de{" "}
          <strong>{formatBrl(SEGURO_DESEMPREGO_TABLE.piso)}</strong> e o teto de{" "}
          <strong>{formatBrl(SEGURO_DESEMPREGO_TABLE.teto)}</strong>. Para ver o passo a passo de
          solicitação na Carteira de Trabalho Digital e prazos, consulte o guia{" "}
          <Link
            href="/blog/seguro-desemprego-2027-regras-valores-como-pedir"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            Seguro-Desemprego: regras, valores e como pedir pelo celular
          </Link>
          .
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Média dos 3 Últimos Salários</th>
                <th className="py-2.5 px-3 font-bold">Fórmula Oficial da Parcela</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">
                  Até {formatBrl(SEGURO_DESEMPREGO_TABLE.faixa1Limite)}
                </td>
                <td className="py-2.5 px-3">
                  Multiplica-se a média por 0,80 (80%), com piso mínimo de{" "}
                  {formatBrl(SEGURO_DESEMPREGO_TABLE.piso)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">
                  De {formatBrl(SEGURO_DESEMPREGO_TABLE.faixa1Limite + 0.01)} até{" "}
                  {formatBrl(SEGURO_DESEMPREGO_TABLE.faixa2Limite)}
                </td>
                <td className="py-2.5 px-3">
                  O que exceder {formatBrl(SEGURO_DESEMPREGO_TABLE.faixa1Limite)} multiplica-se por
                  0,50 (50%) e soma-se a {formatBrl(SEGURO_DESEMPREGO_TABLE.faixa2Base)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">
                  Acima de {formatBrl(SEGURO_DESEMPREGO_TABLE.faixa2Limite)}
                </td>
                <td className="py-2.5 px-3">
                  Valor fixo invariável no teto de {formatBrl(SEGURO_DESEMPREGO_TABLE.teto)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Solicitação</th>
                <th className="py-2.5 px-3 font-bold">Carência Mínima</th>
                <th className="py-2.5 px-3 font-bold">Quantidade de Parcelas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">1ª solicitação</td>
                <td className="py-2.5 px-3">12 meses nos últimos 18 meses</td>
                <td className="py-2.5 px-3">4 parcelas (12–23 meses) ou 5 parcelas (24+ meses)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">2ª solicitação</td>
                <td className="py-2.5 px-3">9 meses nos últimos 12 meses</td>
                <td className="py-2.5 px-3">3 parcelas (9–11m), 4 parcelas (12–23m) ou 5 parcelas (24+m)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">3ª solicitação em diante</td>
                <td className="py-2.5 px-3">6 meses imediatamente anteriores</td>
                <td className="py-2.5 px-3">3 parcelas (6–11m), 4 parcelas (12–23m) ou 5 parcelas (24+m)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  if (toolSlug === "gerador-curriculo-ats") {
    return (
      <section
        aria-labelledby="guia-curriculo-ats-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-5"
      >
        <h2
          id="guia-curriculo-ats-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
        >
          Como Fazer Currículo ATS Grátis em 3 Passos (Sem Cadastro)
        </h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            <strong>Preencha ou importe seu currículo atual:</strong> informe dados de contato,
            objetivo, experiências e escolaridade — ou suba seu arquivo em PDF/Word para aproveitar
            o texto direto no navegador.
          </li>
          <li>
            <strong>Confira a prévia em 1 coluna limpa:</strong> revise datas, nome do cargo e
            atividades práticas sem gráficos, fotos obrigatórias ou barras de nível que confundem a
            leitura automática.
          </li>
          <li>
            <strong>Baixe em PDF ou Word (.docx) de graça:</strong> salve no celular ou computador
            com seu nome e cargo (ex.: <code>Curriculo-Joao-Auxiliar.pdf</code>), pronto para
            enviar na Gupy ou no WhatsApp.
          </li>
        </ol>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Critério</th>
                <th className="py-2.5 px-3 font-bold">Currículo ATS (1 Coluna)</th>
                <th className="py-2.5 px-3 font-bold">Modelo Gráfico / Canva (2 Colunas)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">Leitura por robôs (Gupy/Kenoby)</td>
                <td className="py-2.5 px-3">Extração fiel de cargos, datas e telefone</td>
                <td className="py-2.5 px-3">Risco de embaralhar colunas e perder palavras-chave</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Privacidade e custo</td>
                <td className="py-2.5 px-3">100% gratuito, sem cadastro e local no aparelho</td>
                <td className="py-2.5 px-3">Exige conta e muitos modelos cobram assinatura</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Envio pelo WhatsApp</td>
                <td className="py-2.5 px-3">PDF leve, nítido e com texto selecionável</td>
                <td className="py-2.5 px-3">Frequentemente salvo como imagem pesada ou borrada</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          Quer aprofundar? Veja nosso passo a passo de{" "}
          <Link
            href="/blog/como-fazer-curriculo-em-pdf-pelo-celular"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            como fazer currículo em PDF no celular
          </Link>
          , entenda{" "}
          <Link
            href="/blog/alternativa-ao-canva-para-curriculo-ats"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            o que é currículo ATS e os erros do Canva
          </Link>{" "}
          e confira{" "}
          <Link
            href="/blog/como-passar-na-gupy-dicas-curriculo"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            5 dicas práticas para melhorar sua aderência na Gupy
          </Link>
          .
        </p>
      </section>
    );
  }

  if (toolSlug === "gerador-mensagem-whatsapp") {
    return (
      <section
        aria-labelledby="regras-whatsapp-curriculo-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-5"
      >
        <h2
          id="regras-whatsapp-curriculo-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
        >
          3 Regras para Enviar Currículo pelo WhatsApp sem Ser Ignorado
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            <strong>Nomeie o arquivo PDF corretamente:</strong> troque nomes genéricos como{" "}
            <code>documento1.pdf</code> por <code>Curriculo-Seu-Nome-Cargo.pdf</code>. Se ainda não
            tem o arquivo pronto, crie de graça no{" "}
            <Link
              href="/ferramentas/gerador-curriculo-ats"
              className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
            >
              Gerador de Currículo ATS
            </Link>
            .
          </li>
          <li>
            <strong>Escreva 3 linhas objetivas na legenda:</strong> cumprimente com educação, diga o
            nome exato da vaga e informe sua principal experiência ou disponibilidade de turno.
          </li>
          <li>
            <strong>Respeite o horário comercial:</strong> envie de segunda a sexta-feira, entre
            8h30 e 17h30, e nunca mande áudios longos ou fotos de documentos no primeiro contato.
          </li>
        </ul>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                <th className="py-2.5 px-3 font-bold">Situação da Candidatura</th>
                <th className="py-2.5 px-3 font-bold">O que Destacar na Mensagem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-semibold">Vaga anunciada (comércio, serviços, fábrica)</td>
                <td className="py-2.5 px-3">Nome da vaga, tempo de experiência na função e disponibilidade imediata</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Indicação de conhecido ou ex-colega</td>
                <td className="py-2.5 px-3">Nome completo de quem indicou logo na primeira linha + cargo pretendido</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">Acompanhamento após 4–5 dias úteis</td>
                <td className="py-2.5 px-3">Confirmação educada de recebimento do PDF e reforço de interesse na entrevista</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          Precisa de modelos completos para situações específicas (primeiro emprego, 50+, motorista
          ou sem resposta)? Acesse o guia{" "}
          <Link
            href="/blog/como-enviar-curriculo-pelo-whatsapp"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            Como enviar currículo pelo WhatsApp: 7 mensagens prontas
          </Link>
          .
        </p>
      </section>
    );
  }

  return null;
}
