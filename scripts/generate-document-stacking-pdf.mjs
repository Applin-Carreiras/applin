import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import QRCode from 'qrcode';

const rootDir = process.cwd();
const docDir = path.join(rootDir, 'documents');
if (!fs.existsSync(docDir)) {
  fs.mkdirSync(docDir, { recursive: true });
}

// 1. Carregar Logos Oficiais do Brand Kit
const darkLogoSvg = fs.readFileSync(
  path.join(rootDir, 'brand-kit-applin-carreiras', 'svg', 'applin-carreiras-dark-stacked.svg'),
  'utf8'
);
const _primaryLogoSvg = fs.readFileSync(
  path.join(rootDir, 'brand-kit-applin-carreiras', 'svg', 'applin-carreiras-primary-stacked.svg'),
  'utf8'
);

// 2. Gerar QR Code Vetorial SVG para o Portal Canônico
async function generateQrCodeSvg(url) {
  return await QRCode.toString(url, {
    type: 'svg',
    margin: 1,
    width: 140,
    color: {
      dark: '#0A2540',
      light: '#FFFFFF'
    }
  });
}

async function buildHtml() {
  const qrSvg = await generateQrCodeSvg('https://applin.com.br');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Guia Prático do Profissional 50+: Currículo ATS e Recolocação — Applin Carreiras</title>
  <meta name="description" content="Guia oficial do Applin Carreiras para profissionais 50+: formatação em coluna única para robôs de triagem ATS, superação do etarismo, resumos sem jargões e legislação trabalhista.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 210mm;
      font-family: 'Source Sans 3', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1E293B;
      background: #FFFFFF;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      line-height: 1.5;
    }

    .page {
      width: 210mm;
      height: 297mm;
      min-height: 297mm;
      max-height: 297mm;
      position: relative;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      padding: 16mm 20mm 16mm 20mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #FFFFFF;
    }

    /* CAPA */
    .page-cover {
      background: radial-gradient(circle at 10% 10%, #0F3356 0%, #0A2540 60%, #061526 100%);
      color: #FFFFFF;
      padding: 24mm 22mm 20mm 22mm;
      justify-content: space-between;
    }

    .header-running {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.5px solid #E2E8F0;
      padding-bottom: 3.5mm;
      margin-bottom: 6mm;
    }
    .header-running .brand-label {
      font-family: 'Source Serif 4', Georgia, serif;
      font-size: 11pt;
      font-weight: 700;
      color: #0A2540;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .header-running .brand-label .dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      background-color: #BA2221;
      border-radius: 1px;
    }
    .header-running .doc-title {
      font-size: 8.5pt;
      font-weight: 600;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }

    .footer-running {
      border-top: 1px solid #E2E8F0;
      padding-top: 3.5mm;
      margin-top: 4mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 8pt;
      color: #64748B;
    }
    .footer-running a {
      color: #0A2540;
      font-weight: 600;
      text-decoration: none;
    }

    /* TÍTULOS E TIPOGRAFIA */
    h1, h2, h3 {
      font-family: 'Source Serif 4', Georgia, serif;
      color: #0A2540;
      line-height: 1.25;
    }
    .page-cover h1 {
      color: #FFFFFF;
      font-size: 28pt;
      font-weight: 700;
      margin-bottom: 5mm;
      letter-spacing: -0.5px;
    }
    .page-title {
      font-size: 19pt;
      font-weight: 700;
      margin-bottom: 4mm;
      color: #0A2540;
      letter-spacing: -0.3px;
    }
    .page-subtitle {
      font-size: 10.5pt;
      color: #475569;
      margin-bottom: 5mm;
      line-height: 1.45;
    }

    .content-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4mm;
      font-size: 9.8pt;
      color: #334155;
      line-height: 1.55;
    }

    p {
      margin-bottom: 2mm;
      text-align: justify;
    }

    /* COMPONENTES EDITORIAIS */
    .badge-carmine {
      display: inline-block;
      background-color: #BA2221;
      color: #FFFFFF;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 3px 8px;
      border-radius: 3px;
      margin-bottom: 4mm;
    }

    .card-box {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-left: 4px solid #0A2540;
      border-radius: 6px;
      padding: 3.5mm 4.5mm;
      margin-bottom: 2mm;
    }
    .card-box-alert {
      background: #FEF2F2;
      border: 1px solid #FECACA;
      border-left: 4px solid #BA2221;
      border-radius: 6px;
      padding: 3.5mm 4.5mm;
      margin-bottom: 2mm;
    }
    .card-box-accent {
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-left: 4px solid #1D4ED8;
      border-radius: 6px;
      padding: 3.5mm 4.5mm;
    }

    .card-box h3, .card-box-alert h3, .card-box-accent h3 {
      font-size: 10.5pt;
      font-weight: 700;
      margin-bottom: 1.5mm;
    }
    .card-box-alert h3 { color: #991B1B; }
    .card-box-accent h3 { color: #1E40AF; }

    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm;
    }

    .stat-card {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 6px;
      padding: 3mm 4mm;
      text-align: center;
    }
    .stat-number {
      font-family: 'Source Serif 4', Georgia, serif;
      font-size: 18pt;
      font-weight: 700;
      color: #0A2540;
      line-height: 1.1;
      margin-bottom: 1mm;
    }
    .stat-label {
      font-size: 8pt;
      font-weight: 600;
      color: #64748B;
      line-height: 1.3;
    }

    ul.bullet-list {
      list-style: none;
      padding-left: 0;
      margin-top: 1mm;
      margin-bottom: 2mm;
    }
    ul.bullet-list li {
      position: relative;
      padding-left: 14px;
      margin-bottom: 2mm;
      font-size: 9.5pt;
    }
    ul.bullet-list li::before {
      content: "■";
      position: absolute;
      left: 0;
      top: 0;
      color: #BA2221;
      font-size: 6.5pt;
    }

    .link-card {
      display: block;
      background: #FFFFFF;
      border: 1.5px solid #CBD5E1;
      border-radius: 8px;
      padding: 3.5mm 4mm;
      text-decoration: none;
      color: inherit;
      transition: all 0.2s;
    }
    .link-card:hover {
      border-color: #0A2540;
      background: #F8FAFC;
    }
    .link-card-title {
      font-family: 'Source Serif 4', Georgia, serif;
      font-size: 11pt;
      font-weight: 700;
      color: #0A2540;
      margin-bottom: 1mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .link-card-url {
      font-size: 8pt;
      color: #BA2221;
      font-weight: 600;
      font-family: monospace;
      margin-bottom: 1mm;
    }
    .link-card-desc {
      font-size: 8.5pt;
      color: #475569;
      line-height: 1.35;
    }

    .quote-box {
      background: #F1F5F9;
      border-left: 3px solid #0A2540;
      padding: 2.5mm 4mm;
      font-style: italic;
      font-size: 9pt;
      color: #334155;
      margin-top: 1.5mm;
      border-radius: 0 4px 4px 0;
    }
  </style>
</head>
<body>

  <!-- ========================================== -->
  <!-- PÁGINA 1: CAPA OFICIAL (DEEP NAVY)         -->
  <!-- ========================================== -->
  <section class="page page-cover">
    <div>
      <div style="width: 140px; margin-bottom: 12mm;">
        ${darkLogoSvg}
      </div>

      <div class="badge-carmine">
        RELATÓRIO ESPECIAL & WHITEPAPER EXECUTIVO • EDIÇÃO 2026
      </div>

      <h1 style="line-height: 1.2;">
        Guia Prático de Empregabilidade e Currículo para Profissionais 50+
      </h1>

      <p style="font-size: 13.5pt; color: #CBD5E1; font-weight: 400; line-height: 1.45; max-width: 90%; margin-top: 4mm;">
        Como blindar sua trajetória contra o etarismo velado, otimizar seu documento para a leitura dos robôs de triagem (ATS) e acelerar sua recolocação com técnica, precisão e dignidade.
      </p>
    </div>

    <!-- 4 Pilares Centrais -->
    <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 8px; padding: 5mm 6mm; margin: 4mm 0;">
      <div style="font-size: 8.5pt; text-transform: uppercase; letter-spacing: 1.2px; color: #94A3B8; font-weight: 700; margin-bottom: 3mm;">
        Pilares Estruturais Deste Documento:
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; font-size: 9pt; color: #F1F5F9;">
        <div style="display: flex; align-items: flex-start; gap: 6px;">
          <span style="color: #BA2221; font-weight: bold;">■</span>
          <span><strong>1. A Caixa Preta do ATS:</strong> Superando filtros da Gupy, Kenoby e Workable.</span>
        </div>
        <div style="display: flex; align-items: flex-start; gap: 6px;">
          <span style="color: #BA2221; font-weight: bold;">■</span>
          <span><strong>2. Formatação em Coluna Única:</strong> Erradicação de travas e tabelas quebradas.</span>
        </div>
        <div style="display: flex; align-items: flex-start; gap: 6px;">
          <span style="color: #BA2221; font-weight: bold;">■</span>
          <span><strong>3. Resumos sem Autoelogio:</strong> Modelos práticos com foco em resultados reais.</span>
        </div>
        <div style="display: flex; align-items: flex-start; gap: 6px;">
          <span style="color: #BA2221; font-weight: bold;">■</span>
          <span><strong>4. Blindagem Jurídica:</strong> Lei 9.029/95, CLT 373-A e Estatuto do Idoso.</span>
        </div>
      </div>
    </div>

    <!-- Metadados E-E-A-T de Rodapé da Capa -->
    <div style="border-top: 1px solid rgba(255, 255, 255, 0.18); padding-top: 4mm; display: flex; align-items: flex-end; justify-content: space-between; font-size: 8.5pt; color: #94A3B8;">
      <div>
        <p style="color: #FFFFFF; font-weight: 700; margin-bottom: 0.5mm;">Autoria e Pesquisa: Genildo Burgos</p>
        <p style="margin-bottom: 0;">Editor-Chefe • Núcleo Editorial Applin Carreiras | São Paulo, SP</p>
      </div>
      <div style="text-align: right;">
        <p style="color: #CBD5E1; margin-bottom: 0.5mm;">Licença Aberta CC BY-ND 4.0</p>
        <p style="color: #FFFFFF; font-weight: 600; margin-bottom: 0;"><a href="https://applin.com.br" style="color: #FFFFFF; text-decoration: none;">applin.com.br</a></p>
      </div>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 2: O CENÁRIO FACTUAL               -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">1. O Cenário Factual e Demográfico</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">PANORAMA TRABALHISTA BRASILEIRO</div>
      <h2 class="page-title">A Força da Maturidade no Mercado</h2>
      <p class="page-subtitle">O Brasil passa pela mais rápida transição demográfica de sua história produtiva. Compreender os dados oficiais é o primeiro passo para transformar maturidade em vantagem competitiva.</p>

      <p>
        Historicamente, o mercado corporativo brasileiro operou sob a ilusão da juventude eterna da força de trabalho. Contudo, os dados consolidados do Censo Demográfico do IBGE e os relatórios estatísticos do Ministério do Trabalho e Emprego (MTE/CAGED) revelam uma transformação irreversível: a população brasileira acima dos 50 anos cresce em ritmo acelerado, enquanto o contingente de jovens ingressantes na população economicamente ativa encolhe.
      </p>

      <div class="grid-2" style="margin: 2mm 0;">
        <div class="stat-card">
          <div class="stat-number">38,5%</div>
          <div class="stat-label">Participação estimada de trabalhadores com mais de 50 anos na força ativa brasileira até 2035 (IBGE/IPEA).</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">4,8 anos</div>
          <div class="stat-label">Tempo médio de permanência do profissional 50+ na mesma empresa, contra 1,4 ano na faixa de 18 a 29 anos.</div>
        </div>
      </div>

      <div class="card-box">
        <h3>O Paradoxo da Recolocação</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Apesar de os indicadores de desempenho comprovarem menor taxa de rotatividade (turnover), baixíssimo absenteísmo e superior estabilidade emocional para resolução de conflitos, o profissional com mais de 50 anos ainda enfrenta uma jornada de recolocação que consome, em média, o dobro de meses em comparação ao profissional mais jovem. O motivo central desse descompasso não está na capacidade operacional, mas no primeiro filtro invisível: <strong>a triagem automatizada por softwares de recrutamento</strong>.
        </p>
      </div>

      <h3 style="font-size: 11.5pt; margin-top: 2mm; margin-bottom: 1.5mm;">Os Quatro Ativos Naturais do Profissional Experiente</h3>
      <ul class="bullet-list">
        <li><strong>Fidelidade e Estabilidade Contratual:</strong> O trabalhador maduro busca consolidação de carreira e estabilidade de longo prazo, reduzindo custos astronômicos de admissão e demissão para a empresa.</li>
        <li><strong>Resiliência e Mediação de Crises:</strong> Profissionais que vivenciaram diferentes planos econômicos e oscilações do mercado possuem discernimento superior para liderar momentos de pressão.</li>
        <li><strong>Pontualidade e Rigor Operacional:</strong> Levantamentos do MTE indicam que o índice de pontualidade e assiduidade dos profissionais acima de 50 anos é o mais elevado entre todas as faixas etárias ativas.</li>
        <li><strong>Capacidade de Mentoria Interna:</strong> Funcionam como âncoras técnicas naturais para aculturamento de colaboradores recém-ingressos na equipe.</li>
      </ul>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 2 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 3: A CAIXA PRETA DOS ATS            -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">2. A Caixa Preta dos Sistemas ATS</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">TECNOLOGIA DE RECRUTAMENTO</div>
      <h2 class="page-title">Como os Robôs Leem seu Currículo</h2>
      <p class="page-subtitle">Entenda os mecanismos de parsing semântico do Gupy, Kenoby e Workable para não ser descartado antes mesmo de um recrutador humano ler seu nome.</p>

      <p>
        Mais de 80% das médias e grandes empresas no Brasil não realizam a triagem manual inicial de currículos. O primeiro leitor do seu documento é um software denominado <strong>ATS (Applicant Tracking System)</strong>. Plataformas como Gupy, Kenoby, Workable, Taleo (Oracle) e Greenhouse não operam como seres humanos apreciadores de arte gráfica; operam como motores de extração de texto linear.
      </p>

      <div class="card-box-alert">
        <h3>O Grande Erro dos Modelos Gráficos do Canva</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Templates populares de plataformas como o Canva dividem o currículo em duas ou três colunas paralelas, com caixas de texto flutuantes e ícones coloridos. Quando o robô do ATS processa esse arquivo, ele lê o texto de ponta a ponta horizontalmente. O resultado é desastroso: o robô mistura sua formação de 1998 com o cargo de 2024 e o telefone, transformando suas qualificações em uma sequência ilegível de caracteres sem semântica.
        </p>
      </div>

      <h3 style="font-size: 11.5pt; margin-top: 1mm; margin-bottom: 1.5mm;">O Que o Robô Procura (E Como Ele Ranqueia):</h3>
      <ul class="bullet-list">
        <li><strong>Substantivos Concretos e Termos do CBO:</strong> O algoritmo pontua aderência quando identifica nomes exatos de ferramentas, sistemas, rotinas e funções catalogadas na Classificação Brasileira de Ocupações (ex.: <em>Contas a Pagar</em>, <em>Controle de Acesso</em>, <em>Gestão de Estoque</em>).</li>
        <li><strong>Linha do Tempo Ininterrupta:</strong> O parser busca identificar datas de início e término no formato padrão (Mês/Ano ou Ano) para calcular o tempo total acumulado em cada função.</li>
        <li><strong>Texto Puro Selecionável:</strong> Arquivos exportados como imagem chapada ou com fontes não padronizadas geram pontuação zero por ilegibilidade óptica.</li>
      </ul>

      <div class="card-box">
        <h3>O Mito das Barras de Habilidade</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Inserir gráficos de pizza, estrelas ou barras com porcentagens do tipo <em>"Excel: 80%"</em> ou <em>"Liderança: 95%"</em> é prejudicial. O ATS não possui olhos para decodificar gráficos; ele apenas ignora esses elementos ou os interpreta como sujeira de código. Substitua pontuações visuais por termos factuais: <em>"Excel Avançado: domínio de Procv, Tabela Dinâmica e Conciliação Financeira"</em>.
        </p>
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 3 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 4: ONDE O 50+ MAIS ERRA              -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">3. Onde o Profissional Maduro Mais Erra</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">AUDITORIA DE CURRÍCULO</div>
      <h2 class="page-title">Os 4 Deslizes Críticos na Formatação</h2>
      <p class="page-subtitle">Ajustes estratégicos de síntese e proteção de privacidade que impedem o descarte prematuro e valorizam sua autoridade.</p>

      <p>
        Ao longo de 25 ou 30 anos de carreira, o profissional acumula uma densidade ímpar de experiências. No entanto, tentar transportar três décadas completas de rotina para um documento de apresentação gera ruído cognitivo tanto para o algoritmo quanto para o recrutador.
      </p>

      <div class="card-box">
        <h3>1. O Currículo Enciclopédico (Mais de 3 Páginas)</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Um recrutador humano gasta entre 6 e 10 segundos na primeira leitura de triagem. Currículos com 4 ou 5 páginas cansam o avaliador e diluem os resultados recentes. A regra de ouro é manter o documento em <strong>no máximo 2 páginas</strong>, detalhando com precisão apenas as experiências dos últimos 10 a 15 anos. Realizações anteriores a 2010 podem ser agrupadas em um único tópico sumarizado.
        </p>
      </div>

      <div class="card-box">
        <h3>2. Exposição Desnecessária de Dados Sensíveis</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Inserir número de CPF, RG, Carteira de Habilitação (salvo quando a vaga for estritamente de motorista), endereço completo com número e CEP, ou declarar idade e estado civil em destaque é um hábito ultrapassado. Além de violar princípios básicos de segurança da informação (LGPD), essa exposição alimenta vieses etaristas inconscientes antes mesmo de suas competências técnicas serem lidas.
        </p>
      </div>

      <div class="card-box">
        <h3>3. Jargões de Autoelogio vs. Verbos de Realização</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Expressões vagas como <em>"Profissional dinâmico, pontual e com facilidade para aprender"</em> são clichês que os algoritmos ignoram. O mercado maduro precisa comunicar solidez através de fatos e escopo: volume de atendimento gerenciado, tamanho da equipe liderada, orçamentos fiscalizados e processos organizados com pontualidade.
        </p>
      </div>

      <div class="card-box-alert">
        <h3>4. Inclusão de Foto sem Exigência Explícita</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          A foto no currículo só deve ser enviada quando a natureza da vaga exigir comprovadamente (ex.: modelos, recepcionistas de eventos com especificação contratual pública). Para vagas operacionais, administrativas e gerenciais, a foto é a maior porta de entrada para o preconceito etarista silencioso. Deixe sua imagem para o momento da entrevista ao vivo.
        </p>
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 4 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 5: O MÉTODO DA FORMATAÇÃO LIMPA      -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">4. O Método da Formatação Limpa</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">ENGENHARIA DE DOCUMENTO</div>
      <h2 class="page-title">A Estrutura em 5 Blocos Lineares</h2>
      <p class="page-subtitle">O passo a passo técnico para formatar um currículo com legibilidade perfeita para robôs ATS e ergonomia visual superior para o avaliador humano.</p>

      <div class="card-box-accent">
        <h3>Especificações Técnicas Mandatórias:</h3>
        <p style="font-size: 9pt; margin-bottom: 1mm;">
          • <strong>Estrutura:</strong> Coluna única estrita do topo à base da página. Zero tabelas e zero caixas de texto flutuantes.<br>
          • <strong>Tipografia de Sistema:</strong> Arial, Calibri, Times New Roman ou Georgia (tamanho 10 a 11pt para o corpo, 13 a 14pt em negrito para os títulos de seção).<br>
          • <strong>Margens:</strong> 2,0 cm (ou padrão normal do Microsoft Word / Google Docs).<br>
          • <strong>Formato de Exportação:</strong> PDF gerado por "Salvar como PDF" (garante vetorização e texto pesquisável).
        </p>
      </div>

      <h3 style="font-size: 11.5pt; margin-top: 1mm; margin-bottom: 2mm;">A Hierarquia dos 5 Blocos Oficiais:</h3>

      <div style="display: flex; flex-direction: column; gap: 2.5mm;">
        <div class="card-box">
          <strong style="color: #0A2540;">Bloco 1: Cabeçalho Enxuto e Direto</strong>
          <p style="font-size: 9pt; margin-bottom: 0;">
            Nome Completo em destaque (16pt negrito). Na linha de baixo: Cidade e Estado (ex: <em>São Paulo - SP</em>), Telefone WhatsApp com DDD, E-mail profissional formal (evite apelidos) e link direto do seu perfil do LinkedIn.
          </p>
        </div>

        <div class="card-box">
          <strong style="color: #0A2540;">Bloco 2: Objetivo Profissional (O Cargo Alvo)</strong>
          <p style="font-size: 9pt; margin-bottom: 0;">
            Uma única linha contendo exclusivamente o cargo que você pleiteia. Exemplos: <em>Encarregado de Logística</em>, <em>Assistente Financeiro</em>, <em>Porteiro Líder</em>. Evite textos vagos como "À disposição da empresa".
          </p>
        </div>

        <div class="card-box">
          <strong style="color: #0A2540;">Bloco 3: Resumo Profissional Estratégico (4 a 5 Linhas)</strong>
          <p style="font-size: 9pt; margin-bottom: 0;">
            Seu cartão de visitas verbal. Sintetize anos totais de experiência, principais ferramentas dominadas, nichos de atuação e sua principal assinatura de entrega prática.
          </p>
        </div>

        <div class="card-box">
          <strong style="color: #0A2540;">Bloco 4: Experiência Profissional Cronológica Inversa</strong>
          <p style="font-size: 9pt; margin-bottom: 0;">
            A experiência mais recente no topo. Estrutura padrão: <em>Cargo — Nome da Empresa | Período (Mês/Ano a Mês/Ano)</em>. Embaixo, de 3 a 4 tópicos (bullets) descrevendo realizações e processos gerenciados.
          </p>
        </div>

        <div class="card-box">
          <strong style="color: #0A2540;">Bloco 5: Formação Acadêmica e Cursos de Reciclagem</strong>
          <p style="font-size: 9pt; margin-bottom: 0;">
            Escolaridade formal e, primordialmente, certificados de cursos de reciclagem realizados nos últimos 24 a 36 meses (comprova que o profissional maduro permanece ativo e atualizado tecnologicamente).
          </p>
        </div>
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 5 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 6: RESUMOS PROFISSIONAIS PRONTOS     -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">5. Modelos Práticos de Resumo Profissional</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">BANCO DE TEMPLATES APPLIN</div>
      <h2 class="page-title">Modelos Prontos: Copie e Adapte</h2>
      <p class="page-subtitle">Quatro modelos testados e aprovados para diferentes segmentos. Substitua os dados entre colchetes pela sua trajetória real.</p>

      <div class="card-box">
        <h3 style="color: #0A2540;">Modelo 1: Setor Operacional / Logística / Portaria</h3>
        <p style="font-size: 9pt; color: #334155; margin-bottom: 1mm;">
          Indicado para porteiros, conferentes, operadores de estoque e fiscais de patrimônio:
        </p>
        <div class="quote-box">
          "Profissional com mais de [18 anos] de vivência sólida em controle de acesso, fiscalização patrimonial e conferência logística. Histórico de rigor operacional no cumprimento de normas de segurança, postura preventiva no atendimento a moradores, clientes e fornecedores, e facilidade no manuseio de sistemas eletrônicos de registro e monitoramento. Pontualidade, assiduidade e estabilidade comprovadas em carteira de trabalho."
        </div>
      </div>

      <div class="card-box">
        <h3 style="color: #0A2540;">Modelo 2: Administrativo / Financeiro / Faturamento</h3>
        <p style="font-size: 9pt; color: #334155; margin-bottom: 1mm;">
          Indicado para assistentes, analistas financeiros, faturistas e rotinas de escritório:
        </p>
        <div class="quote-box">
          "Analista Administrativo com mais de [20 anos] de atuação em conciliação bancária, emissão de notas fiscais, contas a pagar e receber e rotinas de departamento pessoal. Perfil analítico e disciplinado, com amplo domínio de planilhas eletrônicas (Excel), sistemas ERP de gestão integrada e rotinas de auditoria de fechamento mensal. Reconhecido pela precisão na conferência de dados e relacionamento interpessoal harmonioso."
        </div>
      </div>

      <div class="card-box">
        <h3 style="color: #0A2540;">Modelo 3: Liderança Operacional / Supervisão de Equipe</h3>
        <p style="font-size: 9pt; color: #334155; margin-bottom: 1mm;">
          Indicado para encarregados, chefes de equipe, supervisores de campo e líderes de turno:
        </p>
        <div class="quote-box">
          "Supervisor de Operações com ampla bagagem na coordenação de equipes de campo [acima de 25 colaboradores], treinamento operacional de equipes e gestão de indicadores de produtividade (KPIs). Habilidade reconhecida na mediação madura de conflitos internos, redução comprovada de desperdício em linhas operacionais e retenção de talentos através de liderança pelo exemplo prático."
        </div>
      </div>

      <div class="card-box">
        <h3 style="color: #0A2540;">Modelo 4: Atendimento ao Cliente / Balcão e Varejo</h3>
        <p style="font-size: 9pt; color: #334155; margin-bottom: 1mm;">
          Indicado para vendedores de balcão, operadores de caixa e atendimento comercial:
        </p>
        <div class="quote-box">
          "Profissional de atendimento e vendas com destacada atuação no comércio varejista e atendimento de balcão. Especialista em escuta ativa, fidelização de clientela exigente e suporte ágil pós-venda. Alta flexibilidade para escalas de trabalho, organização rigorosa de mostruários e estoques, e postura colaborativa voltada à superação diária das metas da loja."
        </div>
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 6 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 7: BLINDAGEM JURÍDICA E DIREITOS    -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">6. Seus Direitos na Seleção Trabalhista</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">LEGISLAÇÃO E PROTEÇÃO TRABALHISTA</div>
      <h2 class="page-title">A Blindagem Jurídica do Trabalhador</h2>
      <p class="page-subtitle">A legislação brasileira veda expressamente qualquer prática discriminatória por critério de idade. Conheça as leis que respaldam sua jornada.</p>

      <p>
        Muitos profissionais maduros aceitam exigências abusivas durante processos seletivos por desconhecimento das garantias fundamentais da Consolidação das Leis do Trabalho (CLT) e de leis federais protetivas. Conhecer a lei dá segurança para se posicionar com firmeza e elegância.
      </p>

      <div class="card-box-accent">
        <h3>1. Lei Federal nº 9.029/1995 (Anti-Discriminação no Trabalho)</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          É a lei matriz contra o etarismo no Brasil. O artigo 1º proíbe categoricamente a adoção de qualquer prática discriminatória e limitativa para efeito de acesso à relação de trabalho, ou de sua manutenção, por motivo de <strong>idade</strong>, sexo, origem, raça, cor ou estado civil. O descumprimento gera direito a indenização por dano moral e responsabilidade criminal dos envolvidos.
        </p>
      </div>

      <div class="card-box">
        <h3>2. CLT — Artigo 373-A (Vedação de Anúncios com Limite de Idade)</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          A CLT veda expressamente aos empregadores publicar anúncios de emprego em que haja referência a sexo, idade, cor ou situação familiar como critério de seleção, salvo quando a natureza estrita e notória da atividade assim o justificar de forma inequívoca e pública.
        </p>
      </div>

      <div class="card-box">
        <h3>3. Estatuto da Pessoa Idosa (Lei Federal nº 10.741/2003 — Art. 27)</h3>
        <p style="font-size: 9.2pt; margin-bottom: 0;">
          Para trabalhadores a partir de 60 anos, o Estatuto estabelece que na admissão do idoso em qualquer trabalho ou emprego é formalmente vedada a discriminação e a fixação de limite máximo de idade, inclusive em concursos públicos, ressalvados apenas os casos em que a natureza técnica do cargo o exija comprovadamente por lei.
        </p>
      </div>

      <div class="card-box-alert">
        <h3>O Que o Recrutador NÃO Pode Exigir de Você:</h3>
        <p style="font-size: 9pt; margin-bottom: 1mm;">
          • <strong>Certidões Negativas de SPC/Serasa:</strong> É ilegal condicionar a vaga a restrições no nome, salvo para cargos que movimentem diretamente numerário ou exijam caução financeira formal.<br>
          • <strong>Exigência de Experiência Superior a 6 Meses:</strong> O Artigo 442-A da CLT proíbe expressamente exigir do candidato a comprovação de experiência prévia superior a seis meses no mesmo tipo de atividade.<br>
          • <strong>Exame de Gravidez ou Atestado de Esterilização:</strong> Prática criminosa com pena de detenção de 1 a 2 anos (Lei 9.029/95).
        </p>
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 7 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>


  <!-- ========================================== -->
  <!-- PÁGINA 8: O ECOSSISTEMA APPLIN & LINKS      -->
  <!-- ========================================== -->
  <section class="page">
    <div class="header-running">
      <div class="brand-label">applin <span style="font-size: 8pt; font-weight: 600; color: #64748B; font-family: 'Source Sans 3';">CARREIRAS</span><span class="dot"></span></div>
      <div class="doc-title">7. Modelos Abertos & Ecossistema Applin</div>
    </div>

    <div class="content-body">
      <div class="badge-carmine">ACESSO ABERTO & CONVERSÃO EDITORIAL</div>
      <h2 class="page-title">Recursos Gratuitos no Portal Applin</h2>
      <p class="page-subtitle">Aprofunde seu conhecimento com nossos guias investigativos, tutoriais de formatação para download e ensaios narrados em áudio.</p>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin-bottom: 2mm;">
        <!-- Link 1: Home -->
        <a href="https://applin.com.br" class="link-card" target="_blank">
          <div class="link-card-title">Portal Applin Carreiras <span>↗</span></div>
          <div class="link-card-url">applin.com.br</div>
          <div class="link-card-desc">Guias práticos de carreira, normas do MTE, consultas de CBO e tutoriais passo a passo para ATS sem jargões.</div>
        </a>

        <!-- Link 2: Foto no Currículo -->
        <a href="https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio" class="link-card" target="_blank">
          <div class="link-card-title">Guia: Foto no Currículo <span>↗</span></div>
          <div class="link-card-url">applin.com.br/blog/foto-no-curriculo...</div>
          <div class="link-card-desc">Análise técnica e jurídica: descubra quando a foto é prejudicial e como evitar o viés etarista velado.</div>
        </a>

        <!-- Link 3: Transição de Carreira 40+/50+ -->
        <a href="https://applin.com.br/blog/transicao-de-carreira-aos-40-anos-passo-a-passo" class="link-card" target="_blank">
          <div class="link-card-title">Transição de Carreira 40+ e 50+ <span>↗</span></div>
          <div class="link-card-url">applin.com.br/blog/transicao-de-carreira...</div>
          <div class="link-card-desc">Como migrar de segmento após décadas de atuação mantendo estabilidade financeira e dignidade profissional.</div>
        </a>

        <!-- Link 4: Perfil do Autor Genildo Burgos -->
        <a href="https://applin.com.br/autor/genildo-burgos" class="link-card" target="_blank">
          <div class="link-card-title">Autor: Genildo Burgos <span>↗</span></div>
          <div class="link-card-url">applin.com.br/autor/genildo-burgos</div>
          <div class="link-card-desc">Fundador e Editor do Applin Carreiras. Conheça a metodologia de apuração jornalística e acervo completo de artigos.</div>
        </a>
      </div>

      <!-- Podcast Applin Lê + QR Code -->
      <div style="background: #0A2540; color: #FFFFFF; border-radius: 8px; padding: 4mm 5mm; display: flex; align-items: center; justify-content: space-between; gap: 4mm;">
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5mm;">
            <span style="background: #BA2221; color: white; font-size: 7pt; font-weight: bold; padding: 2px 6px; border-radius: 2px; text-transform: uppercase;">PODCAST APPLIN LÊ</span>
            <span style="font-size: 8pt; color: #94A3B8;">Spotify • Amazon Music • YouTube</span>
          </div>
          <h3 style="color: #FFFFFF; font-size: 11pt; margin-bottom: 1mm;">Prefere ouvir nossos guias enquanto se desloca?</h3>
          <p style="font-size: 8.5pt; color: #CBD5E1; margin-bottom: 0; line-height: 1.35;">
            Os artigos e relatórios do Applin Carreiras são narrados com cadência humana e acolhedora pela locutora Dora Ramos. Acesse diretamente na sua plataforma de áudio favorita.
          </p>
        </div>
        <div style="background: #FFFFFF; padding: 2mm; border-radius: 6px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <div style="width: 82px; height: 82px;">
            ${qrSvg}
          </div>
          <span style="font-size: 6.5pt; color: #0A2540; font-weight: bold; margin-top: 1mm;">Aponte a Câmera</span>
        </div>
      </div>

      <!-- Ficha Catalográfica / Metadados E-E-A-T -->
      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 2.5mm 4mm; font-size: 7.8pt; color: #64748B; line-height: 1.35;">
        <strong>Ficha de Depósito Editorial & Metadados E-E-A-T:</strong><br>
        <strong>Título:</strong> Guia Prático de Empregabilidade e Currículo para Profissionais 50+ • <strong>Autor:</strong> Genildo Burgos • <strong>Editora:</strong> Applin Carreiras (São Paulo/SP) • <strong>Ano:</strong> 2026 • <strong>Classificação Temática:</strong> Empregabilidade, Recursos Humanos, Sistemas ATS, Direito Trabalhista • <strong>Licença:</strong> Creative Commons CC BY-ND 4.0 Internacional (Distribuição livre autorizada preservando autoria e links canônicos).
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 8 de 8 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>

</body>
</html>`;
}

async function main() {
  console.log('--- Iniciando Geração do Whitepaper PDF (Document Stacking) ---');

  const htmlContent = await buildHtml();
  const htmlPath = path.join(docDir, 'guia-curriculo-50-mais-applin.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  console.log('1. Layout HTML gerado com sucesso em:', htmlPath);

  const pdfFileName = 'Guia Pratico do Profissional 50+ - Curriculo ATS e Recolocacao - Applin Carreiras.pdf';
  const pdfPath = path.join(docDir, pdfFileName);

  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

  console.log('2. Renderizando PDF vetorial via Microsoft Edge Headless...');
  execFileSync(edgePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--run-all-compositor-stages-before-draw',
    `--print-to-pdf=${pdfPath}`,
    `file:///${htmlPath.replace(/\\/g, '/')}`
  ], { stdio: 'pipe' });

  if (!fs.existsSync(pdfPath)) {
    throw new Error('Falha ao gerar o arquivo PDF.');
  }

  const stat = fs.statSync(pdfPath);
  console.log(`3. PDF gerado com sucesso! Tamanho: ${(stat.size / 1024).toFixed(1)} KB (${stat.size} bytes)`);

  // Verificação de Qualidade
  console.log('4. Executando verificações de qualidade do PDF...');
  const pdfBinary = fs.readFileSync(pdfPath, 'latin1');

  const requiredUrls = [
    'https://applin.com.br',
    'https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio',
    'https://applin.com.br/blog/transicao-de-carreira-aos-40-anos-passo-a-passo',
    'https://applin.com.br/autor/genildo-burgos'
  ];

  let missingUrls = 0;
  for (const targetUrl of requiredUrls) {
    const hasUrl = pdfBinary.includes(targetUrl);
    console.log(`   - Link [${targetUrl}]: ${hasUrl ? 'OK (Presente e Ativo)' : 'FALHA (Não encontrado)'}`);
    if (!hasUrl) missingUrls++;
  }

  const hasUriAnnotation = pdfBinary.includes('/URI');
  console.log(`   - Anotações de hiperlink vetorial (/URI): ${hasUriAnnotation ? 'OK' : 'FALHA'}`);

  if (missingUrls === 0 && hasUriAnnotation && stat.size < 5 * 1024 * 1024) {
    console.log('>> TODOS OS QUALITY GATES DO PDF FORAM APROVADOS COM SUCESSO! <<');
  } else {
    console.warn('>> Atenção: Algum critério de validação do PDF falhou.');
  }

  // 5. Copiar para o diretório de artefatos da conversa para fácil download/visualização
  const artifactDir = 'C:\\Users\\GenildoBurgosBarros\\.gemini\\antigravity\\brain\\5a715459-10ce-4dcd-9e8f-9bc5e8b3899f';
  if (fs.existsSync(artifactDir)) {
    const artifactPdfPath = path.join(artifactDir, pdfFileName);
    fs.copyFileSync(pdfPath, artifactPdfPath);
    console.log('5. Cópia do PDF sincronizada para a pasta de artefatos:', artifactPdfPath);
  }
}

main().catch(err => {
  console.error('Erro na execução:', err);
  process.exit(1);
});
