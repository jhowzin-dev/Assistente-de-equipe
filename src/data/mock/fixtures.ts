import type {
  Deploy,
  Documento,
  Incidente,
  ServicoStatus,
  Tarefa,
} from "../types";

export const MOCK_UPDATED_AT = "2026-10-20T00:00:00Z";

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
