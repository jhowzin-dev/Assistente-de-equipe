import { commandName, mockHeader } from "./format";

export const renderNoArgsError = (command: string, updatedAt: string): string => {
  const name = commandName(command);
  return `${mockHeader(command, updatedAt, "erro")}

Entrada inválida: o comando /${name} não aceita argumentos.
Uso: /${name}
Exemplo: /${name}`;
};
