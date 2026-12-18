export const commandName = (command: string): string => command.replace(/^\//, "");

export const mockHeader = (
  command: string,
  updatedAt: string,
  status = "sucesso",
): string =>
  `[COMANDO] /${commandName(command)}
[STATUS: ${status}]
[FONTE: mock]
[ATUALIZADO EM] ${updatedAt}`;
