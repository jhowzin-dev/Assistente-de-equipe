import type { CommandContext, CommandResult } from "../types";

export const renderDiag = (activity: unknown): string => JSON.stringify(activity);

export const handleDiag = ({ request }: CommandContext): CommandResult => ({
  text: renderDiag(request.activity),
});
