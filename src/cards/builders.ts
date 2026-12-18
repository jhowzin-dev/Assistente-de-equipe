import statusCardTemplate from "./templates/status-card.json";
import tarefasCardTemplate from "./templates/tarefas-card.json";
import type { ServicoStatus, Tarefa } from "../data/types";

export type JsonObject = Record<string, any>;

const cloneJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export const buildTarefasCard = (
  tarefas: Tarefa[],
  tarefa: Tarefa | undefined = tarefas[0],
): JsonObject => {
  const card = cloneJson(tarefasCardTemplate) as JsonObject;
  const container = Array.isArray(card.body)
    ? card.body.find((item: JsonObject) => item?.id === "tarefas")
    : undefined;

  if (container) {
    container.items = tarefas.map((item, index) => ({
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

  if (Array.isArray(card.actions)) {
    if (tarefa && card.actions[0]) {
      card.actions[0].url = tarefa.link;
    } else {
      delete card.actions;
    }
  }

  return card;
};

export const buildStatusCard = (servicos: ServicoStatus[]): JsonObject => {
  const card = cloneJson(statusCardTemplate) as JsonObject;
  const container = Array.isArray(card.body)
    ? card.body.find((item: JsonObject) => item?.id === "servicos")
    : undefined;

  if (container) {
    container.items = servicos.map((servico, index) => ({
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