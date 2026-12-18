import { createMockOperationsRepository } from "../data/mock/operations-repository";
import { createCommandRouter } from "./router";
import type { CommandRequest, CommandResult } from "./types";

/**
 * Composition root da camada de comandos: liga o roteador puro aos dados mock.
 * Handlers e roteamento continuam dependendo apenas do contrato OperationsRepository.
 */
const defaultRouter = createCommandRouter(createMockOperationsRepository());

export const routeCommand = (request: CommandRequest): CommandResult =>
  defaultRouter(request);

export { normalizeText, parseCommand } from "./parse";
export { buildStatusCard, buildTarefasCard } from "../cards/builders";
export { createMockOperationsRepository } from "../data/mock/operations-repository";
export {
  DEPLOYS,
  DOCUMENTOS,
  INCIDENTES,
  MOCK_UPDATED_AT,
  STATUS_SERVICOS,
  TAREFAS,
} from "../data/mock/fixtures";
export type {
  CommandRequest,
  CommandResult,
  ConversationState,
  RuntimeInfo,
} from "./types";
