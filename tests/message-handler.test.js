const test = require("node:test");
const assert = require("node:assert/strict");

const { LocalStorage } = require("@microsoft/teams.common");
const {
  createConversationStateStore,
} = require("../dist/src/bot/conversation-state.js");
const {
  createMessageHandler,
} = require("../dist/src/bot/message-handler.js");
const { routeCommand } = require("../dist/src/commands/index.js");

const runtime = { nodeversion: "v22.0.0", sdkversion: "2.1.0" };

const createHarness = (overrides = {}) => {
  const storage = new LocalStorage();
  const conversationState = createConversationStateStore(storage);
  const sent = [];
  const errors = [];
  const handler = createMessageHandler({
    routeCommand,
    conversationState,
    runtime,
    logError: (message, detail) => errors.push({ message, detail }),
    ...overrides,
  });

  const context = (text, conversationId = "conv-1") => ({
    activity: { text, conversation: { id: conversationId } },
    send: async (payload) => {
      sent.push(payload);
      return payload;
    },
  });

  return { storage, handler, sent, errors, context };
};

test("handler envia /tarefas como Adaptive Card e preserva o contador", async () => {
  const { handler, sent, storage, context } = createHarness();

  await handler(context("<at>Bot</at> /tarefas", "conv-card"));

  assert.equal(sent.length, 1);
  const payload = sent[0];
  assert.equal(payload.type, "message");
  assert.match(payload.text, /\[FONTE: mock\]/);
  assert.match(payload.text, /Tarefa: /);
  assert.equal(payload.attachments.length, 1);
  assert.equal(
    payload.attachments[0].contentType,
    "application/vnd.microsoft.card.adaptive",
  );
  assert.equal(payload.attachments[0].content.type, "AdaptiveCard");
  const container = payload.attachments[0].content.body.find(
    (item) => item.id === "tarefas",
  );
  assert.ok(container.items.length > 0);
  assert.deepEqual(storage.get("conv-card"), { count: 0 });
});

test("handler persiste nextCount do echo isolado por conversationId", async () => {
  const { handler, sent, storage, context } = createHarness();

  await handler(context("olá", "conv-a"));
  await handler(context("de novo", "conv-a"));
  await handler(context("oi", "conv-b"));

  assert.deepEqual(sent, [
    "[1] você disse: olá",
    "[2] você disse: de novo",
    "[1] você disse: oi",
  ]);
  assert.equal(storage.get("conv-a").count, 2);
  assert.equal(storage.get("conv-b").count, 1);
});

test("handler aplica /reset apagando a chave e reinicia o contador", async () => {
  const { handler, sent, storage, context } = createHarness();

  await handler(context("olá", "conv-r"));
  assert.equal(storage.get("conv-r").count, 1);

  await handler(context("/reset", "conv-r"));
  assert.equal(storage.get("conv-r"), undefined);

  await handler(context("/count", "conv-r"));
  assert.equal(sent[2], "Contador da conversa: 0");

  await handler(context("depois", "conv-r"));
  assert.equal(sent[3], "[1] você disse: depois");
  assert.equal(storage.get("conv-r").count, 1);
});

test("handler captura erro do roteador e responde com fallback", async () => {
  const { handler, sent, errors, context } = createHarness({
    routeCommand: () => {
      throw new Error("falha simulada");
    },
  });

  await assert.doesNotReject(() => handler(context("/status", "conv-err")));

  assert.deepEqual(sent, [
    "Não foi possível processar a mensagem agora. Tente novamente ou use /ajuda.",
  ]);
  assert.deepEqual(errors, [
    {
      message: "[erro] falha ao processar mensagem:",
      detail: "falha simulada",
    },
  ]);
});

test("handler não relança quando o envio falha", async () => {
  const { handler, errors } = createHarness();
  let calls = 0;
  const context = {
    activity: { text: "/status", conversation: { id: "conv-send" } },
    send: async () => {
      calls += 1;
      throw new Error("envio indisponível");
    },
  };

  await assert.doesNotReject(() => handler(context));

  assert.equal(calls, 2);
  assert.deepEqual(errors, [
    {
      message: "[erro] falha ao processar mensagem:",
      detail: "envio indisponível",
    },
  ]);
});