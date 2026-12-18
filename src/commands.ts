import statusCardTemplate from "../cards/status-card.json";
import tarefasCardTemplate from "../cards/tarefas-card.json";

export interface ConversationState {
  count: number;
}

export interface RuntimeInfo {
  nodeversion: string;
  sdkversion: string;
}

export interface Tarefa {
  id: string;
  titulo: string;
  vencimento: string;
  status: string;
  link: string;
}

export interface Deploy {
  pipeline: string;
  ambiente: string;
  status: string;
  versao: string;
  horario: string;
}

export interface Documento {
  id: string;
  titulo: string;
  resumo: string;
  link: string;
  atualizadoEm: string;
  tags: string[];
}

export interface Incidente {
  id: string;
  severidade: string;
  servico: string;
  status: string;
  responsavel: string;
  proximaAcao: string;
  abertoEm: string;
}

export interface ServicoStatus {
  nome: string;
  status: string;
  observacao: string;
}

export type JsonObject = Record<string, any>;

export const MOCK_UPDATED_AT = "2026-10-20T00:00:00Z";

const INVISIBLE_CHARS = /[\u00AD\u200B-\u200D\u2060\uFEFF]/g;

export const TAREFAS: Tarefa[] = [
  {
    id: "TAR-42",
    titulo: "Revisar PR #42",
    vencimento: "2026-10-25",
    status: "em andamento",
    link: "https://example.com/planner/tarefas/TAR-42",
  },
  {
    id: "TAR-43",
    titulo: "Atualizar documentação",
    vencimento: "2026-10-28",
    status: "pendente",
    link: "https://example.com/planner/tarefas/TAR-43",
  },
  {
    id: "TAR-44",
    titulo: "Planejar sprint",
    vencimento: "2026-11-01",
    status: "pendente",
    link: "https://example.com/planner/tarefas/TAR-44",
  },
];

export const STATUS_SERVICOS: ServicoStatus[] = [
  {
    nome: "API principal",
    status: "operacional",
    observacao: "Resposta simulada para desenvolvimento.",
  },
  {
    nome: "Banco de dados",
    status: "operacional",
    observacao: "Conexões estáveis na simulação.",
  },
  {
    nome: "Fila de jobs",
    status: "degradado",
    observacao: "Atraso simulado de 2 minutos.",
  },
];

export const DEPLOYS: Deploy[] = [
  {
    pipeline: "assistente-equipe-api",
    ambiente: "produção",
    status: "sucesso",
    versao: "1.2.3",
    horario: "2026-10-18T14:30:00Z",
  },
  {
    pipeline: "assistente-equipe-api",
    ambiente: "staging",
    status: "falhou",
    versao: "1.2.4-rc.1",
    horario: "2026-10-19T09:15:00Z",
  },
  {
    pipeline: "assistente-equipe-web",
    ambiente: "produção",
    status: "sucesso",
    versao: "0.9.7",
    horario: "2026-10-17T18:05:00Z",
  },
];

export const DOCUMENTOS: Documento[] = [
  {
    id: "DOC-001",
    titulo: "Guia de uso do bot Teams",
    resumo: "Comandos /reset, /count, /diag, /state e /runtime.",
    link: "https://example.com/docs/guia-bot-teams",
    atualizadoEm: "2026-10-15",
    tags: ["bot", "teams", "comandos", "runtime"],
  },
  {
    id: "DOC-002",
    titulo: "Padrões de mensagens e Adaptive Cards",
    resumo: "Convenções para respostas simples, cards acionáveis e fallback textual.",
    link: "https://example.com/docs/adaptive-cards",
    atualizadoEm: "2026-10-16",
    tags: ["adaptive", "cards", "mensagens", "teams"],
  },
  {
    id: "DOC-003",
    titulo: "Runbook de incidentes",
    resumo: "Procedimento de resposta, severidade e recuperação.",
    link: "https://example.com/docs/runbook-incidentes",
    atualizadoEm: "2026-10-17",
    tags: ["incidentes", "runbook", "operacao"],
  },
];

export const INCIDENTES: Incidente[] = [
  {
    id: "INC-1024",
    severidade: "média",
    servico: "API principal",
    status: "em investigação",
    responsavel: "Time de Plataforma",
    proximaAcao: "Validar latência após rollback do deploy 1.2.3.",
    abertoEm: "2026-10-19T22:10:00Z",
  },
  {
    id: "INC-1025",
    severidade: "alta",
    servico: "Fila de jobs",
    status: "mitigado",
    responsavel: "Time de Dados",
    proximaAcao: "Monitorar reprocessamento por 30 minutos.",
    abertoEm: "2026-10-20T08:05:00Z",
  },
];

