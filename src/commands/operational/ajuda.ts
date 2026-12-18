import type { CommandResult } from "../types";

export const renderAjuda = (): string => `Assistente de Equipe — comandos disponíveis.

Operacionais (dados mock)
• /tarefas — mostra o card de tarefas simuladas.
  Ex.: /tarefas
• /status — mostra o status simulado dos serviços.
  Ex.: /status
• /deploys — lista os últimos deploys simulados.
  Ex.: /deploys
• /doc [termo ou ID] — busca documentos simulados e retorna link de referência.
  Ex.: /doc adaptive
• /incidentes — lista incidentes simulados.
  Ex.: /incidentes

Diagnóstico
• /runtime — versões do Node e do SDK.
  Ex.: /runtime
• /diag — devolve a activity recebida (uso em desenvolvimento).
  Ex.: /diag
• /state — mostra o estado da conversa em JSON.
  Ex.: /state
• /count — mostra o contador da conversa.
  Ex.: /count
• /reset — apaga o estado da conversa.
  Ex.: /reset
• /ajuda — mostra esta lista.
  Ex.: /ajuda

Aviso: os comandos operacionais usam dados mock e não consultam fontes reais.`;

export const handleAjuda = (): CommandResult => ({ text: renderAjuda() });
