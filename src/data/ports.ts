import type {
  Deploy,
  Documento,
  Incidente,
  ServicoStatus,
  Tarefa,
} from "./types";

/**
 * Contrato de leitura dos dados operacionais usados pelos comandos.
 * Implementações atuais são mocks; integrações futuras podem substituir
 * a implementação sem alterar handlers ou roteamento.
 */
export interface OperationsRepository {
  readonly updatedAt: string;
  listTarefas(): Tarefa[];
  listServicos(): ServicoStatus[];
  listDeploys(): Deploy[];
  listDocumentos(): Documento[];
  listIncidentes(): Incidente[];
}
