import { stripMentionsText } from "@microsoft/teams.api";
import type { ActivityLike } from "@microsoft/teams.api";
import { normalizeText, parseCommand } from "../commands/parse";
import type { CommandRequest, CommandResult, RuntimeInfo } from "../commands/types";
import type { ConversationStateStore } from "./conversation-state";

type IncomingMessageActivity = Parameters<typeof stripMentionsText>[0];

export interface MessageHandlerContext {
  activity: IncomingMessageActivity & { conversation: { id: string } };
  send(activity: ActivityLike): Promise<unknown>;
}

export interface MessageHandlerDependencies {
  routeCommand: (request: CommandRequest) => CommandResult;
  conversationState: ConversationStateStore;
  runtime: RuntimeInfo;
  logError?: (message: string, detail: string) => void;
}

export const normalizeIncomingText = (activity: IncomingMessageActivity): string =>
  normalizeText(stripMentionsText(activity) ?? "");

const defaultLogError = (message: string, detail: string): void => {
  console.error(message, detail);
};

export const createMessageHandler =
  ({
    routeCommand,
    conversationState,
    runtime,
    logError = defaultLogError,
  }: MessageHandlerDependencies) =>
  async (context: MessageHandlerContext): Promise<void> => {
    const activity = context.activity;

    try {
      const text = normalizeIncomingText(activity);
      const { command, rest } = parseCommand(text);
      const conversationId = activity.conversation.id;
      const state = conversationState.get(conversationId);

      const result = routeCommand({
        command,
        rest,
        text,
        state,
        activity,
        runtime,
      });

      if (result.reset) {
        conversationState.reset(conversationId);
      } else if (result.nextCount !== undefined) {
        state.count = result.nextCount;
        conversationState.save(conversationId, state);
      }

      if (result.card) {
        await context.send({
          type: "message",
          text: result.text,
          attachments: [
            {
              contentType: "application/vnd.microsoft.card.adaptive",
              content: result.card,
            },
          ],
        });
      } else {
        await context.send(result.text);
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : "erro desconhecido";
      logError("[erro] falha ao processar mensagem:", detail);

      try {
        await context.send(
          "Não foi possível processar a mensagem agora. Tente novamente ou use /ajuda.",
        );
      } catch {
        // O handler não deve relançar: uma falha de envio não pode derrubar o processo.
      }
    }
  };