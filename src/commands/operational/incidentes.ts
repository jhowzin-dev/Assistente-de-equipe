import type { Incidente } from "../../data/types";
import { mockHeader } from "../format";
import type { CommandContext, CommandResult } from "../types";

export const renderIncidentes = (
  incidentes: Incidente[],
  updatedAt: string,
): string => {
  const blocos = incidentes
    .map(
      (incidente) =>
        `Incidente: ${incidente.id}
Severidade: ${incidente.severidade}
Serviço: ${incidente.servico}
Status: ${incidente.status}
Responsável: ${incidente.responsavel}
Próxima ação: ${incidente.proximaAcao}
Aberto em: ${incidente.abertoEm}`,
    )
    .join("\n\n");

  return `${mockHeader("/incidentes", updatedAt)}

${blocos}`;
};

export const handleIncidentes = ({
  operations,
}: CommandContext): CommandResult => ({
  text: renderIncidentes(operations.listIncidentes(), operations.updatedAt),
});
