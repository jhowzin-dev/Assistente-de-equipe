import { stripMentionsText, TokenCredentials } from "@microsoft/teams.api";
import { App } from "@microsoft/teams.apps";
import { LocalStorage } from "@microsoft/teams.common";
import config from "./config";
import { ManagedIdentityCredential } from "@azure/identity";
import { version as sdkVersion } from "@microsoft/teams.apps/package.json";
import {
  normalizeText,
  parseCommand,
  routeCommand,
  type ConversationState,
} from "./commands";

export {
  normalizeText,
  parseCommand,
  routeCommand,
  buildStatusCard,
  buildTarefasCard,
  renderAjuda,
  renderCount,
  renderDeploys,
  renderDiag,
  renderDoc,
  renderEcho,
  renderEmpty,
  renderIncidentes,
  renderNoArgsError,
  renderReset,
  renderRuntime,
  renderState,
  renderStatus,
  renderTarefas,
  renderUnknown,
  DOCUMENTOS,
  DEPLOYS,
  INCIDENTES,
  MOCK_UPDATED_AT,
  STATUS_SERVICOS,
  TAREFAS,
} from "./commands";

const storage = new LocalStorage();

const createTokenFactory = () => {
  return async (scope: string | string[], tenantId?: string): Promise<string> => {
    const managedIdentityCredential = new ManagedIdentityCredential({
      clientId: process.env.CLIENT_ID,
    });
    const scopes = Array.isArray(scope) ? scope : [scope];
    const tokenResponse = await managedIdentityCredential.getToken(scopes, { tenantId });
    return tokenResponse.token;
  };
};

const tokenCredentials: TokenCredentials = {
  clientId: process.env.CLIENT_ID || "",
  token: createTokenFactory(),
};

const credentialOptions =
  config.MicrosoftAppType === "UserAssignedMsi" ? { ...tokenCredentials } : undefined;

const app = new App({
  ...credentialOptions,
  storage,
  skipAuth: !process.env.CLIENT_ID,
});

const getConversationState = (conversationId: string): ConversationState => {
  let state = storage.get(conversationId);
  if (!state) {
    state = { count: 0 };
    storage.set(conversationId, state);
  }
  return state;
};

export const normalizeIncomingText = (
  activity: Parameters<typeof stripMentionsText>[0],
): string => normalizeText(stripMentionsText(activity) ?? "");

app.on("message", async (context) => {
  const activity = context.activity;

  try {
    const text = normalizeIncomingText(activity);
    const { command, rest } = parseCommand(text);
    const conversationId = activity.conversation.id;
    const state = getConversationState(conversationId);

    const result = routeCommand({
      command,
      rest,
      text,
      state,
      activity,
      runtime: { nodeversion: process.version, sdkversion: sdkVersion },
    });

    if (result.reset) {
      storage.delete(conversationId);
    } else if (result.nextCount !== undefined) {
      state.count = result.nextCount;
      storage.set(conversationId, state);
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
    console.error("[erro] falha ao processar mensagem:", detail);

    try {
      await context.send(
        "Não foi possível processar a mensagem agora. Tente novamente ou use /ajuda.",
      );
    } catch {
      // O handler não deve relançar: uma falha de envio não pode derrubar o processo.
    }
  }
});

export default app;
