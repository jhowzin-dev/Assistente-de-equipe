<div align="center">

<img src="./img/logo.svg" alt="OpsChat" width="140" />

# OpsChat

### Status operacional no Microsoft Teams — sem sair do chat

Bot nativo para times de engenharia. Consultas de tarefas, saúde de serviços, deploys, documentação e incidentes em um único lugar.

<br/>

![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Teams SDK](https://img.shields.io/badge/Teams%20SDK-v2-6264A7?style=flat-square)
![Agents Toolkit](https://img.shields.io/badge/M365%20Agents%20Toolkit-ready-0078D4?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)

<br/>

**[Começar em 2 minutos](#instalação-e-execução)** · **[Comandos](#comandos)** · **[Arquitetura](#arquitetura)**

</div>

---

## O problema

Times de engenharia perdem tempo alternando entre Planner, Azure DevOps, Monitor, documentação e ferramentas de incidentes só para obter status operacional rápido.

Cada troca de contexto custa foco. Cada ferramenta a mais aumenta o atrito do dia a dia.

## A solução

**OpsChat** concentra as consultas operacionais dentro do Microsoft Teams — no mesmo lugar em que o time já está conversando.

Um comando. Uma resposta clara. Fonte explícita. Sem sair do chat.

| Antes | Com OpsChat |
| --- | --- |
| Abrir várias ferramentas para ver tarefas, status e deploys | Comandos padronizados no chat do Teams |
| Perder contexto entre mensagens e conversas | Estado isolado por conversa |
| Informação espalhada e inconsistente | Interface unificada com respostas estruturadas |
| Começar um bot Teams do zero é lento | Base pronta com Playground, debug e estrutura extensível |

---

## Para quem é

| Perfil | Valor |
| --- | --- |
| **Engenheiros e times de desenvolvimento** | Status operacional sem sair do Teams |
| **Tech leads** | Visibilidade rápida do time e dos serviços |
| **Equipes em Microsoft 365** | Experiência nativa (chat pessoal, canais e group chats) |

---

## Comandos

### Operacionais

Respostas estruturadas com metadados explícitos (`[COMANDO]`, `[FONTE]`, `[ATUALIZADO EM]`).

| Comando | Entrega |
| --- | --- |
| `/tarefas` | Tarefas simuladas (mock) |
| `/status` | Status simulado dos serviços |
| `/deploys` | Últimos deploys simulados |
| `/doc` | Busca em documentos simulados |
| `/incidentes` | Incidentes simulados |

Nesta versão os comandos operacionais usam dados mock (`src/data/mock/`) e declaram `[FONTE: mock]`.

### Diagnóstico e suporte

| Comando | Função |
| --- | --- |
| `/runtime` | Versões de Node e SDK em execução |
| `/diag` | Activity completa recebida do Teams |
| `/state` | Estado atual da conversa (JSON) |
| `/count` | Contador de mensagens da conversa |
| `/reset` | Limpa o estado da conversa |

### Conversação

Qualquer mensagem livre recebe resposta com contador por conversa. O estado é isolado por `conversationId` — cada conversa mantém seu próprio contexto.

---

## Como funciona

```mermaid
flowchart LR
    U["Usuário"] --> T["Microsoft Teams"]
    T --> B["OpsChat"]
    B --> R{Roteador}
    R -->|comandos operacionais| O["Respostas estruturadas"]
    R -->|diagnóstico| D["Inspeção e suporte"]
    R -->|mensagem livre| E["Resposta com estado"]
    O --> U
    D --> U
    E --> U
```

### Fluxo de uma mensagem

```mermaid
sequenceDiagram
    participant U as Usuário
    participant T as Teams
    participant B as src/bot/app.ts
    participant C as src/commands/
    participant D as src/data/
    participant S as LocalStorage

    U->>T: Envia "/tarefas" ou mensagem livre
    T->>B: Activity (message)
    B->>B: stripMentionsText + normalizeText + parseCommand
    B->>S: Lê estado por conversationId
    S-->>B: { count }
    B->>C: routeCommand(request)
    C->>D: Consulta OperationsRepository
    D-->>C: Dados mock
    C-->>B: CommandResult ({ text, card?, nextCount?, reset? })
    B->>S: Atualiza contador ou apaga estado (/reset)
    B-->>T: Texto ou mensagem com Adaptive Card
    T-->>U: Exibe no chat
```

1. `src/bot/app.ts` recebe a activity do Teams SDK e delega ao handler criado em `src/bot/message-handler.ts`, que normaliza o texto com `src/commands/parse.ts`.
2. O estado da conversa é lido por `conversationId` via `src/bot/conversation-state.ts`.
3. `src/commands/router.ts` escolhe o handler do comando. Comandos operacionais consultam o contrato `OperationsRepository`; comandos de diagnóstico usam estado, activity ou runtime.
4. O handler devolve um `CommandResult` com texto e, quando existe, o Adaptive Card montado por `src/cards/builders.ts`.
5. `src/bot/message-handler.ts` persiste o novo contador (ou apaga o estado em `/reset`) e envia a resposta ao Teams.

Parsing, roteamento e handlers não conhecem os dados mock: a ligação com `src/data/mock/` acontece em `src/commands/index.ts`, permitindo trocar a implementação de `OperationsRepository` sem reescrever os comandos.

---

## Arquitetura

Aplicação única em **Node.js 22 + TypeScript**, construída sobre o **Teams SDK v2** e o **Microsoft 365 Agents Toolkit**.

| Camada | Tecnologia | Papel |
| --- | --- | --- |
| Runtime | Node.js 22 | Execução |
| Linguagem | TypeScript 5.8 | Tipagem estática |
| Framework | Teams SDK v2 | Activities, handlers e servidor |
| Estado | LocalStorage por `conversationId` | Isolamento de contexto |
| Identidade | Managed Identity / App Registration | Auth quando configurada |
| Empacotamento | Microsoft 365 Agents Toolkit | Scaffold, Playground e publicação |
| Manifesto | `appPackage/manifest.json` | Identidade e comandos no Teams |

### Camadas do código (monólito modular)

```mermaid
flowchart TB
    subgraph src["src/"]
        BOT["bot/<br/>Teams SDK · auth · estado · envio"]
        CMD["commands/<br/>parsing · roteamento · handlers"]
        DATA["data/<br/>OperationsRepository + mock"]
        CARDS["cards/<br/>builders + templates"]
    end

    BOT --> CMD
    CMD --> DATA
    CMD --> CARDS
```

`src/bot/` concentra toda a integração com o Teams SDK e autenticação; `src/commands/` isola parsing, roteamento e um handler por comando; `src/data/` define o contrato de dados e sua implementação mock; `src/cards/` mantém builders e templates dos Adaptive Cards. O harness de desenvolvimento (`.opencode/`, `AGENTS.md` e `evals/`) fica separado do código de execução.

### Componentes (desenvolvimento local)

```mermaid
flowchart TB
    subgraph local["Ambiente local"]
        PG["Agents Playground<br/>localhost:56150"]
        BOT["OpsChat<br/>127.0.0.1:3978"]
        LS[("LocalStorage")]
    end

    DEV["Desenvolvedor"] --> PG
    PG <-->|activities| BOT
    BOT --> LS
```

### Princípios

- **Fonte explícita** — cada resposta operacional declara a origem dos dados
- **Estado isolado** — conversas não se misturam
- **Comandos como contrato** — interface estável e previsível
- **Base extensível** — handlers independentes por comando e dados atrás do contrato `OperationsRepository`
- **Documentação em pt-BR · código em inglês**

---

## Instalação e execução

### Pré-requisitos

- Node.js **22**
- Microsoft 365 Agents Toolkit (VS Code ≥ 5.0 ou CLI)
- VS Code (recomendado para debug)

### Setup

```bash
git clone https://github.com/jhowzin-dev/Assistente-de-equipe.git
cd Assistente-de-equipe
npm install
```

### Rodar no Playground

```bash
npm run dev:teamsfx:playground
```

Ou pressione **F5** no VS Code → **Debug in Microsoft 365 Agents Playground**.

Acesse **http://localhost:56150** e converse com o bot.

| Serviço | Endereço |
| --- | --- |
| Agents Playground | `http://localhost:56150` |
| Endpoint do bot | `http://127.0.0.1:3978` |

> No Playground local não são necessárias credenciais Azure. Variáveis ficam em `env/` — nunca versione segredos.

### Build e testes

```bash
npm run build   # compila TypeScript para dist/
npm test        # compila e executa os testes com node:test
```

Os testes cobrem normalização e parsing, roteamento, comandos operacionais e de diagnóstico, builders de Adaptive Cards, estado por conversa, fluxo do handler (persistência do contador, `/reset`, envio de card e fallback de erro) e aderência do `appPackage/manifest.json` aos comandos implementados.

---

## Segurança

- Estado por conversa evita cruzamento de contexto entre usuários
- Respostas operacionais marcam a fonte dos dados de forma explícita
- Estrutura preparada para Managed Identity e App Registration
- Segredos e tokens **nunca** devem ser commitados

---

## Estrutura do repositório

```text
.
├── src/
│   ├── index.ts                 # Ponto de entrada: proxy + start do app
│   ├── proxy.ts                 # Suporte a proxy HTTP no tráfego de saída
│   ├── config.ts                # Variáveis de autenticação por ambiente
│   ├── bot/
│   │   ├── app.ts               # Teams SDK, autenticação e registro do handler
│   │   ├── message-handler.ts   # Parsing, roteamento, estado, envio e fallback de erro
│   │   └── conversation-state.ts# Estado por conversationId sobre LocalStorage
│   ├── commands/
│   │   ├── index.ts             # Composition root: liga o router ao mock
│   │   ├── router.ts            # Roteamento e ordem dos comandos
│   │   ├── parse.ts             # Normalização de texto e parsing de comando
│   │   ├── types.ts             # Contratos de request/resultado
│   │   ├── format.ts            # Cabeçalho padrão de resposta mock
│   │   ├── errors.ts            # Erro de argumento inválido
│   │   ├── fallback.ts          # Echo, comando desconhecido e mensagem vazia
│   │   ├── operational/         # Handlers de /ajuda, /tarefas, /status, /deploys, /doc, /incidentes
│   │   └── diagnostic/          # Handlers de /runtime, /diag, /state, /count, /reset
│   ├── data/
│   │   ├── types.ts             # Tipos das entidades de leitura
│   │   ├── ports.ts             # Contrato OperationsRepository
│   │   └── mock/                # Fixtures e implementação mock do contrato
│   └── cards/
│       ├── builders.ts          # Builders dos Adaptive Cards (recebem os dados)
│       └── templates/           # Templates JSON dos cards
├── tests/                       # Testes automatizados com node:test
├── appPackage/                  # Manifesto e ícones do app Teams
├── env/                         # Variáveis por ambiente
├── infra/                       # Templates Bicep (Azure)
├── m365agents*.yml              # Ciclo de vida do Agents Toolkit
└── img/                         # Assets visuais
```

### Responsabilidades das camadas

| Pasta/arquivo | Responsabilidade |
| --- | --- |
| `src/bot/` | Integração com Teams SDK, ciclo de vida, autenticação, envio de mensagens e estado da conversa |
| `src/commands/` | Parsing, roteamento e handlers independentes por comando |
| `src/data/` | Tipos e contrato `OperationsRepository`; implementação mock isolada em `data/mock/` |
| `src/cards/` | Builders e templates de Adaptive Cards, sem lógica de comando |
| `src/index.ts` | Ponto de entrada da aplicação |
| `src/proxy.ts` | Proxy HTTP para tráfego de saída quando variáveis de proxy estão definidas |
| `tests/` | Testes com `node:test` executados por `npm test` |

---

<div align="center">

**OpsChat** — status operacional onde o time já está.

<br/>

[MIT License](LICENSE)

</div>
