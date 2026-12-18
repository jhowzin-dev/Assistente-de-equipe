import type { CommandContext, CommandResult } from "./types";

export const renderEmpty = (): string =>
  `Nenhum comando informado.

Use /ajuda para ver os comandos disponíveis.`;

export const renderUnknown = (command: string): string =>
  `Comando não reconhecido: ${command}

Use /ajuda para ver os comandos disponíveis.`;

export const renderEcho = (count: number, text: string): string =>
  `[${count}] você disse: ${text}`;

export const handleEmpty = (): CommandResult => ({ text: renderEmpty() });

export const handleUnknown = (command: string): CommandResult => ({
  text: renderUnknown(command),
});

export const handleEcho = ({ request }: CommandContext): CommandResult => {
  const { state, text } = request;
  return {
    text: renderEcho(state.count + 1, text),
    nextCount: state.count + 1,
  };
};
