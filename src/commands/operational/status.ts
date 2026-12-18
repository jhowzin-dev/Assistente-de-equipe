import { buildStatusCard } from "../../cards/builders";
import type { ServicoStatus } from "../../data/types";
import { mockHeader } from "../format";
import type { CommandContext, CommandResult } from "../types";

export const renderStatus = (
  servicos: ServicoStatus[],
  updatedAt: string,
): string => {
  const blocos = servicos
    .map(
      (servico) =>
        `Serviço: ${servico.nome}
Status: ${servico.status}
Observação: ${servico.observacao}`,
    )
    .join("\n\n");

  return `${mockHeader("/status", updatedAt)}

${blocos}`;
};

export const handleStatus = ({ operations }: CommandContext): CommandResult => {
  const servicos = operations.listServicos();
  return {
    text: renderStatus(servicos, operations.updatedAt),
    card: buildStatusCard(servicos),
  };
};
