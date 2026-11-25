# A Engenharia por Trás do Parsing de Freelancers e Projetos Autônomos em ATS: Por que Extratores Quebram Sem Empresa Formal (e Como Resolver)

*Por Genildo Burgos*

Se você atua com desenvolvimento de software, dados ou infraestrutura, é muito provável que em algum momento da carreira tenha acumulado períodos trabalhando por conta própria: prestando serviços pontuais para clientes locais, desenvolvendo projetos freelance, sustentando microsserviços próprios ou fazendo "bicos" técnicos de manutenção e automação.

No entanto, quando chega o momento de aplicar para uma vaga formal de tecnologia ou engenharia em plataformas corporativas (como Gupy, Kenoby, Workable, Greenhouse ou Lever), um fenômeno bizarro e silencioso costuma acontecer:

> O candidato possui cinco anos de experiência prática real com Node.js, Python, PostgreSQL e Docker, mas é sumariamente reprovado na triagem inicial em menos de dez minutos, com um score de aderência inferior a 30%.

Ao contrário do que a maioria pensa, isso raramente decorre de falta de qualificação técnica ou de preconceito humano inicial. O problema reside na **arquitetura dos parsers de ATS** e na forma como modelos de Reconhecimento de Entidades Nomeadas (NER — *Named Entity Recognition*) tentam decompor o currículo em tuplas relacionais de experiência profissional.

Neste artigo, vamos dissecar o funcionamento desses motores de extração, entender por que a ausência de uma entidade formal de "Empresa" corrompe a árvore sintática do parser e como estruturar experiências autônomas de forma semanticamente blindada.

---

## 1. A anatomia do parsing de experiência profissional

A grande maioria dos sistemas modernos de recrutamento utiliza pipelines de processamento de linguagem natural (NLP) híbridos — combinando parsers heurísticos baseados em expressões regulares com modelos pré-treinados de NER (como Spacy, BERT ou modelos LLM leves via API) — para converter o arquivo PDF/DOCX enviado pelo usuário em um JSON padronizado.

O parser espera mapear rigidamente cada experiência profissional em uma estrutura quadridimensional:

```typescript
interface WorkExperience {
  organization: string; // Entidade: ORG / COMPANY
  jobTitle: string;     // Entidade: TITLE / ROLE
  dateRange: {
    startDate: string;  // ISO 8601 ou MM/YYYY
    endDate: string | "present";
  };
  responsibilities: string[]; // Tokens de stack, libs e ações
}
```

Para que o algoritmo atribua as palavras-chave e competências (*skills*) ao período temporal correto, ele precisa de uma **âncora sintática** (`organization` ou `jobTitle`). 

Quando o extrator identifica um título corporativo tradicional e um CNPJ ou nome de empresa reconhecível (ex: *"Banco Santander"*, *"Mercado Livre"* ou *"Startup X Ltda"*), a fronteira da entidade é demarcada com facilidade. Todas as sentenças subsequentes até o próximo cabeçalho de data são associadas àquele nó da árvore.

---

## 2. O colapso do parser diante de "Projetos Avulsos" ou "Freela"

Quando um desenvolvedor ou profissional técnico atuou de forma autônoma e formata o documento de maneira descuidada, o extrator colapsa. Veja os dois cenários de quebra mais frequentes em esteiras reais:

### Cenário A: Omissão total do campo de organização
O profissional escreve no documento:

```text
Desenvolvedor Full Stack Freelance
2022 - 2024
Criação de APIs em NestJS, PostgreSQL e React para clientes locais.
```

* **O que acontece no parser:** Como o modelo não encontra uma entidade correspondente a `ORG` nas primeiras linhas após a quebra de bloco, o peso probabilístico do nó despenca. Em engines heurísticas mais rígidas, o parser simplesmente **ignora o bloco inteiro**, tratando o texto como ruído ou resumo genérico. Resultado: 2 anos de experiência simplesmente desaparecem do cálculo de tempo de carreira.

### Cenário B: Sangria de contexto (Context Bleeding)
Em parsers baseados em grafos de dependência, a ausência de uma fronteira explícita de organização faz com que o texto da experiência autônoma seja fundido com a experiência anterior:

```json
{
  "workExperience": [
    {
      "organization": "Empresa Anterior CLT",
      "jobTitle": "Analista Júnior",
      "dateRange": { "startDate": "2020-01", "endDate": "2021-12" },
      "responsibilities": [
        "Suporte a sistemas legados em Java",
        "Desenvolvedor Full Stack Freelance",
        "Criação de APIs em NestJS e React"
      ]
    }
  ]
}
```

O sistema atribui tecnologias modernas que você aprendeu no trabalho autônomo ao seu cargo júnior antigo de anos atrás. Se a vaga atual exige *"2 anos de experiência recente comprovada em NestJS"*, a regra de corte de pontuação descarta o perfil porque o algoritmo assume que a tecnologia foi usada apenas até 2021.

---

## 3. Como estruturar a tupla semântica para bater 100% de extração

Para que qualquer extrator (seja uma biblioteca open-source em Python ou o motor proprietário de um grande ATS nacional) indexe a experiência autônoma com integridade, o documento precisa fornecer explicitamente as 4 âncoras esperadas:

```text
[ÂNCORA 1: FUNÇÃO TÉCNICA]   Desenvolvedor Full Stack (Atuação Autônoma)
[ÂNCORA 2: ORGANIZAÇÃO]      Prestação de Serviços Independentes / Freelancer
[ÂNCORA 3: PERÍODO PRECISO]  03/2022 – 11/2024 | Remoto
[ÂNCORA 4: ENTREGAS & STACK] 
* Arquitetura e desenvolvimento de microsserviços em Node.js (TypeScript) e PostgreSQL;
* Implementação de pipelines de CI/CD com Docker e GitHub Actions para pequenos negócios;
* Integração de gateways de pagamento (PIX e cartão) sob demanda direta de clientes.
```

### Por que esse formato funciona?
1. **Fornece uma entidade nominal no campo esperado:** Preencher a organização com `"Prestação de Serviços Independentes"` ou `"Profissional Autônomo"` satisfaz o slot obrigatório de `organization`, impedindo que o validador descarte o nó;
2. **Normalização de datas:** O formato numérico `MM/AAAA` ou o nome do mês por extenso seguido do ano (`Março de 2022 – Novembro de 2024`) é reconhecido nativamente por bibliotecas de data parsing sem ambiguidade;
3. **Sentenças iniciadas por verbos de ação com substantivos técnicos:** Permite que o modelo de NLP extraia as ferramentas (*Node.js*, *Docker*, *PostgreSQL*) e as associe com peso positivo à função técnica.

Para quem quiser ver mais exemplos práticos adaptados para diferentes ofícios técnicos e operacionais (como manutenção, eletricidade e serviços gerais), a redação do Applin Carreiras documentou a pesquisa completa com modelos abertos em:
https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo

Para entender como essa mesma lógica de parsing afeta layouts visualmente complexos gerados em ferramentas de design, veja também o estudo complementar:
https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats

---

## 4. Discussão aberta

Quem aqui já precisou plugar parsers de PDF (`pdfminer`, `PyPDF2`, `Tesseract` ou modelos de LLM) em esteiras de RH ou recrutamento? 

Vocês já notaram com que frequência modelos de NER quebram quando o candidato não tem um histórico perfeitamente linear em empresas tradicionais? Como a sua equipe tem tratado a normalização desse tipo de payload?

---

*Artigo publicado originalmente no TabNews por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*
