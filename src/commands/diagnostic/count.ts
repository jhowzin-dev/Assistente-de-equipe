import type { CommandContext, CommandResult } from "../types";

export const renderCount = (count: number): string => `Contador da conversa: ${count}`;

export const handleCount = ({ request }: CommandContext): CommandResult => ({
  text: renderCount(request.state.count),
});
