const test = require("node:test");
const assert = require("node:assert/strict");

const { LocalStorage } = require("@microsoft/teams.common");
const {
  createConversationStateStore,
} = require("../dist/src/bot/conversation-state.js");

test("estado da conversa é criado sob demanda por conversationId", () => {
  const storage = new LocalStorage();
  const states = createConversationStateStore(storage);

  const primeiro = states.get("conv-a");
  assert.deepEqual(primeiro, { count: 0 });
  assert.deepEqual(storage.get("conv-a"), { count: 0 });
});

test("estado de uma conversa não interfere em outra", () => {
  const storage = new LocalStorage();
  const states = createConversationStateStore(storage);

  const a = states.get("conv-a");
  a.count = 3;
  states.save("conv-a", a);

  const b = states.get("conv-b");
  assert.deepEqual(b, { count: 0 });
  assert.equal(states.get("conv-a").count, 3);
});

test("/reset apaga a chave e próximo acesso recria contador zerado", () => {
  const storage = new LocalStorage();
  const states = createConversationStateStore(storage);

  const state = states.get("conv-a");
  state.count = 7;
  states.save("conv-a", state);

  states.reset("conv-a");
  assert.equal(storage.get("conv-a"), undefined);
  assert.equal(states.get("conv-a").count, 0);
  assert.equal(storage.get("conv-a").count, 0);
});
