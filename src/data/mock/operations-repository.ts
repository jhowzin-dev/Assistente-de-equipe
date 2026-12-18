import type { OperationsRepository } from "../ports";
import {
  DEPLOYS,
  DOCUMENTOS,
  INCIDENTES,
  MOCK_UPDATED_AT,
  STATUS_SERVICOS,
  TAREFAS,
} from "./fixtures";

export const createMockOperationsRepository = (): OperationsRepository => ({
  updatedAt: MOCK_UPDATED_AT,
  listTarefas: () => TAREFAS,
  listServicos: () => STATUS_SERVICOS,
  listDeploys: () => DEPLOYS,
  listDocumentos: () => DOCUMENTOS,
  listIncidentes: () => INCIDENTES,
});
