import { ManagedIdentityCredential } from "@azure/identity";
import { TokenCredentials } from "@microsoft/teams.api";
import { App } from "@microsoft/teams.apps";
import { version as sdkVersion } from "@microsoft/teams.apps/package.json";
import { LocalStorage } from "@microsoft/teams.common";
import { routeCommand } from "../commands";
import config from "../config";
import { createConversationStateStore } from "./conversation-state";
import { createMessageHandler, normalizeIncomingText } from "./message-handler";

const storage = new LocalStorage();
const conversationState = createConversationStateStore(storage);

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
  dangerouslyAllowUnauthenticatedRequests: !process.env.CLIENT_ID,
});

export { normalizeIncomingText };

const handleMessage = createMessageHandler({
  routeCommand,
  conversationState,
  runtime: { nodeversion: process.version, sdkversion: sdkVersion },
});

app.on("message", async (context) => {
  await handleMessage(context);
});

export default app;