export const normalizeText = (raw: string): string =>
  raw
    .replace(/<at>.*?<\/at>/gi, "")
    .replace(INVISIBLE_CHARS, "")
    .trim();

export const parseCommand = (text: string): { command: string; rest: string } => {
  const trimmed = text.trim();
  if (!trimmed) {
    return { command: "", rest: "" };
  }

  const separatorIndex = trimmed.search(/\s/);
  const token = separatorIndex === -1 ? trimmed : trimmed.slice(0, separatorIndex);
  const rest = separatorIndex === -1 ? "" : trimmed.slice(separatorIndex + 1).trim();

  return { command: token.replace(/@.*$/, "").toLowerCase(), rest };
};

const commandName = (command: string): string => command.replace(/^\//, "");

const mockHeader = (command: string, status = "sucesso"): string =>
  `[COMANDO] /${commandName(command)}
[STATUS: ${status}]
[FONTE: mock]
[ATUALIZADO EM] ${MOCK_UPDATED_AT}`;

const cloneJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export const buildTarefasCard = (tarefa: Tarefa = TAREFAS[0]): JsonObject => {
  const card = cloneJson(tarefasCardTemplate) as JsonObject;
  const container = Array.isArray(card.body)
    ? card.body.find((item: JsonObject) => item?.id === "tarefas")
    : undefined;

  if (container) {
    container.items = TAREFAS.map((item, index) => ({
      type: "Container",
      separator: index > 0,
      items: [
        {
          type: "FactSet",
          facts: [
            { title: "Tarefa", value: item.titulo },
            { title: "Vencimento", value: item.vencimento },
            { title: "Status", value: item.status },
          ],
        },
      ],
    }));
  }

  if (Array.isArray(card.actions) && card.actions[0]) {
    card.actions[0].url = tarefa.link;
  }

  return card;
};

export const buildStatusCard = (): JsonObject => {
  const card = cloneJson(statusCardTemplate) as JsonObject;
  const container = Array.isArray(card.body)
    ? card.body.find((item: JsonObject) => item?.id === "servicos")
    : undefined;

  if (container) {
    container.items = STATUS_SERVICOS.map((servico, index) => ({
      type: "Container",
      separator: index > 0,
      items: [
        {
          type: "TextBlock",
          text: servico.nome,
          weight: "Bolder",
          wrap: true,
        },
        {
          type: "FactSet",
          facts: [
            { title: "Status", value: servico.status },
            { title: "Observação", value: servico.observacao },
          ],
        },
      ],
    }));
  }

  return card;
};

export const renderAjuda = (): string => `Assistente de Equipe — comandos disponíveis.

Operacionais (dados mock)
• /tarefas — mostra o card de tarefas simuladas.
  Ex.: /tarefas
• /status — mostra o status simulado dos serviços.
  Ex.: /status
• /deploys — lista os últimos deploys simulados.
  Ex.: /deploys
• /doc [termo ou ID] — busca documentos simulados e retorna link de referência.
  Ex.: /doc adaptive
• /incidentes — lista incidentes simulados.
  Ex.: /incidentes

Diagnóstico
• /runtime — versões do Node e do SDK.
  Ex.: /runtime
• /diag — devolve a activity recebida (uso em desenvolvimento).
  Ex.: /diag
• /state — mostra o estado da conversa em JSON.
  Ex.: /state
• /count — mostra o contador da conversa.
  Ex.: /count
• /reset — apaga o estado da conversa.
  Ex.: /reset
• /ajuda — mostra esta lista.
  Ex.: /ajuda

Aviso: os comandos operacionais usam dados mock e não consultam fontes reais.`;

export const renderTarefas = (): string => {
  const blocos = TAREFAS.map(
    (tarefa) =>
      `Tarefa: ${tarefa.titulo}
Vencimento: ${tarefa.vencimento}
Status: ${tarefa.status}`,
  ).join("\n\n");

  return `${mockHeader("/tarefas")}

${blocos}`;
};

export const renderStatus = (): string => {
  const blocos = STATUS_SERVICOS.map(
    (servico) =>
      `Serviço: ${servico.nome}
Status: ${servico.status}
Observação: ${servico.observacao}`,
  ).join("\n\n");

  return `${mockHeader("/status")}

${blocos}`;
};

export const renderNoArgsError = (command: string): string => {
  const name = commandName(command);
  return `${mockHeader(command, "erro")}

Entrada inválida: o comando /${name} não aceita argumentos.
Uso: /${name}
Exemplo: /${name}`;
};

export const renderDeploys = (): string => {
  const blocos = DEPLOYS.map(
    (deploy, index) =>
      `Deploy ${index + 1}
Pipeline: ${deploy.pipeline}
Ambiente: ${deploy.ambiente}
Status: ${deploy.status}
Versão: ${deploy.versao}
Horário: ${deploy.horario}`,
  ).join("\n\n");

  return `${mockHeader("/deploys")}

${blocos}`;
};

export const renderDoc = (term: string): string => {
  const consulta = term.trim();
  const lista = DOCUMENTOS.map((documento) => `• ${documento.id} — ${documento.titulo}`).join("\n");

  if (!consulta) {
    return `${mockHeader("/doc")}

Uso: /doc [termo ou ID]
Exemplo: /doc adaptive

Documentos disponíveis:
${lista}`;
  }

  const alvo = consulta.toLowerCase();
  const encontrados = DOCUMENTOS.filter((documento) =>
    [documento.id, documento.titulo, documento.resumo, ...documento.tags].some((valor) =>
      valor.toLowerCase().includes(alvo),
    ),
  );

  if (encontrados.length === 0) {
    return `${mockHeader("/doc", "vazio")}

Nenhum documento encontrado para "${consulta}".
Tente outro termo ou use /doc sem argumento para listar os documentos disponíveis.

Documentos disponíveis:
${lista}`;
  }

  const blocos = encontrados
    .map(
      (documento) =>
        `Documento: ${documento.titulo}
ID: ${documento.id}
Resumo: ${documento.resumo}
Link: ${documento.link}
Atualizado em: ${documento.atualizadoEm}`,
    )
    .join("\n\n");

  return `${mockHeader("/doc")}

${blocos}`;
};

export const renderIncidentes = (): string => {
  const blocos = INCIDENTES.map(
    (incidente) =>
      `Incidente: ${incidente.id}
Severidade: ${incidente.severidade}
Serviço: ${incidente.servico}
Status: ${incidente.status}
Responsável: ${incidente.responsavel}
Próxima ação: ${incidente.proximaAcao}
Aberto em: ${incidente.abertoEm}`,
  ).join("\n\n");

  return `${mockHeader("/incidentes")}

${blocos}`;
};

export const renderRuntime = (runtime: RuntimeInfo): string => JSON.stringify(runtime);

export const renderDiag = (activity: unknown): string => JSON.stringify(activity);

export const renderCount = (count: number): string => `Contador da conversa: ${count}`;

export const renderState = (state: ConversationState): string => JSON.stringify(state);

export const renderReset = (): string => "Estado da conversa apagado.";

export const renderEcho = (count: number, text: string): string => `[${count}] você disse: ${text}`;

export const renderUnknown = (command: string): string =>
  `Comando não reconhecido: ${command}

Use /ajuda para ver os comandos disponíveis.`;

export const renderEmpty = (): string =>
  `Nenhum comando informado.

Use /ajuda para ver os comandos disponíveis.`;

export interface CommandRequest {
  command: string;
  rest: string;
  text: string;
  state: ConversationState;
  activity: unknown;
  runtime: RuntimeInfo;
}

export interface CommandResult {
  text: string;
  card?: JsonObject;
  nextCount?: number;
  reset?: boolean;
}

const NO_ARG_COMMANDS = new Set([
  "/reset",
  "/count",
  "/state",
  "/diag",
  "/runtime",
  "/tarefas",
  "/status",
  "/deploys",
  "/incidentes",
]);

export const routeCommand = (request: CommandRequest): CommandResult => {
  const { command, rest, text, state, activity, runtime } = request;

  if (!command) {
    return { text: renderEmpty() };
  }

  if (command === "/ajuda") {
    return { text: renderAjuda() };
  }

  if (command === "/doc") {
    return { text: renderDoc(rest) };
  }

  if (NO_ARG_COMMANDS.has(command) && rest) {
    return { text: renderNoArgsError(command) };
  }

  switch (command) {
    case "/reset":
      return { text: renderReset(), reset: true };
    case "/count":
      return { text: renderCount(state.count) };
    case "/state":
      return { text: renderState(state) };
    case "/diag":
      return { text: renderDiag(activity) };
    case "/runtime":
      return { text: renderRuntime(runtime) };
    case "/tarefas":
      return { text: renderTarefas(), card: buildTarefasCard() };
    case "/status":
      return { text: renderStatus(), card: buildStatusCard() };
    case "/deploys":
      return { text: renderDeploys() };
    case "/incidentes":
      return { text: renderIncidentes() };
    default:
      if (command.startsWith("/")) {
        return { text: renderUnknown(command) };
      }

      return { text: renderEcho(state.count + 1, text), nextCount: state.count + 1 };
  }
};
