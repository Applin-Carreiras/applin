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
  const qrSvg = await generateQrCodeSvg('https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Guia Prático de Trabalho Autônomo e Bicos no Currículo: Modelos e Enquadramento — Applin Carreiras</title>
  <meta name="description" content="Manual oficial do Applin Carreiras com orientações práticas para incluir bicos, trabalho autônomo, MEI e prestações de serviço sem carteira assinada no currículo: enquadramento legal, 5 modelos prontos e conformidade LGPD.">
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
      margin-bottom: 5mm;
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
      font-size: 25pt;
      font-weight: 700;
      margin-bottom: 4mm;
      letter-spacing: -0.5px;
    }
    .page-cover .subtitle {
      font-size: 13pt;
      color: #94A3B8;
      line-height: 1.45;
      max-width: 155mm;
      margin-bottom: 8mm;
    }
    h2 {
      font-size: 14pt;
      font-weight: 700;
      margin-bottom: 2.5mm;
      color: #0A2540;
    }
    h3 {
      font-size: 10.5pt;
      font-weight: 700;
      margin-bottom: 1.5mm;
      color: #0F3356;
    }
    p {
      font-size: 9.2pt;
      color: #334155;
      margin-bottom: 2.5mm;
      line-height: 1.45;
    }

    /* CAIXAS EDITORIAIS */
    .callout {
      background-color: #F8FAFC;
      border-left: 3.5px solid #0A2540;
      padding: 3mm 4mm;
      border-radius: 0 4px 4px 0;
      margin-bottom: 3.5mm;
    }
    .callout-red {
      background-color: #FEF2F2;
      border-left-color: #BA2221;
    }
    .callout-red p {
      color: #991B1B;
    }
    .callout-blue {
      background-color: #EFF6FF;
      border-left-color: #2563EB;
    }
    .callout p {
      font-size: 8.8pt;
      margin-bottom: 0;
      line-height: 1.4;
    }

    /* CARDS */
    .card-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3.5mm;
      margin-bottom: 3.5mm;
    }
    .card {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 5px;
      padding: 3.5mm;
    }
    .card .card-title {
      font-family: 'Source Serif 4', Georgia, serif;
      font-size: 10pt;
      font-weight: 700;
      color: #0A2540;
      margin-bottom: 1.5mm;
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .card p {
      font-size: 8.5pt;
      color: #475569;
      margin-bottom: 0;
      line-height: 1.4;
    }

    /* TABELA */
    .table-container {
      margin-bottom: 3.5mm;
      border: 1px solid #E2E8F0;
      border-radius: 5px;
      overflow: hidden;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.3pt;
    }
    th {
      background-color: #0A2540;
      color: #FFFFFF;
      font-family: 'Source Serif 4', Georgia, serif;
      font-weight: 600;
      text-align: left;
      padding: 2.5mm 3.5mm;
      font-size: 8.5pt;
    }
    td {
      padding: 2.2mm 3.5mm;
      border-bottom: 1px solid #F1F5F9;
      color: #334155;
      vertical-align: top;
    }
    tr:nth-child(even) td {
      background-color: #F8FAFC;
    }

    /* MODELOS DE TEXTO */
    .model-box {
      background: #FFFFFF;
      border: 1.2px solid #CBD5E1;
      border-radius: 5px;
      padding: 3mm 3.5mm;
      margin-bottom: 3mm;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
    }
    .model-box .model-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5mm;
      padding-bottom: 1.5mm;
      border-bottom: 1px dashed #E2E8F0;
    }
    .model-box .model-title {
      font-weight: 700;
      font-size: 9.2pt;
      color: #0A2540;
    }
    .model-box .model-tag {
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      background: #F1F5F9;
      color: #475569;
      padding: 1px 6px;
      border-radius: 3px;
    }
    .model-box p.code-text {
      font-family: 'Source Sans 3', sans-serif;
      font-size: 8.6pt;
      color: #1E293B;
      line-height: 1.45;
      margin-bottom: 0;
      background: #F8FAFC;
      padding: 2mm 2.5mm;
      border-radius: 4px;
      border-left: 2.5px solid #2563EB;
    }

    /* BADGES */
    .badge-bar {
      display: flex;
      gap: 3mm;
      margin-bottom: 4mm;
    }
    .badge {
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 1.5mm 3mm;
      border-radius: 3px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .badge-gold {
      background: #FEF3C7;
      color: #92400E;
      border: 1px solid #FCD34D;
    }
    .badge-white {
      background: rgba(255, 255, 255, 0.12);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }

    a {
      color: #0A2540;
      font-weight: 600;
      text-decoration: underline;
    }
  </style>
</head>
<body>

  <!-- PÁGINA 1: CAPA EDITORIAL -->
  <div class="page page-cover">
    <div>
      <div style="margin-bottom: 16mm;">
        <div style="width: 145px; margin-bottom: 4mm;">
          ${darkLogoSvg}
        </div>
      </div>
      
      <div class="badge-bar">
        <span class="badge badge-gold">DOCUMENTO EXECUTIVO & GUIA PRÁTICO N° 03</span>
        <span class="badge badge-white">CIRCULAÇÃO NACIONAL 2026</span>
      </div>

      <h1>Guia Prático de Trabalho Autônomo e Bicos no Currículo</h1>
      <p class="subtitle">5 Modelos Prontos, Enquadramento Legal (CLT Art. 442-B e MEI), Respaldo na CBO e Transição Estruturada para a Carteira Assinada</p>
      
      <div style="height: 1px; width: 60mm; background: #BA2221; margin-bottom: 8mm;"></div>

      <div style="max-width: 155mm; font-size: 9.5pt; color: #CBD5E1; line-height: 1.6;">
        <p style="margin-bottom: 2mm;"><strong>Metodologia Editorial:</strong> Elaborado pela equipe técnica do portal <strong>Applin Carreiras</strong> para capacitar trabalhadores operacionais, autônomos e gestores de RH a valorizar a experiência profissional adquirida fora da CLT, superando barreiras de triagem em plataformas ATS com transparência documental estrita.</p>
        <p style="margin-bottom: 0;"><strong>Entidade Canônica Verificada:</strong> Wikidata Q142264642 (Applin Carreiras).</p>
      </div>
    </div>

    <div>
      <div style="border-top: 1px solid rgba(255,255,255,0.18); padding-top: 5mm; display: flex; justify-content: space-between; align-items: flex-end; font-size: 8.5pt; color: #94A3B8;">
        <div>
          <div style="font-weight: 700; color: #FFFFFF; margin-bottom: 1mm;">APPLIN CARREIRAS | REDAÇÃO NACIONAL</div>
          <div>Autor: Genildo Burgos (Editor e Fundador)</div>
          <div>Referência: Artigo Canônico <a href="https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo" style="color: #60A5FA;">applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo</a></div>
        </div>
        <div style="text-align: right;">
          <div>Edição Oficial 2026</div>
          <div>Formato A4 Vetorial (Scribd Document Stacking)</div>
        </div>
      </div>
    </div>
  </div>

  <!-- PÁGINA 2: DIAGNÓSTICO E FICHA TÉCNICA -->
  <div class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">GUIA DE TRABALHO AUTÔNOMO NO CURRÍCULO • PÁG. 2</div>
      </div>

      <h2>1. O Cenário da Economia Informal e o Valor da Autonomia</h2>
      <p>No Brasil, mais de <strong>38 milhões de trabalhadores</strong> constroem seu sustento diário fora do regime formal de carteira assinada, de acordo com levantamentos contínuos do Instituto Brasileiro de Geografia e Estatística (IBGE). Eles atuam como diaristas, eletricistas, reparadores prediais, motoristas sob demanda, ajudantes em comércios familiares e cuidadores domiciliares.</p>

      <div class="callout callout-blue">
        <p><strong>A Tese Central do Applin:</strong> A experiência prática adquirida de forma autônoma desenvolve competências reais de autogestão, disciplina diária, atendimento direto ao público e cumprimento de metas que os recrutadores corporativos valorizam intensamente. O erro não está em ter trabalhado sem carteira: está em não saber descrever o ofício com precisão técnica.</p>
      </div>

      <p>Ao se candidatarem a vagas com registro CLT, muitos profissionais sentem vergonha ou medo de parecerem desorganizados perante o recrutador. Esse receio induz a dois comportamentos desastrosos na triagem:</p>

      <div class="card-grid">
        <div class="card" style="border-left: 3px solid #BA2221;">
          <div class="card-title">Erro 1: Apagar Anos de Trabalho</div>
          <p>Deixar o currículo com lacunas temporais de dois ou três anos faz o robô de triagem ou o selecionador presumir inatividade total, gerando descarte imediato por inconsistência temporal.</p>
        </div>
        <div class="card" style="border-left: 3px solid #BA2221;">
          <div class="card-title">Erro 2: Simular Vínculo CLT Inexistente</div>
          <p>Inventar empresas fictícias ou declarar que foi registrado na CLT onde apenas prestou serviço pontual provoca desclassificação sumária na checagem da CTPS digital e eSocial.</p>
        </div>
      </div>

      <h2>2. Princípios de Redação sem Mentiras</h2>
      <p>A apresentação curricular rege-se pelo princípio da <strong>boa-fé objetiva (Artigo 422 do Código Civil)</strong>. Para garantir segurança jurídica e alta taxa de conversão em entrevistas, adote três diretrizes:</p>
      
      <div class="card" style="margin-bottom: 3.5mm;">
        <p><strong>1. Título Profissional Específico:</strong> Substitua termos coloquiais como "faz-tudo" ou "bicos avulsos" pelo nome técnico da função: <em>Prestador de Serviços de Manutenção</em>, <em>Entregador Independente</em> ou <em>Apoio Operacional em Comércio Familiar</em>.</p>
        <p style="margin-top: 1.5mm;"><strong>2. Período Aproximado:</strong> Declare o ano ou mês/ano real de dedicação contínua à atividade, demonstrando rotina ativa.</p>
        <p style="margin-top: 1.5mm;"><strong>3. Foco em Tarefas e Ferramentas:</strong> Descreva exatamente o que fazia, quais ferramentas manuseava e os tipos de clientes atendidos, conectando o ofício aos requisitos da vaga desejada.</p>
      </div>
    </div>

    <div class="footer-running">
      <div>Applin Carreiras • Orientação Editorial para o Trabalhador</div>
      <div>Acesse o portal: <a href="https://applin.com.br">applin.com.br</a></div>
      <div>Página 2 de 6</div>
    </div>
  </div>

  <!-- PÁGINA 3: ENQUADRAMENTO JURÍDICO -->
  <div class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">GUIA DE TRABALHO AUTÔNOMO NO CURRÍCULO • PÁG. 3</div>
      </div>

      <h2>3. Enquadramento Jurídico: CLT vs. Autônomo vs. MEI</h2>
      <p>A legislação trabalhista brasileira estabelece limites nítidos entre as modalidades de prestação de serviços. Saber diferenciar cada uma protege o profissional de contradições na entrevista:</p>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th style="width: 28%;">Modalidade Legal</th>
              <th style="width: 42%;">Definição & Base Jurídica</th>
              <th style="width: 30%;">Como Informar no Currículo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Emprego Formal (CLT)</strong></td>
              <td>Subordinação jurídica, habitualidade, salário fixo e registro na CTPS (Artigos 2º e 3º da CLT).</td>
              <td>Nome da Empresa, Cargo Registrado e Período Exato (Mês/Ano).</td>
            </tr>
            <tr>
              <td><strong>Trabalho Autônomo</strong></td>
              <td>Prestação independente de serviços sem subordinação (Artigo 442-B da CLT / Lei 13.467/17).</td>
              <td>Função + <em>(Atuação Autônoma)</em> ou <em>Prestador Independente</em>.</td>
            </tr>
            <tr>
              <td><strong>Microempreendedor (MEI)</strong></td>
              <td>Pessoa jurídica simplificada com emissão de nota fiscal de serviços (Lei Complementar nº 128/08).</td>
              <td><em>Prestador MEI em [Área]</em>. Use apenas se o CNPJ existiu de fato.</td>
            </tr>
            <tr>
              <td><strong>Trabalho Informal (Bicos)</strong></td>
              <td>Atividade prática sem contrato societário ou registro formal (diaristas, ajudantes, reformas).</td>
              <td>Valorizado por competências e tarefas reais, sem simular empresa.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>4. Ter MEI Ativo Impede a Contratação CLT?</h2>
      <p>Uma das maiores dúvidas entre trabalhadores operacionais é se a existência de um CNPJ MEI ativo bloqueia uma admissão com carteira assinada. <strong>A resposta jurídica é NÃO.</strong></p>

      <div class="callout callout-blue">
        <p><strong>Segurança Jurídica:</strong> Qualquer cidadão brasileiro pode ser contratado com carteira assinada sob o regime CLT mesmo possuindo MEI ativo. A única cautela reside no Seguro-Desemprego: em caso de demissão sem justa causa no emprego CLT, o Ministério do Trabalho pode suspender o benefício caso presuma que o MEI ativo garante renda de subsistência.</p>
      </div>

      <h2>5. Respaldo na Classificação Brasileira de Ocupações (CBO)</h2>
      <p>Para facilitar a vida dos analistas de Departamento Pessoal na conferência admissional, alinhe as descrições informais às famílias ocupacionais oficiais do MTE:</p>
      
      <div class="card-grid">
        <div class="card">
          <p><strong>CBO 5143-25:</strong> Oficial de Manutenção Predial (reparos elétricos, pintura e hidráulica).</p>
        </div>
        <div class="card">
          <p><strong>CBO 5191-10:</strong> Motofretista / Entregador (coleta, transporte e cumprimento de prazos).</p>
        </div>
        <div class="card">
          <p><strong>CBO 5135-05:</strong> Auxiliar de Alimentação (higienização, estoque e pré-preparo).</p>
        </div>
        <div class="card">
          <p><strong>CBO 5162-10:</strong> Cuidador de Idosos (apoio na rotina diária, higiene e locomoção).</p>
        </div>
      </div>
    </div>

    <div class="footer-running">
      <div>Applin Carreiras • Orientação Editorial para o Trabalhador</div>
      <div>Guia canônico: <a href="https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo">como-colocar-trabalho-autonomo-no-curriculo</a></div>
      <div>Página 3 de 6</div>
    </div>
  </div>

  <!-- PÁGINA 4: MATRIZ DE RELEVÂNCIA E ATS -->
  <div class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">GUIA DE TRABALHO AUTÔNOMO NO CURRÍCULO • PÁG. 4</div>
      </div>

      <h2>6. Matriz de Relevância: Vale Incluir no Currículo?</h2>
      <p>Nem todo serviço avulso prestado ao longo da vida precisa figurar no documento. Avalie cada bico com base no objetivo profissional da vaga pretendida:</p>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th style="width: 25%;">Classificação</th>
              <th style="width: 40%;">Critério de Avaliação</th>
              <th style="width: 35%;">Exemplo de Aplicação Prática</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="color: #166534; font-weight: 700;">VALE INCLUIR</td>
              <td>Atividades com correlação direta às ferramentas e tarefas da vaga disputada.</td>
              <td>Bicos de pintura ao disputar vaga de Auxiliar de Serviços Gerais ou Manutenção.</td>
            </tr>
            <tr>
              <td style="color: #1E40AF; font-weight: 700;">PODE RESUMIR</td>
              <td>Serviços múltiplos pontuais que mostram constância, mas em funções distintas.</td>
              <td>Agrupar entregas e apoio em comércio sob uma entrada de "Prestador de Serviços".</td>
            </tr>
            <tr>
              <td style="color: #991B1B; font-weight: 700;">MELHOR RETIRAR</td>
              <td>Atividades muito antigas ou completamente desconexas que poluem o espaço.</td>
              <td>Citar bicos de venda avulsa de 5 anos atrás ao concorrer a vaga técnica de soldador.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>7. Como Agrupar Múltiplos Serviços Avulsos</h2>
      <p>Se você realizou diversos pequenos trabalhos paralelos nos últimos anos, listá-los em linhas separadas gera sensação de fragmentação. A técnica recomendada pelo Applin consiste em unificá-los em uma entrada profissional sólida:</p>

      <div class="callout callout-blue">
        <p><strong>Entrada Agrupada Recomendada:</strong><br>
        <strong>Prestador de Serviços Gerais (Atuação Autônoma) | 2022 – 2024 | Curitiba/PR</strong><br>
        • Execução de serviços de manutenção residencial, pintura e pequenos reparos sob demanda direta de clientes;<br>
        • Atuação complementar com entregas urbanas rápidas, zelando pelo cumprimento de rotas e integridade dos itens.</p>
      </div>

      <h2>8. Como Preencher Plataformas de Recrutamento (Gupy, Kenoby)</h2>
      <p>Muitos sistemas automatizados tornam o campo "Nome da Empresa" de preenchimento obrigatório. Quando isso ocorrer, <strong>nunca invente um CNPJ nem use o nome de clientes privados</strong>. Preencha com:</p>
      <div class="card-grid">
        <div class="card">
          <p><strong>Opção 1:</strong> <code>Profissional Autônomo</code></p>
        </div>
        <div class="card">
          <p><strong>Opção 2:</strong> <code>Prestador de Serviços Independentes</code></p>
        </div>
      </div>
      <p>Os motores de busca de candidatos reconhecem essas nomenclaturas como trabalho autônomo legítimo, indexando as palavras-chave das tarefas sem gerar erros de validação cadastral.</p>
    </div>

    <div class="footer-running">
      <div>Applin Carreiras • Orientação Editorial para o Trabalhador</div>
      <div>Consulte também: <a href="https://applin.com.br/blog/curriculo-para-servicos-gerais">curriculo-para-servicos-gerais</a></div>
      <div>Página 4 de 6</div>
    </div>
  </div>

  <!-- PÁGINA 5: OS 5 MODELOS PRONTOS -->
  <div class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">GUIA DE TRABALHO AUTÔNOMO NO CURRÍCULO • PÁG. 5</div>
      </div>

      <h2>9. Os 5 Modelos Prontos de Descrição (Copie e Adapte)</h2>
      <p>Adapte os textos abaixo substituindo as tarefas e ferramentas por aquelas que você realmente dominava na sua rotina:</p>

      <!-- MODELO 1 -->
      <div class="model-box">
        <div class="model-header">
          <span class="model-title">Modelo 1: Manutenção Predial e Reparos Rápidos</span>
          <span class="model-tag">Ofícios Técnicos</span>
        </div>
        <p class="code-text">
          <strong>Prestador de Serviços de Manutenção Predial (Atuação Autônoma)</strong> | 2023 – 2024<br>
          • Execução de reparos elétricos básicos, substituição de disjuntores, tomadas e luminárias residenciais;<br>
          • Serviços de pintura de paredes, vedação hidráulica simples e alvenaria civil sob demanda;<br>
          • Planejamento e compra de insumos técnicos em diálogo direto com clientes particulares e condomínios.
        </p>
      </div>

      <!-- MODELO 2 -->
      <div class="model-box">
        <div class="model-header">
          <span class="model-title">Modelo 2: Auxiliar de Cozinha sem Registro Formal</span>
          <span class="model-tag">Alimentação & Hotelaria</span>
        </div>
        <p class="code-text">
          <strong>Auxiliar de Cozinha (Prestação de Serviços em Lanchonete e Eventos)</strong> | 2022 – 2023<br>
          • Apoio operacional no pré-preparo de alimentos, corte de legumes e montagem de pratos rápidos;<br>
          • Higienização rigorosa de bancadas, utensílios de corte e maquinários conforme normas de vigilância sanitária;<br>
          • Organização de estoque seco e câmaras frias em períodos de alta temporada e finais de semana.
        </p>
      </div>

      <!-- MODELO 3 -->
      <div class="model-box">
        <div class="model-header">
          <span class="model-title">Modelo 3: Apoio Operacional em Comércio Familiar</span>
          <span class="model-tag">Varejo & Atendimento</span>
        </div>
        <p class="code-text">
          <strong>Apoio Operacional em Comércio Familiar</strong> | 2023 – Atual | Salvador/BA<br>
          • Atendimento direto ao público no balcão, registro de pedidos e operação de caixa básico;<br>
          • Reposição de mercadorias em gôndolas, conferência de validades e organização do depósito interno;<br>
          • Recebimento e checagem de mercadorias enviadas por distribuidores locais.
        </p>
      </div>

      <!-- MODELO 4 -->
      <div class="model-box">
        <div class="model-header">
          <span class="model-title">Modelo 4: Entregador Independente / Motorista sob Demanda</span>
          <span class="model-tag">Logística & Transporte</span>
        </div>
        <p class="code-text">
          <strong>Entregador Independente / Motorista de Aplicativo Autônomo</strong> | 2021 – 2023<br>
          • Realização de coletas e entregas rápidas na região metropolitana com veículo próprio (CNH B com EAR);<br>
          • Gestão autônoma de rotas urbanas com apoio de GPS, priorizando o cumprimento de prazos de entrega;<br>
          • Manutenção preventiva regular do veículo e zelo total pela integridade física das encomendas.
        </p>
      </div>

      <!-- MODELO 5 -->
      <div class="model-box">
        <div class="model-header">
          <span class="model-title">Modelo 5: Cuidador / Acompanhante Domiciliar Autônomo</span>
          <span class="model-tag">Serviços Pessoais</span>
        </div>
        <p class="code-text">
          <strong>Acompanhante de Idosos (Atuação Autônoma Domiciliar)</strong> | 2020 – 2022 | Belo Horizonte/MG<br>
          • Apoio no auxílio a atividades de rotina diária, higiene pessoal, alimentação e locomoção preventiva;<br>
          • Acompanhamento responsável em consultas médicas, exames laboratoriais e caminhadas orientadas;<br>
          • Controle rigoroso de horários e dosagens de medicamentos orais prescritos pela equipe médica.
        </p>
      </div>
    </div>

    <div class="footer-running">
      <div>Applin Carreiras • Orientação Editorial para o Trabalhador</div>
      <div>Guia canônico: <a href="https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo">como-colocar-trabalho-autonomo-no-curriculo</a></div>
      <div>Página 5 de 6</div>
    </div>
  </div>

  <!-- PÁGINA 6: COMPROVAÇÃO, LGPD E CONTRACAPA -->
  <div class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">GUIA DE TRABALHO AUTÔNOMO NO CURRÍCULO • PÁG. 6</div>
      </div>

      <h2>10. Comprovação Ética na Entrevista e Conformidade com a LGPD</h2>
      <p>Durante o processo seletivo presencial, o candidato que declarou trabalho autônomo deve agir com tranquilidade. Recrutadores humanos compreendem a informalidade quando o relato é transparente e consistente:</p>

      <div class="card-grid">
        <div class="card">
          <div class="card-title">Provas Legítimas e Aceitas</div>
          <p>Recibos simples de quitação (RPA), notas fiscais de MEI, ordens de serviço assinadas por clientes, registros de viagens em aplicativos de transporte ou fotos de serviços executados com permissão.</p>
        </div>
        <div class="card">
          <div class="card-title">Proteção de Dados (LGPD)</div>
          <p>NUNCA coloque CPF, telefone ou dados privados de clientes no currículo aberto sem consentimento formal (Lei 13.709/18). Informe apenas que referências serão fornecidas sob demanda na entrevista.</p>
        </div>
      </div>

      <h2>11. Checklist Final do Currículo Autônomo</h2>
      <div class="callout callout-blue">
        <p>
          [ ] Substituiu a palavra "bicos" por um título técnico da função exercida?<br>
          [ ] Mencionou ferramentas, equipamentos e rotinas reais que você sabe explicar?<br>
          [ ] Informou o período aproximado de início e fim da atividade autônoma?<br>
          [ ] Evitou inventar CNPJ, clientes famosos ou vínculos CLT inexistentes?<br>
          [ ] Exportou o currículo em formato PDF vetorial com nome padronizado (Ex: <em>Curriculo-Carlos-Silva.pdf</em>)?
        </p>
      </div>

      <!-- BLOCO CONTRACAPA E QR CODE -->
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 6px; padding: 4mm 5mm; margin-top: 4mm; display: flex; align-items: center; justify-content: space-between;">
        <div style="max-width: 110mm;">
          <h3 style="font-size: 11pt; color: #0A2540; margin-bottom: 1.5mm;">Acesse o Acervo Canônico no Portal Applin</h3>
          <p style="font-size: 8.5pt; color: #475569; margin-bottom: 2mm;">Consulte os guias práticos atualizados, modelos para baixar e orientações de carreira sem jargões corporativos no portal oficial do Applin Carreiras.</p>
          <div style="font-size: 8pt; color: #64748B;">
            • Guia Canônico: <a href="https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo">applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo</a><br>
            • Guia de Envio por WhatsApp: <a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp">applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp</a><br>
            • Perfil Editorial do Autor: <a href="https://applin.com.br/autor/genildo-burgos">applin.com.br/autor/genildo-burgos</a>
          </div>
        </div>
        <div style="text-align: center; border-left: 1px solid #CBD5E1; padding-left: 5mm;">
          <div style="width: 100px; height: 100px; margin: 0 auto 2mm auto;">
            ${qrSvg}
          </div>
          <div style="font-size: 7.5pt; color: #64748B; font-weight: 600;">Aponte a câmera do celular</div>
        </div>
      </div>
    </div>

    <div class="footer-running">
      <div>Applin Carreiras • Publicação Oficial 2026</div>
      <div>Wikidata: <a href="https://www.wikidata.org/wiki/Q142264642">Q142264642</a></div>
      <div>Página 6 de 6</div>
    </div>
  </div>

</body>
</html>`;
}

async function main() {
  console.log('=== GERAÇÃO DO WHITEPAPER A4: TRABALHO AUTÔNOMO E BICOS NO CURRÍCULO (SCRIBD DR 90) ===\n');

  const htmlContent = await buildHtml();
  const htmlPath = path.join(docDir, 'Guia Pratico de Trabalho Autonomo e Bicos no Curriculo - Modelos e Enquadramento - Applin Carreiras.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  console.log('1. Layout HTML gerado com sucesso em:', htmlPath);

  const pdfFileName = 'Guia Pratico de Trabalho Autonomo e Bicos no Curriculo - Modelos e Enquadramento - Applin Carreiras.pdf';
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
    'https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'https://applin.com.br/blog/curriculo-para-servicos-gerais',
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
    console.log('\n>> TODOS OS QUALITY GATES DO PDF FORAM APROVADOS COM SUCESSO! <<');
  } else {
    console.warn('\n>> Atenção: Algum critério de validação do PDF falhou.');
  }

  // 5. Copiar para o diretório de artefatos da conversa para download/inspeção direta
  const artifactDir = 'C:\\Users\\GenildoBurgosBarros\\.gemini\antigravity\\brain\\2c2f0cc4-eee3-4129-8f33-e678c24ca0a2';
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
