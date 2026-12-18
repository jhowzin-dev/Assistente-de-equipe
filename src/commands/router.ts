import type { OperationsRepository } from "../data/ports";
import { handleCount } from "./diagnostic/count";
import { handleDiag } from "./diagnostic/diag";
import { handleReset } from "./diagnostic/reset";
import { handleRuntime } from "./diagnostic/runtime";
import { handleState } from "./diagnostic/state";
import { renderNoArgsError } from "./errors";
import { handleEcho, handleEmpty, handleUnknown } from "./fallback";
import { handleAjuda } from "./operational/ajuda";
import { handleDeploys } from "./operational/deploys";
import { handleDoc } from "./operational/doc";
import { handleIncidentes } from "./operational/incidentes";
import { handleStatus } from "./operational/status";
import { handleTarefas } from "./operational/tarefas";
import type {
  CommandHandler,
  CommandRequest,
  CommandResult,
} from "./types";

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

/**
 * Cria o roteador de comandos a partir de um repositório de dados.
 * O roteamento não conhece a implementação dos dados (mock ou futura integração).
 */
export const createCommandRouter = (operations: OperationsRepository) => {
  const handlers: Record<string, CommandHandler> = {
    "/reset": handleReset,
    "/count": handleCount,
    "/state": handleState,
    "/diag": handleDiag,
    "/runtime": handleRuntime,
    "/tarefas": handleTarefas,
    "/status": handleStatus,
    "/deploys": handleDeploys,
    "/incidentes": handleIncidentes,
  };

  return (request: CommandRequest): CommandResult => {
    const { command, rest } = request;

    if (!command) {
      return handleEmpty();
    }

    if (command === "/ajuda") {
      return handleAjuda();
    }

    if (command === "/doc") {
      return handleDoc({ request, operations });
    }

    if (NO_ARG_COMMANDS.has(command) && rest) {
      return { text: renderNoArgsError(command, operations.updatedAt) };
    }

    const handler = handlers[command];
    if (handler) {
      return handler({ request, operations });
    }

    if (command.startsWith("/")) {
      return handleUnknown(command);
    }

    return handleEcho({ request, operations });
  };
};

export const routeCommand = (
  request: CommandRequest,
  operations: OperationsRepository,
): CommandResult => createCommandRouter(operations)(request);
