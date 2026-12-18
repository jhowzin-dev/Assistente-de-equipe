import type { Deploy } from "../../data/types";
import { mockHeader } from "../format";
import type { CommandContext, CommandResult } from "../types";

export const renderDeploys = (deploys: Deploy[], updatedAt: string): string => {
  const blocos = deploys
    .map(
      (deploy, index) =>
        `Deploy ${index + 1}
Pipeline: ${deploy.pipeline}
Ambiente: ${deploy.ambiente}
Status: ${deploy.status}
Versão: ${deploy.versao}
Horário: ${deploy.horario}`,
    )
    .join("\n\n");

  return `${mockHeader("/deploys", updatedAt)}

${blocos}`;
};

export const handleDeploys = ({ operations }: CommandContext): CommandResult => ({
  text: renderDeploys(operations.listDeploys(), operations.updatedAt),
});
