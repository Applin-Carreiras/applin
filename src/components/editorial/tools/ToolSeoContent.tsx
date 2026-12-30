import Link from "next/link";
import { SEGURO_DESEMPREGO_TABLE } from "@/lib/editorial/seguroDesemprego";
import {
  PIS_PASEP_2027_CONFIG,
  getTabelaProporcionalPisPasep,
} from "@/lib/editorial/pisPasep";
import { getTabelaDivisoresExemplo } from "@/lib/editorial/escala6x1";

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
  if (toolSlug === "analisador-curriculo") {
    return (
      <section aria-labelledby="revisar-curriculo" className="space-y-3 text-lg leading-relaxed text-slate-700">
        <h2 id="revisar-curriculo" className="font-heading text-2xl font-bold text-[#0A2540]">
          Como usar a análise antes de enviar seu currículo
        </h2>
        <p>
          Comece pelo contato. Mesmo que a ferramenta encontre seu telefone e e-mail, confira se
          estão atualizados. Se um item não aparecer na leitura, veja se o texto ficou dentro de
          uma imagem ou se as palavras se misturaram na hora de salvar o PDF.
        </p>
        <p>
          Depois, leia uma experiência em voz alta. Em vez de escrever apenas “serviços gerais”,
          descreva uma tarefa que você fazia, como “limpeza de salas e reposição de materiais”.
          Se busca o primeiro emprego, você pode destacar cursos, projetos escolares ou trabalho voluntário.
        </p>
      </section>
    );
  }
  if (toolSlug === "calculadora-rescisao-clt") {
    return (
      <section
        aria-labelledby="tabela-rescisao-2026-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-4"
      >
        <h2
          id="tabela-rescisao-2026-heading"
          className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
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
          className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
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
          className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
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
        className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-5"
      >
        <h2
          id="guia-curriculo-ats-heading"
          className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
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
                <td className="py-2.5 px-3 font-semibold">Leitura por robôs (Gupy e outros sistemas)</td>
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
          className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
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

  if (toolSlug === "calculadora-pis-pasep") {
    return (
      <section
        aria-labelledby="pis-pasep-2027-ssr-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-8"
      >
        <div className="space-y-3">
          <h2
            id="pis-pasep-2027-ssr-heading"
            className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
          >
            Quem tem direito ao PIS/PASEP 2027 e como o valor é calculado?
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            Têm direito ao <strong>Abono Salarial PIS/PASEP 2027</strong> os trabalhadores
            cadastrados há pelo menos <strong>5 anos</strong> que exerceram atividade remunerada com
            carteira assinada por no mínimo <strong>30 dias</strong> no ano-base (
            <strong>{PIS_PASEP_2027_CONFIG.anoBase}</strong>) para empregador pessoa jurídica, com
            remuneração média mensal dentro do teto vigente (
            <strong>{formatBrl(PIS_PASEP_2027_CONFIG.tetoMediaSalarialMensal)}</strong>). O valor
            corresponde a <strong>1/12 do salário mínimo vigente (R$ 1.621,00)</strong> multiplicado
            pelos meses trabalhados no ano-base, seguindo o calendário unificado por mês de
            nascimento.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0A2540]">
            Tabela de valores do PIS/PASEP 2027 por meses trabalhados
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                  <th className="py-2.5 px-3.5 font-bold">Meses Trabalhados</th>
                  <th className="py-2.5 px-3.5 font-bold">Proporção</th>
                  <th className="py-2.5 px-3.5 font-bold">Valor do Abono (Base R$ 1.621)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {getTabelaProporcionalPisPasep().map((row) => (
                  <tr
                    key={row.meses}
                    className={row.meses === 12 ? "bg-emerald-50/40 font-semibold" : ""}
                  >
                    <td className="py-2 px-3.5 text-slate-900">
                      {row.meses} {row.meses === 1 ? "mês" : "meses"}
                    </td>
                    <td className="py-2 px-3.5">{row.proporcao}</td>
                    <td className="py-2 px-3.5 font-semibold text-[#0A2540]">
                      {formatBrl(row.valor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0A2540]">
            Calendário previsto do PIS/PASEP 2027 por mês de nascimento
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                  <th className="py-2.5 px-3.5 font-bold">Mês de Nascimento</th>
                  <th className="py-2.5 px-3.5 font-bold">Liberação Prevista (PIS e PASEP)</th>
                  <th className="py-2.5 px-3.5 font-bold">Prazo Limite para Saque</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {PIS_PASEP_2027_CONFIG.calendarioPorNascimento.map((item) => (
                  <tr key={item.mes}>
                    <td className="py-2 px-3.5 font-medium text-slate-900">{item.nomeMes}</td>
                    <td className="py-2 px-3.5 font-semibold text-emerald-800">
                      {item.dataLiberacao}
                    </td>
                    <td className="py-2 px-3.5 text-slate-600">
                      {PIS_PASEP_2027_CONFIG.prazoFinalSaque}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          Quer conferir o prazo de saque do ciclo anterior e o passo a passo na Carteira de Trabalho
          Digital? Veja nosso guia sobre{" "}
          <Link
            href="/noticias/direitos-e-dinheiro/abono-salarial-pis-pasep-2026-prazo-saque-dezembro"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            Abono Salarial PIS/PASEP: prazos e consulta oficial
          </Link>
          .
        </p>
      </section>
    );
  }

  if (toolSlug === "simulador-clt-x-mei") {
    return (
      <section
        aria-labelledby="clt-mei-2027-ssr-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-6"
      >
        <div className="space-y-3">
          <h2
            id="clt-mei-2027-ssr-heading"
            className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
          >
            CLT ou MEI em 2027: por que o valor mensal engana na comparação?
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            Na faixa salarial entre <strong>R$ 1.621,00 e R$ 5.000,00</strong>, trabalhar como{" "}
            <strong>MEI</strong> costuma deixar mais dinheiro livre na conta durante o mês porque
            não há desconto progressivo de INSS (7,5% a 14%) e o{" "}
            <strong>IRPF está zerado até R$ 5.000,00</strong> pela Lei nº 15.270/2025. No entanto,
            no acumulado de 12 meses, a <strong>CLT</strong> costuma superar propostas MEI de mesmo
            valor bruto ao somar{" "}
            <strong>13º salário, adicional de 1/3 de férias e depósitos mensais de 8% no FGTS</strong>
            .
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0A2540]">
            Comparativo direto: CLT vs. MEI (Regras 2026/2027)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                  <th className="py-2.5 px-3.5 font-bold">Critério</th>
                  <th className="py-2.5 px-3.5 font-bold">Regime CLT</th>
                  <th className="py-2.5 px-3.5 font-bold">Regime MEI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-900">
                    Desconto / Imposto Mensal
                  </td>
                  <td className="py-2.5 px-3.5">
                    INSS progressivo (7,5% a 14%) + IRPF isento até R$ 5.000
                  </td>
                  <td className="py-2.5 px-3.5">
                    DAS fixo: R$ 82,05 (Comércio), R$ 86,05 (Serviços) ou R$ 87,05 (Ambos)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-900">13º Salário</td>
                  <td className="py-2.5 px-3.5 font-semibold text-emerald-700">
                    Sim (1 salário extra/ano)
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-500">Não possui</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-900">
                    Férias Remuneradas + 1/3
                  </td>
                  <td className="py-2.5 px-3.5 font-semibold text-emerald-700">
                    Sim (30 dias + adicional de 1/3)
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-500">
                    Não remunerado (dias parados reduzem faturamento)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-900">
                    FGTS e Multa Rescisória
                  </td>
                  <td className="py-2.5 px-3.5 font-semibold text-emerald-700">
                    8% ao mês + 40% na demissão sem justa causa
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-500">Não possui</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-900">Seguro-Desemprego</td>
                  <td className="py-2.5 px-3.5 font-semibold text-emerald-700">
                    Sim (3 a 5 parcelas conforme tempo)
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-500">Não possui</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-900">Aposentadoria INSS</td>
                  <td className="py-2.5 px-3.5">
                    Proporcional à média salarial (idade e tempo)
                  </td>
                  <td className="py-2.5 px-3.5">
                    1 salário mínimo por idade (com guia básica de 5%)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          Vai formalizar sua atividade? Confira o passo a passo seguro em{" "}
          <Link
            href="/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            Como abrir MEI gratuito no Gov.br sem cair em golpes
          </Link>
          .
        </p>
      </section>
    );
  }

  if (toolSlug === "simulador-escala-6x1") {
    return (
      <section
        aria-labelledby="escala-6x1-ssr-heading"
        className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-6"
      >
        <div className="space-y-3">
          <h2
            id="escala-6x1-ssr-heading"
            className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
          >
            Como funciona o cálculo da hora na escala 6x1 e na transição para 40h
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            Na <strong>escala 6x1 (44 horas semanais)</strong>, a legislação trabalhista brasileira
            utiliza o <strong>divisor mensal 220</strong> para encontrar o valor da hora normal do
            trabalhador CLT. Caso a jornada seja reduzida para{" "}
            <strong>42h semanais (divisor 210)</strong> ou para a{" "}
            <strong>escala 5x2 de 40h semanais (divisor 200)</strong> sem redução salarial, o valor
            de cada hora trabalhada e de cada hora extra sobe automaticamente em{" "}
            <strong>4,76%</strong> e <strong>10%</strong>, respectivamente.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0A2540]">
            Comparativo de divisores CLT (exemplo no Salário Mínimo de R$ 1.621,00)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                  <th className="py-2.5 px-3.5 font-bold">Jornada Semanal</th>
                  <th className="py-2.5 px-3.5 font-bold">Divisor CLT</th>
                  <th className="py-2.5 px-3.5 font-bold">Hora Normal</th>
                  <th className="py-2.5 px-3.5 font-bold">Hora Extra 50%</th>
                  <th className="py-2.5 px-3.5 font-bold">Ganho vs. 6x1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {getTabelaDivisoresExemplo(1621).map((row) => (
                  <tr
                    key={row.divisor}
                    className={row.divisor === 200 ? "bg-emerald-50/40" : ""}
                  >
                    <td className="py-2.5 px-3.5 font-semibold text-slate-900">
                      {row.jornadaLabel}
                    </td>
                    <td className="py-2.5 px-3.5">{row.divisor}</td>
                    <td className="py-2.5 px-3.5 font-semibold text-[#0A2540]">
                      {formatBrl(row.horaNormal)}
                    </td>
                    <td className="py-2.5 px-3.5">{formatBrl(row.horaExtra50)}</td>
                    <td className="py-2.5 px-3.5 font-semibold text-emerald-700">
                      {row.divisor === 220
                        ? "Base atual"
                        : `+${row.ganhoVs6x1Pct.toFixed(2).replace(".", ",")}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          Quer entender folgas semanais, intervalos obrigatórios e limites legais de jornada? Leia o
          guia completo{" "}
          <Link
            href="/blog/escala-6x1-jornada-clt-2027-direitos"
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/50 underline-offset-2 hover:text-[#BA2221]"
          >
            Escala 6x1 e Jornada CLT 2027: 5 direitos que você precisa conferir
          </Link>
          .
        </p>
      </section>
    );
  }

  return null;
}
