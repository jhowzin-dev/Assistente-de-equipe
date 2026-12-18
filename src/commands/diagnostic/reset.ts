import type { CommandResult } from "../types";

export const renderReset = (): string => "Estado da conversa apagado.";

export const handleReset = (): CommandResult => ({
  text: renderReset(),
  reset: true,
});
