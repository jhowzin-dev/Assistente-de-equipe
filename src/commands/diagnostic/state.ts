import type { CommandContext, CommandResult, ConversationState } from "../types";

export const renderState = (state: ConversationState): string => JSON.stringify(state);

export const handleState = ({ request }: CommandContext): CommandResult => ({
  text: renderState(request.state),
});
