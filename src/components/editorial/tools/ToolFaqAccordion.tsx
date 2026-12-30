import React from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const TOOL_FAQS: Record<string, { title: string; items: FaqItem[] }> = {
  'calculadora-seguro-desemprego': {
    title: 'Dúvidas Frequentes sobre Seguro-Desemprego',
    items: [
      {
        question: 'Quantos meses preciso ter trabalhado para receber o Seguro-Desemprego?',
        answer:
          'Pela Lei nº 7.998/1990, na 1ª solicitação é preciso ter pelo menos 12 meses de carteira assinada nos últimos 18 meses; na 2ª solicitação, 9 meses nos últimos 12 meses; e a partir da 3ª solicitação, 6 meses imediatamente anteriores à demissão.',
      },
      {
        question: 'Quem pede demissão ou faz acordo (Art. 484-A) tem direito ao Seguro-Desemprego?',
        answer:
          'Não. O Seguro-Desemprego é liberado apenas na demissão sem justa causa pelo empregador (ou rescisão indireta). No pedido de demissão, justa causa ou demissão por acordo, o benefício não é pago.',
      },
      {
        question: 'Qual é o prazo para pedir o Seguro-Desemprego pelo aplicativo?',
        answer:
          'O trabalhador formal tem de 7 a 120 dias corridos após a data da demissão para solicitar o benefício gratuitamente pelo aplicativo Carteira de Trabalho Digital ou pelo portal Gov.br.',
      },
      {
        question: 'O valor da parcela pode ser menor que o salário mínimo?',
        answer:
          'Não. Por lei, nenhuma parcela do Seguro-Desemprego pode ficar abaixo do salário mínimo vigente, mesmo que 80% da média salarial dê um valor inferior.',
      },
    ],
  },
  'calculadora-rescisao-clt': {
    title: 'Dúvidas Frequentes sobre Rescisão Trabalhista',
    items: [
      {
        question: 'O que é aviso prévio indenizado e trabalhado?',
        answer:
          'No aviso prévio trabalhado, o colaborador continua exercendo suas funções por 30 dias (com direito a sair 2 horas mais cedo por dia ou faltar 7 dias corridos). No aviso indenizado, o desligamento é imediato e a empresa paga o valor do salário correspondente no termo de rescisão.',
      },
      {
        question: 'Como funciona a Lei do Aviso Prévio Proporcional (Lei 12.506/2011)?',
        answer:
          'A cada ano completo de trabalho na mesma empresa, o trabalhador ganha 3 dias a mais de aviso prévio indenizado, além dos 30 dias básicos, até o limite máximo de 90 dias (para quem tem 20 anos ou mais de casa).',
      },
      {
        question: 'Quem tem direito à multa de 40% do FGTS?',
        answer:
          'A multa rescisória de 40% sobre o saldo total depositado pela empresa no FGTS é devida nas demissões sem justa causa realizadas pelo empregador. Em caso de acordo consensual (Art. 484-A da CLT), a multa é de 20%. No pedido de demissão ou demissão por justa causa, não há multa rescisória nem saque do FGTS.',
      },
      {
        question: 'Qual é o prazo legal para a empresa pagar a rescisão?',
        answer:
          'Conforme o Artigo 477 da CLT, a empresa tem até 10 dias corridos contados a partir do término do contrato para pagar todas as verbas rescisórias e entregar os documentos de liberação do FGTS e Seguro-Desemprego, independentemente do tipo de aviso prévio.',
      },
    ],
  },
  'calculadora-salario-liquido-clt': {
    title: 'Dúvidas Frequentes sobre Salário Líquido e Descontos',
    items: [
      {
        question: 'Como funciona o cálculo progressivo do INSS em 2026?',
        answer:
          'O desconto do INSS não é uma porcentagem única sobre todo o salário. Ele é fatiado em faixas progressivas (7,5%, 9%, 12% e 14%). Quem ganha mais paga alíquotas maiores apenas sobre a parte do salário que ultrapassa a faixa anterior. Por isso, a alíquota efetiva final é menor que a alíquota máxima.',
      },
      {
        question: 'Quem ganha até R$ 5.000,00 paga Imposto de Renda no salário?',
        answer:
          'Não. Pela Lei nº 15.270/2025, rendimentos mensais brutos de até R$ 5.000,00 têm isenção total de IRPF retido na fonte (R$ 0,00). Para salários entre R$ 5.000,01 e R$ 7.350,00, aplica-se um redutor gradual antes da tabela progressiva padrão.',
      },
      {
        question: 'O que é a dedução simplificada do Imposto de Renda (IRRF)?',
        answer:
          'A Receita Federal permite um desconto simplificado padrão de R$ 564,80 direto na base de cálculo para quem tem poucos dependentes ou poucas despesas dedutíveis. Nossa calculadora compara automaticamente a dedução legal (dependentes) com o desconto simplificado e aplica o que for mais vantajoso para você.',
      },
      {
        question: 'A empresa pode descontar mais de 6% de Vale-Transporte?',
        answer:
          'Não. Pela Lei 7.418/85, o desconto máximo de Vale-Transporte é limitado a 6% do salário base contratual do funcionário. Se o custo real das passagens gastas no mês for menor do que 6%, a empresa só pode descontar o valor real gasto.',
      },
      {
        question: 'O FGTS é descontado do meu salário?',
        answer:
          'Não! O depósito de 8% do FGTS é uma obrigação patronal exclusiva da empresa e não pode ser deduzido do seu salário. O valor informado no contracheque serve apenas para conferência e é creditado na sua conta vinculada da Caixa.',
      },
    ],
  },
  'gerador-mensagem-whatsapp': {
    title: 'Dúvidas sobre Envio de Currículo por WhatsApp',
    items: [
      {
        question: 'O que escrever na legenda ao enviar o currículo em PDF no WhatsApp?',
        answer:
          'Use 3 linhas curtas e educadas: cumprimente pelo período do dia (Bom dia / Boa tarde), diga seu nome e o cargo exato da vaga e informe sua principal experiência ou disponibilidade de horário, avisando que o currículo em PDF segue anexo.',
      },
      {
        question: 'Qual é o melhor horário para mandar mensagem para recrutador?',
        answer:
          'O horário mais profissional e respeitoso é em dias úteis, de segunda a sexta-feira, entre 08:30 e 18:00. Evite mensagens no período noturno, fins de semana ou feriados, salvo se o próprio recrutador solicitar.',
      },
      {
        question: 'Devo enviar o currículo em PDF ou em foto?',
        answer:
          'Sempre envie em PDF! Imagens (fotos tiradas com o celular) perdem a qualidade na compressão do WhatsApp, não permitem copiar e colar o texto e não passam em sistemas de triagem das empresas. O PDF preserva a formatação e as margens originais.',
      },
      {
        question: 'O que fazer se o recrutador demorar para responder?',
        answer:
          'Aguarde pelo menos 4 a 5 dias úteis antes de enviar uma mensagem de acompanhamento (follow-up). Seja educado e confirme se as informações foram recebidas com sucesso, reiterando seu interesse na vaga sem pressionar.',
      },
    ],
  },
  'gerador-objetivo-curriculo': {
    title: 'Dúvidas sobre Objetivo Profissional no Currículo',
    items: [
      {
        question: 'Quantas linhas deve ter o objetivo profissional?',
        answer:
          'O ideal são de 2 a 3 linhas (máximo 4 linhas). O recrutador leva em média 6 a 10 segundos na triagem inicial. Um objetivo longo e cansativo é ignorado; um objetivo direto com o nome do cargo e sua principal competência ganha destaque imediato.',
      },
      {
        question: 'Posso colocar vários cargos diferentes no mesmo currículo?',
        answer:
          'Evite! Colocar cargos de áreas muito distintas (ex: "Porteiro / Balconista / Mecânico") transmite indecisão. Se você tem experiência em áreas diferentes, crie duas versões do currículo em PDF: uma direcionada para cada vaga.',
      },
      {
        question: 'O que os sistemas ATS (Gupy, Kenoby) buscam no objetivo?',
        answer:
          'Os robôs ATS buscam a correspondência exata do cargo (palavras-chave da vaga) e termos práticos da função. Evite jargões abstratos como "colaborar com o crescimento mútuo da organização" e prefira termos claros como "Atuar como Porteiro com foco em controle de acesso e interfonia".',
      },
    ],
  },
  'analisador-curriculo': {
    title: 'Dúvidas sobre a análise de currículo',
    items: [
      {
        question: 'Como analisar meu currículo gratuitamente?',
        answer: 'Escolha um PDF ou Word (.docx) de até 5 MB ou cole o texto completo. Selecione “Analisar meu currículo grátis” para ver os pontos identificados e o que revisar.',
      },
      {
        question: 'Preciso informar meu e-mail?',
        answer: 'Não. Você vê o resultado completo e pode imprimi-lo sem cadastro. Depois da análise, pode se inscrever para receber dicas por e-mail, se quiser.',
      },
      {
        question: 'Meu currículo fica armazenado no Applin?',
        answer: 'O navegador processa o arquivo e o texto da vaga no seu dispositivo. Eles não são enviados ao servidor. Para limpar a tela, selecione “Analisar outro currículo”.',
      },
      {
        question: 'Como funciona a nota do currículo?',
        answer: 'O índice vai de 0 a 100 e considera leitura do texto, contato, organização, experiência, formação e habilidades, além de clareza. Quando há indicação de primeiro emprego, a experiência profissional fica fora do cálculo.',
      },
      {
        question: 'A análise usa inteligência artificial?',
        answer: 'Não. A ferramenta procura padrões no texto, como um telefone, datas e nomes de seções. Ela pode deixar de reconhecer uma informação escrita de outra forma.',
      },
      {
        question: 'Posso analisar um currículo feito no Canva?',
        answer: 'Sim. Exporte em PDF e confira se é possível selecionar e copiar as frases na ordem correta. O analisador lê o texto, sem avaliar cores ou o desenho da página.',
      },
      {
        question: 'Por que meu PDF não pôde ser lido?',
        answer: 'Um arquivo protegido, danificado ou digitalizado como imagem pode impedir a leitura. Tente uma versão com texto selecionável ou cole o conteúdo do currículo.',
      },
      {
        question: 'Como comparar o currículo com uma vaga?',
        answer: 'Abra “Comparar com uma vaga” e cole os requisitos antes de analisar. A comparação procura termos inteiros e não altera a nota. Inclua apenas experiências que você realmente teve.',
      },
      {
        question: 'Uma nota alta garante aprovação em sistemas de triagem (ATS)?',
        answer: 'Não. A nota resume os sinais que a ferramenta encontrou no texto. Cada empresa define seus próprios critérios de seleção.',
      },
    ],
  },
  'gerador-curriculo-ats': {
    title: 'Dúvidas sobre Currículo ATS (Gupy, Kenoby e Sólides)',
    items: [
      {
        question: 'O que é um currículo compatível com ATS (Gupy, Kenoby, Sólides)?',
        answer:
          'ATS (Sistema de Rastreamento de Candidatos) é o robô usado por empresas e portais de emprego para ler currículos automaticamente. Um currículo compatível usa estrutura linear de 1 coluna, títulos de seção claros (Experiência Profissional, Formação, Habilidades) e texto selecionável sem gráficos ou barras de progresso.',
      },
      {
        question: 'Por que o PDF de 1 coluna funciona melhor que modelos do Canva?',
        answer:
          'Muitos modelos visuais com duas colunas, ícones e caixas de texto fazem o robô de triagem embaralhar a ordem das frases ou ignorar informações importantes. O formato de 1 coluna garante leitura limpa tanto pelos robôs quanto pelos recrutadores.',
      },
      {
        question: 'Posso importar um currículo pronto em PDF ou Word (.docx)?',
        answer:
          'Sim! Na primeira etapa do gerador, você pode selecionar seu arquivo .pdf, .docx, .md ou .txt. A ferramenta extrai os dados automaticamente e mostra uma tela de conferência antes de preencher os campos.',
      },
      {
        question: 'Meus dados pessoais ficam salvos em algum servidor?',
        answer:
          'Não. Todo o processo de leitura do arquivo, edição e geração do PDF ou Word acontece diretamente no seu navegador, sem cadastro e sem envio dos seus dados para terceiros.',
      },
    ],
  },
  'consulta-cbo': {
    title: 'Dúvidas Frequentes sobre a Consulta de Código CBO 2002',
    items: [
      {
        question: 'O que é o código CBO e onde ele aparece na Carteira de Trabalho?',
        answer:
          'A CBO (Classificação Brasileira de Ocupações) é a tabela oficial do Ministério do Trabalho e Emprego (MTE) que identifica cada profissão por um código de 6 dígitos (no formato XXXX-XX). Ele aparece no registro de cada contrato na Carteira de Trabalho Digital, no holerite e no eSocial.',
      },
      {
        question: 'Por que o nome do meu cargo não aparece exatamente igual na tabela CBO?',
        answer:
          'A CBO agrupa nomes populares e variações regionais sob um título oficial principal. Por isso nossa ferramenta pesquisa também nos mais de 7.700 sinônimos oficiais do MTE — por exemplo, ao digitar "auxiliar de limpeza", o sistema localiza automaticamente o código 5143-20 (Faxineiro).',
      },
      {
        question: 'Preciso colocar o número do código CBO no currículo?',
        answer:
          'Na maioria das vagas comuns, não é obrigatório colocar o número da CBO no currículo — mas usar o título oficial do cargo (ou o sinônimo mais próximo do anúncio da vaga) ajuda os sistemas de seleção (como Gupy e Kenoby) a encontrar sua experiência com mais facilidade.',
      },
      {
        question: 'De onde vêm os valores de salário exibidos na consulta?',
        answer:
          'Os salários exibidos representam o salário médio e mediano de admissão com carteira assinada (CLT) nos últimos 12 meses fechados, calculados a partir dos microdados oficiais do Novo CAGED (MTE), via Base dos Dados. Os valores podem variar conforme a região, o porte da empresa e convenções coletivas.',
      },
    ],
  },
  'comparador-profissoes': {
    title: 'Dúvidas Frequentes sobre o Comparador de Profissões',
    items: [
      {
        question: 'Qual a diferença entre salário mediano e salário médio na comparação?',
        answer:
          'O salário mediano é o valor exato do meio: metade das contratações pagou acima dele e metade pagou abaixo. Ele costuma representar melhor a realidade do dia a dia do que a média, que pode ser puxada para cima por poucos salários muito altos.',
      },
      {
        question: 'O que significa a faixa salarial P25 a P75?',
        answer:
          'A faixa P25 a P75 representa aproximadamente os 50% centrais dos salários de admissão válidos registrados no Novo CAGED nos últimos 12 meses. Ela não equivale a piso salarial nem a teto salarial da categoria, mostrando apenas onde se concentra a metade intermediária das contratações formais.',
      },
      {
        question: 'Como interpretar o saldo de vagas e as contratações 45+?',
        answer:
          'O saldo é a diferença entre admissões e desligamentos CLT nos últimos 12 meses: saldo positivo indica expansão de vagas formais. Já o recorte 45+ mostra quantas contratações foram feitas para profissionais com 45 anos ou mais e qual a participação desse público na profissão.',
      },
      {
        question: 'Por que duas profissões parecidas podem ter salários bem diferentes?',
        answer:
          'Fatores como exigência de habilitação ou certificações (como CNH D/E ou NRs), jornada, piso sindical da categoria e concentração em estados com maior custo de vida influenciam diretamente o salário de admissão registrado no Novo CAGED.',
      },
    ],
  },
  'calculadora-pis-pasep': {
    title: 'Dúvidas Frequentes sobre o PIS/PASEP 2027',
    items: [
      {
        question: 'Quem tem direito ao Abono Salarial PIS/PASEP 2027?',
        answer:
          'Tem direito quem está inscrito no PIS/PASEP há pelo menos 5 anos, trabalhou com carteira assinada por no mínimo 30 dias no ano-base (2025) para empregador pessoa jurídica (empresa privada ou órgão público), recebeu média salarial dentro do teto vigente (R$ 2.765,93) e teve os dados informados corretamente no eSocial/RAIS.',
      },
      {
        question: 'Empregado doméstico ou contratado por CPF recebe PIS/PASEP?',
        answer:
          'Não. Pela Lei nº 7.998/1990, o Abono Salarial é pago apenas a trabalhadores vinculados a empregadores Pessoa Jurídica (CNPJ) que contribuem para o PIS ou PASEP. Empregados domésticos e trabalhadores contratados por Pessoa Física não entram no programa.',
      },
      {
        question: 'Como saber se recebo pela Caixa (PIS) ou pelo Banco do Brasil (PASEP)?',
        answer:
          'Trabalhadores de empresas privadas (CLT) recebem o PIS pela Caixa Econômica Federal (conta Caixa, aplicativo Caixa Tem ou casas lotéricas). Servidores públicos estatutários ou celetistas de órgãos públicos recebem o PASEP pelo Banco do Brasil (conta BB, PIX/TED via Gov.br ou agências).',
      },
      {
        question: 'Onde confirmar oficialmente se o meu abono foi liberado?',
        answer:
          'A consulta oficial gratuita é feita pelo aplicativo Carteira de Trabalho Digital (aba Benefícios → Abono Salarial), pelo portal Gov.br ou pelo telefone Alô Trabalho (158). Nunca informe senhas bancárias em sites de terceiros.',
      },
    ],
  },
  'simulador-clt-x-mei': {
    title: 'Dúvidas Frequentes sobre CLT x MEI em 2027',
    items: [
      {
        question: 'Por que o MEI parece pagar mais no mês, mas a CLT costuma ganhar no ano?',
        answer:
          'No mês isolado, o MEI desconta apenas a guia fixa do DAS (entre R$ 82,05 e R$ 87,05), enquanto a CLT desconta o INSS progressivo. Porém, ao longo de 12 meses, a CLT soma 13º salário, férias remuneradas com adicional de 1/3 e depósitos mensais de 8% no FGTS — verbas que o MEI não recebe automaticamente.',
      },
      {
        question: 'Como a isenção do IRPF até R$ 5.000 afeta a comparação CLT x MEI?',
        answer:
          'Com a Lei nº 15.270/2025 zerando o Imposto de Renda mensal para quem ganha até R$ 5.000,00 brutos (e reduzindo o imposto até R$ 7.350,00), o salário líquido da CLT subiu nessa faixa, diminuindo a diferença mensal em relação ao MEI.',
      },
      {
        question: 'O que acontece se eu faturar mais de R$ 81.000 por ano como MEI?',
        answer:
          'O limite tradicional de faturamento do MEI é de R$ 81.000,00 por ano (média de R$ 6.750,00/mês). Se ultrapassar esse teto, o empreendedor precisa migrar para Microempresa (ME) no Simples Nacional, onde a carga tributária e o custo contábil passam a ser maiores.',
      },
      {
        question: 'O DAS do MEI garante aposentadoria igual à da CLT?',
        answer:
          'A contribuição básica de 5% no DAS-MEI garante cobertura previdenciária no INSS (aposentadoria por idade, auxílio-doença e salário-maternidade) no valor de 1 salário mínimo. O MEI não tem direito a Seguro-Desemprego nem a depósitos de FGTS.',
      },
    ],
  },
  'simulador-escala-6x1': {
    title: 'Dúvidas Frequentes sobre Escala 6x1 e Hora Extra CLT',
    items: [
      {
        question: 'Por que o divisor da escala 6x1 (44h semanais) é 220 na CLT?',
        answer:
          'Na CLT, o divisor mensal é calculado multiplicando a jornada semanal por 5 semanas (44h × 5 = 220). Quando a jornada cai para 40h semanais (escala 5x2), o divisor passa a ser 200; em 36h semanais, o divisor é 180.',
      },
      {
        question: 'Se a jornada cair de 44h para 40h sem cortar o salário, minha hora sobe?',
        answer:
          'Sim. Mantendo o mesmo salário bruto mensal, dividir por 200 em vez de 220 aumenta o valor de cada hora normal — e, consequentemente, de cada hora extra — em exatos 10%. Na redução para 36h (divisor 180), o ganho por hora é de 22,22%.',
      },
      {
        question: 'Como funciona o adicional noturno com hora reduzida (52m30s)?',
        answer:
          'Pelo Art. 73 da CLT, o trabalho urbano entre 22h e 5h tem acréscimo mínimo de 20% sobre a hora normal e duração ficta reduzida de 52 minutos e 30 segundos por hora (fator 60 ÷ 52,5), o que eleva o ganho real por hora trabalhada à noite.',
      },
      {
        question: 'O que é o reflexo das horas extras no DSR (Descanso Semanal Remunerado)?',
        answer:
          'Sempre que você faz horas extras ou recebe adicional noturno, esses valores também devem refletir no seu dia de folga remunerada (DSR). A estimativa divide o total de adicionais pelos dias úteis do mês e multiplica pelos domingos e feriados do período.',
      },
    ],
  },
};

export function getToolFaqItems(toolSlug: string): FaqItem[] {
  return TOOL_FAQS[toolSlug]?.items ?? [];
}

export function ToolFaqAccordion({ toolSlug }: { toolSlug: string }) {
  const faqData = TOOL_FAQS[toolSlug];
  if (!faqData || faqData.items.length === 0) return null;

  return (
    <section className="border-t border-slate-200 pt-8">
      <div className="flex items-center gap-2.5 mb-5">
        <HelpCircle className="w-5 h-5 text-[#0A2540]" aria-hidden="true" />
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
          {faqData.title}
        </h2>
      </div>

      <div className="divide-y divide-slate-200">
        {faqData.items.map((item, index) => (
          <details key={index} className="group py-4 first:pt-0 last:pb-0" open={index === 0}>
            <summary className="flex cursor-pointer items-center justify-between rounded-md text-base sm:text-lg font-semibold text-slate-900 hover:text-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors list-none [&::-webkit-details-marker]:hidden">
              <span className="pr-4 leading-snug">{item.question}</span>
              <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform duration-200 flex-shrink-0" aria-hidden="true" />
            </summary>
            <div className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed pr-6">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export default ToolFaqAccordion;
