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
  const qrSvg = await generateQrCodeSvg('https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Manual Prático de Candidatura por WhatsApp: Protocolo de Envio e Modelos — Applin Carreiras</title>
  <meta name="description" content="Manual oficial do Applin Carreiras para envio profissional de currículo por WhatsApp: exportação em PDF, privacidade na LGPD, prevenção contra golpes e mensagens funcionais prontas para copiar.">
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
      font-size: 26pt;
      font-weight: 700;
      margin-bottom: 4mm;
      letter-spacing: -0.5px;
    }
    .page-cover .subtitle {
      font-size: 12.5pt;
      color: #CBD5E1;
      font-weight: 400;
      line-height: 1.45;
      max-width: 160mm;
      margin-bottom: 8mm;
    }

    .section-title {
      font-size: 16pt;
      font-weight: 700;
      color: #0A2540;
      margin-bottom: 3.5mm;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-title::before {
      content: "";
      display: inline-block;
      width: 4px;
      height: 18px;
      background-color: #BA2221;
      border-radius: 2px;
    }

    p {
      font-size: 9.5pt;
      line-height: 1.5;
      color: #334155;
      margin-bottom: 3mm;
    }

    /* CARDS E DESTAQUES */
    .card-box {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-left: 4px solid #0A2540;
      padding: 3.5mm 4.5mm;
      border-radius: 4px;
      margin-bottom: 3.5mm;
    }
    .card-box.alert-red {
      border-left-color: #BA2221;
      background: #FEF2F2;
    }
    .card-box h4 {
      font-family: 'Source Serif 4', Georgia, serif;
      font-size: 10.5pt;
      color: #0A2540;
      margin-bottom: 1.5mm;
    }
    .card-box.alert-red h4 {
      color: #991B1B;
    }

    .table-clean {
      width: 100%;
      border-collapse: collapse;
      margin: 3.5mm 0;
      font-size: 8.8pt;
    }
    .table-clean th {
      background-color: #0A2540;
      color: #FFFFFF;
      font-weight: 600;
      text-align: left;
      padding: 2.5mm 3.5mm;
      border: 1px solid #0A2540;
    }
    .table-clean td {
      padding: 2.5mm 3.5mm;
      border: 1px solid #E2E8F0;
      color: #334155;
      vertical-align: top;
    }
    .table-clean tr:nth-child(even) td {
      background-color: #F8FAFC;
    }

    .badge-pill {
      display: inline-block;
      background-color: #E2E8F0;
      color: #0A2540;
      font-size: 7.5pt;
      font-weight: 700;
      padding: 1.5px 6px;
      border-radius: 3px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 2mm;
    }

    .link-editorial {
      color: #0A2540;
      font-weight: 600;
      text-decoration: underline;
      text-decoration-color: #BA2221;
      text-underline-offset: 2px;
    }
  </style>
</head>
<body>

  <!-- ==================== PÁGINA 1: CAPA ==================== -->
  <section class="page page-cover">
    <div>
      <div style="width: 140px; margin-bottom: 14mm;">
        ${darkLogoSvg}
      </div>
      <div class="badge-pill" style="background-color: #BA2221; color: #FFFFFF;">Manual Técnico Executivo • Edição 2026</div>
      <h1>Manual Prático de Candidatura por WhatsApp</h1>
      <div class="subtitle">Protocolo profissional de exportação em PDF, regras de etiqueta digital, conformidade com a LGPD e modelos prontos de mensagens para triagem operacional.</div>
    </div>

    <div>
      <div style="display: flex; gap: 18mm; align-items: flex-end; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 6mm;">
        <div style="flex: 1;">
          <div style="font-size: 9pt; text-transform: uppercase; letter-spacing: 1px; color: #94A3B8; margin-bottom: 2mm;">Autor & Organização</div>
          <div style="font-family: 'Source Serif 4', Georgia, serif; font-size: 13pt; font-weight: 700; color: #FFFFFF;">Genildo Burgos</div>
          <div style="font-size: 9pt; color: #CBD5E1; margin-top: 1mm;">Editor e Fundador do Applin Carreiras</div>
          <div style="font-size: 8.5pt; color: #94A3B8; margin-top: 3mm;">Portal Oficial: <a href="https://applin.com.br" style="color: #FFFFFF; font-weight: 600; text-decoration: none;">applin.com.br</a></div>
        </div>

        <div style="text-align: center; background: #FFFFFF; padding: 3mm; border-radius: 6px; width: 34mm;">
          <div style="width: 28mm; height: 28mm; margin: 0 auto;">
            ${qrSvg}
          </div>
          <div style="font-size: 6.5pt; font-weight: 700; color: #0A2540; margin-top: 1.5mm; text-transform: uppercase;">Acesse o Guia Web</div>
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== PÁGINA 2: O CENÁRIO E ERROS CRÍTICOS ==================== -->
  <section class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">Candidatura por WhatsApp • Diagnóstico</div>
      </div>

      <div class="section-title">O Recrutamento Móvel e os Gargalos de Triagem</div>
      <p>No Brasil, mais de 70% dos processos seletivos operacionais e de comércio iniciam-se via WhatsApp. Para o candidato, a ferramenta representa agilidade e economia de dados móveis. Contudo, a ausência de um padrão técnico transforma a rotina dos selecionadores em um fluxo caótico de mensagens ilegíveis e arquivos corrompidos.</p>

      <div class="card-box">
        <h4>O Princípio da Celeridade na Triagem</h4>
        <p style="margin-bottom: 0;">Recrutadores realizam a leitura inicial em menos de 30 segundos. Se o arquivo não abrir de imediato no celular ou exigir zoom para decifrar fotos tremidas, a candidatura é descartada sem avaliação de mérito.</p>
      </div>

      <div class="section-title" style="margin-top: 4mm;">Os 4 Erros Críticos que Eliminam Candidatos</div>

      <table class="table-clean">
        <thead>
          <tr>
            <th style="width: 28%;">Erro Frequente</th>
            <th style="width: 36%;">Impacto Técnico</th>
            <th style="width: 36%;">Solução Obrigatória</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Foto de papel impresso</strong></td>
            <td>Baixa nitidez, reflexos, sombras e perda total de OCR por algoritmos de triagem.</td>
            <td>Exportar como arquivo PDF vetorial direto do editor ou aplicativo do celular.</td>
          </tr>
          <tr>
            <td><strong>Arquivo Word (.docx)</strong></td>
            <td>Quebra de layout no visualizador móvel por ausência de fontes do sistema.</td>
            <td>Usar PDF para fixar as coordenadas de cada elemento e tipografia na folha.</td>
          </tr>
          <tr>
            <td><strong>Mensagem solta ("Oi")</strong></td>
            <td>Gera atrito e exige tempo do recrutador apenas para saber a vaga pretendida.</td>
            <td>Enviar apresentação completa com nome, cargo e PDF em uma mensagem única.</td>
          </tr>
          <tr>
            <td><strong>Nome de arquivo genérico</strong></td>
            <td>Arquivos com nome <code>curriculo.pdf</code> somem na pasta de downloads do RH.</td>
            <td>Salvar como <code>Curriculo-Nome-Sobrenome-Cargo.pdf</code> antes do envio.</td>
          </tr>
        </tbody>
      </table>

      <p style="margin-top: 3mm;">O candidato que compreende a rotina de quem avalia e envia um documento legível ganha vantagem imediata em relação à concorrência.</p>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Document Stacking</span>
      <span>Página 2 de 6 • <a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp">applin.com.br</a></span>
    </div>
  </section>

  <!-- ==================== PÁGINA 3: ANATOMIA DA MENSAGEM PERFEITA ==================== -->
  <section class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">Candidatura por WhatsApp • Estrutura</div>
      </div>

      <div class="section-title">A Estrutura dos Quatro Elementos Essenciais</div>
      <p>Uma mensagem funcional de candidatura deve conter entre 3 e 4 frases objetivas. Mais do que isso gera cansaço visual; menos do que isso soa como amadorismo.</p>

      <div class="card-box" style="border-left-color: #0A2540; background-color: #F8FAFC;">
        <h4>1. Identificação e Cargo Pretendido</h4>
        <p style="margin-bottom: 0;">Inicie com uma saudação formal e seu nome completo. Cite expressamente o cargo ou código da vaga e onde o anúncio foi encontrado.</p>
      </div>

      <div class="card-box" style="border-left-color: #0A2540; background-color: #F8FAFC;">
        <h4>2. Resumo de Qualificações em Duas Linhas</h4>
        <p style="margin-bottom: 0;">Destaque o tempo de atuação na função, certificações técnicas essenciais e equipamentos dominados. Evite listas genéricas de adjetivos pessoais.</p>
      </div>

      <div class="card-box" style="border-left-color: #0A2540; background-color: #F8FAFC;">
        <h4>3. Disponibilidade de Horário e Início</h4>
        <p style="margin-bottom: 0;">Informe com clareza a disponibilidade para turnos (escala 12x36, comercial ou noturno) e facilidade de locomoção para a região da empresa.</p>
      </div>

      <div class="card-box" style="border-left-color: #0A2540; background-color: #F8FAFC;">
        <h4>4. Chamada para o Anexo e Cortesia</h4>
        <p style="margin-bottom: 0;">Aponte a presença do arquivo PDF anexado e coloque-se à disposição para comparecer a uma entrevista presencial ou por chamada de vídeo.</p>
      </div>

      <div class="section-title" style="margin-top: 3mm;">Regras de Etiqueta e Horário de Envio</div>
      <p>O WhatsApp é um aplicativo de uso pessoal, mas a relação de seleção é corporativa. Respeite sempre a janela útil:</p>
      <ul style="padding-left: 5mm; font-size: 9pt; color: #334155; line-height: 1.55;">
        <li><strong>Dias e horários recomendados:</strong> Segunda a sexta-feira, das 08h30 às 17h30.</li>
        <li><strong>Fins de semana e noites:</strong> Proibido enviar mensagens após as 18h ou aos domingos.</li>
        <li><strong>Áudios e figurinhas:</strong> Jamais envie mensagens de voz ou figurinhas no chat seletivo.</li>
      </ul>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Document Stacking</span>
      <span>Página 3 de 6 • <a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp">applin.com.br</a></span>
    </div>
  </section>

  <!-- ==================== PÁGINA 4: MODELOS PRONTOS PARA COPIAR ==================== -->
  <section class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">Candidatura por WhatsApp • Templates</div>
      </div>

      <div class="section-title">Modelos Prontos para Copiar e Adaptar</div>
      <p>Adapte os textos abaixo substituindo as informações entre colchetes pelos seus dados reais:</p>

      <div class="card-box">
        <h4>Modelo 1: Vaga Divulgada Publicamente</h4>
        <p style="font-style: italic; color: #1E293B; margin-bottom: 0;">
          "Olá, bom dia! Meu nome é [Nome Completo]. Gostaria de me candidatar à oportunidade de [Nome do Cargo], anunciada no [local do anúncio]. Possuo [tempo] anos de experiência em [área/atividades principais] e disponibilidade total para início imediato. Segue anexo meu currículo completo em formato PDF. Agradeço pela oportunidade e fico à disposição para conversar."
        </p>
      </div>

      <div class="card-box">
        <h4>Modelo 2: Candidatura por Indicação Profissional</h4>
        <p style="font-style: italic; color: #1E293B; margin-bottom: 0;">
          "Olá, boa tarde! Meu nome é [Nome Completo]. Entro em contato por indicação do [Nome de quem indicou], que me avisou sobre a vaga de [Cargo] na [Nome da Empresa]. Tenho experiência consolidada em [destacar 2 competências ou rotinas] e resido próximo à unidade. Encaminho meu currículo em PDF anexo para avaliação. Muito obrigado pelo tempo e consideração."
        </p>
      </div>

      <div class="card-box">
        <h4>Modelo 3: Banco de Talentos ou Comércio Local</h4>
        <p style="font-style: italic; color: #1E293B; margin-bottom: 0;">
          "Olá, bom dia! Meu nome é [Nome Completo] e sou morador do bairro [Bairro/Cidade]. Acompanho o trabalho da [Nome da Empresa] e gostaria de disponibilizar meu currículo para oportunidades no setor de [Atendimento / Estoque / Portaria]. Segue meu currículo em PDF em anexo. Caso surja uma vaga com meu perfil, será uma honra participar do processo seletivo. Excelente semana!"
        </p>
      </div>

      <p style="font-size: 8.5pt; color: #64748B; margin-top: 2mm;">
        Consulte mais variações e modelos segmentados no portal: <a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp" class="link-editorial">Guia de Mensagens Prontas para WhatsApp</a>.
      </p>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Document Stacking</span>
      <span>Página 4 de 6 • <a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp">applin.com.br</a></span>
    </div>
  </section>

  <!-- ==================== PÁGINA 5: PRIVACIDADE E SEGURANÇA ==================== -->
  <section class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">Candidatura por WhatsApp • Segurança Jurídica</div>
      </div>

      <div class="section-title">Privacidade na LGPD e Prevenção Contra Fraudes</div>
      <p>O envio de documentos por aplicativos exige cautela. A Lei Geral de Proteção de Dados (Lei nº 13.709/2018) estabelece o princípio da minimização, garantindo que o candidato não deve fornecer dados civis excessivos antes da contratação formal.</p>

      <div class="card-box alert-red">
        <h4>Alerta Máximo: O Golpe da Falsa Vaga de Emprego</h4>
        <p style="margin-bottom: 0;">Criminosos criam anúncios falsos no WhatsApp e solicitam dinheiro para "taxa de exame admissional", "compra de uniforme" ou "emissão de certificado de triagem". Essa prática tipifica o crime de estelionato (Art. 171 do Código Penal). <strong>Nenhuma empresa idônea cobra qualquer valor de candidatos para participar de processos seletivos.</strong></p>
      </div>

      <div class="section-title" style="margin-top: 4mm;">Checklist de Minimização de Dados no WhatsApp</div>

      <table class="table-clean">
        <thead>
          <tr>
            <th style="width: 50%;">O que MANTER no Currículo Inicial</th>
            <th style="width: 50%;">O que NUNCA Enviar pelo WhatsApp</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Nome completo e telefone com DDD</td>
            <td>Número de CPF, RG ou Título de Eleitor</td>
          </tr>
          <tr>
            <td>Cidade e Estado de residência</td>
            <td>Endereço completo com número de casa e CEP</td>
          </tr>
          <tr>
            <td>E-mail profissional atualizado</td>
            <td>Dados bancários ou fotos de cartões de banco</td>
          </tr>
          <tr>
            <td>Histórico profissional e capacitações</td>
            <td>Fotos da Carteira de Trabalho física ou digital</td>
          </tr>
        </tbody>
      </table>

      <p style="margin-top: 3mm;">Exigências abusivas de antecedentes criminais ou documentos civis violam o artigo 373-A da CLT. Entregue documentos oficiais somente após a aprovação formal na entrevista.</p>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Document Stacking</span>
      <span>Página 5 de 6 • <a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp">applin.com.br</a></span>
    </div>
  </section>

  <!-- ==================== PÁGINA 6: CONCLUSÃO E REFERÊNCIAS ==================== -->
  <section class="page">
    <div>
      <div class="header-running">
        <div class="brand-label">applin <span class="dot"></span> CARREIRAS</div>
        <div class="doc-title">Candidatura por WhatsApp • Referências</div>
      </div>

      <div class="section-title">Checklist Final de Envio e Fontes Oficiais</div>
      <p>Antes de apertar o botão de envio no WhatsApp, revise os cinco pontos de controle técnico:</p>

      <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 4mm; border-radius: 4px; margin-bottom: 5mm;">
        <ul style="padding-left: 5mm; font-size: 9.5pt; color: #1E293B; line-height: 1.65;">
          <li>[ ] O arquivo foi salvo em formato <strong>PDF</strong> com texto selecionável?</li>
          <li>[ ] O nome do arquivo contém seu <strong>Nome e Cargo</strong> (sem caracteres especiais)?</li>
          <li>[ ] O arquivo foi anexado pela opção <strong>"Documento"</strong> (e não "Galeria")?</li>
          <li>[ ] O texto de apresentação é curto, cordial e indica a vaga de interesse?</li>
          <li>[ ] O envio está ocorrendo em <strong>dia útil e horário comercial</strong>?</li>
        </ul>
      </div>

      <div class="section-title">Acervo de Autoridade do Applin Carreiras</div>
      <p>Este whitepaper é parte da esteira aberta de capacitação profissional do Applin. Consulte os guias canônicos de referência:</p>

      <div class="card-box" style="margin-bottom: 2.5mm;">
        <h4><a href="https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp" class="link-editorial">Como Enviar Currículo pelo WhatsApp: 7 Mensagens Prontas</a></h4>
        <p style="margin-bottom: 0; font-size: 8.5pt;">Guia completo com modelos para comércio, serviços essenciais, primeiro emprego e recolocação.</p>
      </div>

      <div class="card-box" style="margin-bottom: 2.5mm;">
        <h4><a href="https://applin.com.br/blog/curriculo-para-servicos-gerais" class="link-editorial">Guia de Currículo para Serviços Gerais e Manutenção</a></h4>
        <p style="margin-bottom: 0; font-size: 8.5pt;">Estruturação de competências práticas, normas de segurança e realizações em ofícios essenciais.</p>
      </div>

      <div class="card-box" style="margin-bottom: 2.5mm;">
        <h4><a href="https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats" class="link-editorial">Modelos de Currículo Amigáveis para Robôs ATS</a></h4>
        <p style="margin-bottom: 0; font-size: 8.5pt;">Engenharia de leitura de parsers e eliminação de layouts de duas colunas que quebram a leitura.</p>
      </div>

      <div class="card-box">
        <h4><a href="https://applin.com.br/autor/genildo-burgos" class="link-editorial">Perfil do Autor: Genildo Burgos</a></h4>
        <p style="margin-bottom: 0; font-size: 8.5pt;">Fundador do Applin Carreiras, pesquisador de empregabilidade e governança de dados no trabalho.</p>
      </div>
    </div>

    <div class="footer-running">
      <span>Metodologia Aberta Applin Carreiras • Distribuição Autorizada</span>
      <span>Página 6 de 6 • <a href="https://applin.com.br">applin.com.br</a></span>
    </div>
  </section>

</body>
</html>`;
}

async function main() {
  console.log('--- Iniciando Geração do Whitepaper PDF (WhatsApp Document Stacking) ---');

  const htmlContent = await buildHtml();
  const htmlPath = path.join(docDir, 'manual-candidatura-whatsapp-applin.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  console.log('1. Layout HTML gerado com sucesso em:', htmlPath);

  const pdfFileName = 'Manual Pratico de Candidatura por WhatsApp - Protocolo de Envio e Modelos - Applin Carreiras.pdf';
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
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'https://applin.com.br/blog/curriculo-para-servicos-gerais',
    'https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats',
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

  // 5. Copiar para o diretório de artefatos da conversa para download/inspeção direta
  const artifactDir = 'C:\\Users\\GenildoBurgosBarros\\.gemini\\antigravity\\brain\\8ffb0091-cabb-41bd-86ed-c8ff52210b69';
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
