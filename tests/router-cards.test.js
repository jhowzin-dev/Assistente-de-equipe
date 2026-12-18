const test = require("node:test");
const assert = require("node:assert/strict");

const { buildStatusCard, buildTarefasCard } = require("../dist/src/cards/builders.js");
const { createCommandRouter } = require("../dist/src/commands/router.js");

const fakeOperations = {
  updatedAt: "2030-01-02T03:04:05Z",
  listTarefas: () => [
    {
      id: "FAKE-1",
      titulo: "Tarefa fake",
      vencimento: "2030-02-01",
      status: "aberta",
      link: "https://example.com/fake/tarefa",
    },
  ],
  listServicos: () => [
    {
      nome: "Serviço fake",
      status: "degradado",
      observacao: "Observação fake.",
    },
  ],
  listDeploys: () => [
    {
      pipeline: "pipeline-fake",
      ambiente: "teste",
      status: "sucesso",
      versao: "9.9.9",
      horario: "2030-01-01T00:00:00Z",
    },
  ],
  listDocumentos: () => [
    {
      id: "FAKE-DOC",
      titulo: "Runbook fake",
      resumo: "Resumo fake",
      link: "https://example.com/fake/doc",
      atualizadoEm: "2030-01-01",
      tags: ["runbook"],
    },
  ],
  listIncidentes: () => [
    {
      id: "FAKE-INC",
      severidade: "baixa",
      servico: "Serviço fake",
      status: "aberto",
      responsavel: "Time fake",
      proximaAcao: "Fazer algo fake",
      abertoEm: "2030-01-01T00:00:00Z",
    },
  ],
};

const baseRequest = (overrides = {}) => ({
  command: "/status",
  rest: "",
  text: "/status",
  state: { count: 0 },
  activity: { type: "message", text: "/status" },
  runtime: { nodeversion: "v22.0.0", sdkversion: "2.1.0" },
  ...overrides,
});

const route = createCommandRouter(fakeOperations);

test("router usa o contrato de dados recebido, não os arrays mock globais", () => {
  const status = route(baseRequest({ command: "/status", text: "/status" }));

  assert.match(status.text, /\[ATUALIZADO EM\] 2030-01-02T03:04:05Z/);
  assert.match(status.text, /Serviço: Serviço fake/);
  assert.doesNotMatch(status.text, /API principal/);
  const container = status.card.body.find((item) => item.id === "servicos");
  assert.equal(container.items.length, 1);
  assert.equal(container.items[0].items[0].text, "Serviço fake");

  const tarefas = route(baseRequest({ command: "/tarefas", text: "/tarefas" }));
  assert.match(tarefas.text, /Tarefa: Tarefa fake/);
  assert.doesNotMatch(tarefas.text, /Revisar PR #42/);
  assert.equal(tarefas.card.actions[0].url, "https://example.com/fake/tarefa");

  const deploys = route(baseRequest({ command: "/deploys", text: "/deploys" }));
  assert.match(deploys.text, /Pipeline: pipeline-fake/);
  assert.doesNotMatch(deploys.text, /assistente-equipe-api/);

  const incidentes = route(
    baseRequest({ command: "/incidentes", text: "/incidentes" }),
  );
  assert.match(incidentes.text, /Incidente: FAKE-INC/);
  assert.doesNotMatch(incidentes.text, /INC-1024/);
});

test("router mantém busca de documentos, erro de argumento e estado", () => {
  const doc = route(
    baseRequest({ command: "/doc", rest: "runbook", text: "/doc runbook" }),
  );
  assert.match(doc.text, /Documento: Runbook fake/);
  assert.match(doc.text, /Link: https:\/\/example\.com\/fake\/doc/);
  assert.doesNotMatch(doc.text, /Guia de uso do bot Teams/);

  const naoEncontrado = route(
    baseRequest({ command: "/doc", rest: "inexistente", text: "/doc inexistente" }),
  );
  assert.match(naoEncontrado.text, /\[STATUS: vazio\]/);

  const erro = route(
    baseRequest({ command: "/status", rest: "agora", text: "/status agora" }),
  );
  assert.match(erro.text, /\[STATUS: erro\]/);
  assert.ok(erro.text.includes("[ATUALIZADO EM] 2030-01-02T03:04:05Z"));

  const echo = route(
    baseRequest({ command: "olá", text: "olá", state: { count: 2 } }),
  );
  assert.equal(echo.text, "[3] você disse: olá");
  assert.equal(echo.nextCount, 3);
  assert.equal(echo.card, undefined);
});

test("builders clonam templates e aceitam os dados recebidos", () => {
  const servicos = fakeOperations.listServicos();
  const statusA = buildStatusCard(servicos);
  statusA.body[0].text = "alterado";
  const statusB = buildStatusCard(servicos);

  assert.equal(statusB.body[0].text, "Status dos serviços");
  assert.equal(statusB.body.find((item) => item.id === "servicos").items.length, 1);

  const tarefas = fakeOperations.listTarefas();
  const tarefasCard = buildTarefasCard(tarefas);
  const container = tarefasCard.body.find((item) => item.id === "tarefas");
  assert.equal(container.items.length, 1);
  assert.equal(tarefasCard.actions[0].url, "https://example.com/fake/tarefa");

  const vazio = buildTarefasCard([]);
  assert.equal(vazio.body.find((item) => item.id === "tarefas").items.length, 0);
  assert.equal("actions" in vazio, false);
  assert.doesNotMatch(JSON.stringify(vazio), /TAR-42/);
  assert.doesNotThrow(() => JSON.stringify(vazio));
});
