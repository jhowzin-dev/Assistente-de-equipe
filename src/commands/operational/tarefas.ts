import { buildTarefasCard } from "../../cards/builders";
import type { Tarefa } from "../../data/types";
import { mockHeader } from "../format";
import type { CommandContext, CommandResult } from "../types";

export const renderTarefas = (tarefas: Tarefa[], updatedAt: string): string => {
  const blocos = tarefas
    .map(
      (tarefa) =>
        `Tarefa: ${tarefa.titulo}
Vencimento: ${tarefa.vencimento}
Status: ${tarefa.status}`,
    )
    .join("\n\n");

  return `${mockHeader("/tarefas", updatedAt)}

${blocos}`;
};

export const handleTarefas = ({ operations }: CommandContext): CommandResult => {
  const tarefas = operations.listTarefas();
  return {
    text: renderTarefas(tarefas, operations.updatedAt),
    card: buildTarefasCard(tarefas),
  };
};
