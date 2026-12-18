const test = require("node:test");
const assert = require("node:assert/strict");

const {
  MOCK_UPDATED_AT,
  STATUS_SERVICOS,
  TAREFAS,
  buildStatusCard,
  buildTarefasCard,
  normalizeText,
  parseCommand,
  routeCommand,
} = require("../dist/src/commands/index.js");

const manifest = require("../appPackage/manifest.json");

const baseRequest = (overrides = {}) => ({
  command: "/status",
  rest: "",
  text: "/status",
  state: { count: 0 },
  activity: { type: "message", text: "/status" },
  runtime: { nodeversion: "v24.15.0", sdkversion: "2.0.0" },
  ...overrides,
});

const run = (overrides = {}) => routeCommand(baseRequest(overrides));

test("normaliza menções e caracteres invisíveis", () => {
  assert.equal(normalizeText("  <at>Assistente</at> /status  "), "/status");
  assert.equal(normalizeText(" /sta\u200Btus "), "/status");
});

test("faz parse de comando com argumento e menção", () => {
  assert.deepEqual(parseCommand("/doc adaptive cards"), {
    command: "/doc",
    rest: "adaptive cards",
  });
  assert.equal(parseCommand("/status@Assistente").command, "/status");
  assert.deepEqual(parseCommand("   "), { command: "", rest: "" });
});

test("/ajuda lista comandos operacionais e de diagnóstico", () => {
  const result = run({ command: "/ajuda", text: "/ajuda" });

  assert.match(result.text, /\/doc \[termo ou ID\]/);
  assert.match(result.text, /\/diag/);
  assert.match(result.text, /dados mock/);
});

test("/status responde com status, timestamp, fonte mock e card", () => {
  const result = run({ command: "/status", text: "/status" });

  assert.match(result.text, /\[COMANDO\] \/status/);
  assert.match(result.text, /\[STATUS: sucesso\]/);
  assert.match(result.text, /\[FONTE: mock\]/);
  assert.ok(result.text.includes(`[ATUALIZADO EM] ${MOCK_UPDATED_AT}`));
  assert.match(result.text, /Serviço: API principal/);
  assert.match(result.text, /Status: operacional/);

  assert.ok(result.card, "card de /status deve existir");
  assert.equal(result.card.type, "AdaptiveCard");
  assert.equal(result.card.version, "1.5");

  const container = result.card.body.find((item) => item.id === "servicos");
  assert.ok(container);
  assert.equal(container.items.length, 3);
});

test("/status trata entrada inválida sem lançar", () => {
  const result = run({ command: "/status", rest: "agora", text: "/status agora" });

  assert.match(result.text, /\[STATUS: erro\]/);
  assert.match(result.text, /não aceita argumentos/);
  assert.match(result.text, /Uso: \/status/);
  assert.match(result.text, /Exemplo: \/status/);
  assert.equal(result.card, undefined);
});

test("/deploys lista pelo menos dois deploys com ambiente, status, versão e horário", () => {
  const result = run({ command: "/deploys", text: "/deploys" });

  assert.match(result.text, /\[COMANDO\] \/deploys/);
  assert.match(result.text, /\[FONTE: mock\]/);
  assert.match(result.text, /Deploy 1/);
  assert.match(result.text, /Deploy 2/);
  assert.match(result.text, /Ambiente: produção/);
  assert.match(result.text, /Ambiente: staging/);
  assert.match(result.text, /Status: sucesso/);
  assert.match(result.text, /Versão: 1\.2\.3/);
  assert.match(result.text, /Horário: 2026-10-18T14:30:00Z/);
});

test("/doc sem argumento mostra uso e lista de documentos", () => {
  const result = run({ command: "/doc", text: "/doc" });

  assert.match(result.text, /Uso: \/doc \[termo ou ID\]/);
  assert.match(result.text, /Documentos disponíveis:/);
  assert.match(result.text, /DOC-001/);
  assert.match(result.text, /DOC-002/);
  assert.match(result.text, /DOC-003/);
});

test("/doc filtra por termo e retorna resumo e link", () => {
  const result = run({ command: "/doc", rest: "adaptive", text: "/doc adaptive" });

  assert.match(result.text, /Documento: Padrões de mensagens e Adaptive Cards/);
  assert.match(result.text, /Resumo:/);
  assert.match(result.text, /Link: https:\/\/example\.com\/docs\/adaptive-cards/);
  assert.doesNotMatch(result.text, /Guia de uso do bot Teams/);
});

test("/doc aceita identificador", () => {
  const result = run({ command: "/doc", rest: "DOC-001", text: "/doc DOC-001" });

  assert.match(result.text, /Documento: Guia de uso do bot Teams/);
  assert.match(result.text, /Link: https:\/\/example\.com\/docs\/guia-bot-teams/);
});

test("/doc sem resultado informa ausência com status vazio", () => {
  const result = run({ command: "/doc", rest: "inexistente", text: "/doc inexistente" });

  assert.match(result.text, /\[STATUS: vazio\]/);
  assert.match(result.text, /Nenhum documento encontrado para "inexistente"/);
});

test("/incidentes inclui severidade, serviço, status, responsável e próxima ação", () => {
  const result = run({ command: "/incidentes", text: "/incidentes" });

  assert.match(result.text, /Incidente: INC-1024/);
  assert.match(result.text, /Severidade: média/);
  assert.match(result.text, /Serviço: API principal/);
  assert.match(result.text, /Status: em investigação/);
  assert.match(result.text, /Responsável: Time de Plataforma/);
  assert.match(result.text, /Próxima ação: Validar latência/);
  assert.match(result.text, /Incidente: INC-1025/);
});

test("/tarefas retorna card com fallback textual", () => {
  const result = run({ command: "/tarefas", text: "/tarefas" });

  assert.match(result.text, /Tarefa: Revisar PR #42/);
  assert.match(result.text, /Vencimento: 2026-10-25/);
  assert.match(result.text, /Status: em andamento/);

  assert.ok(result.card, "card de /tarefas deve existir");
  assert.equal(result.card.type, "AdaptiveCard");
  assert.equal(result.card.version, "1.5");
  assert.match(JSON.stringify(result.card), /Tarefas da equipe/);
  assert.match(JSON.stringify(result.card), /Abrir no Planner/);

  const container = result.card.body.find((item) => item.id === "tarefas");
  assert.ok(container);
  assert.equal(container.items.length, TAREFAS.length);

  const facts = container.items[0].items[0].facts;
  assert.deepEqual(
    facts.map((fact) => fact.title),
    ["Tarefa", "Vencimento", "Status"],
  );
});

test("buildTarefasCard é serializável e mantém ação", () => {
  const card = buildTarefasCard(TAREFAS);

  assert.doesNotThrow(() => JSON.stringify(card));
  assert.equal(card.actions[0].type, "Action.OpenUrl");
  assert.equal(card.actions[0].title, "Abrir no Planner");
});

test("buildStatusCard é serializável e lista os serviços", () => {
  const card = buildStatusCard(STATUS_SERVICOS);

  assert.doesNotThrow(() => JSON.stringify(card));
  const container = card.body.find((item) => item.id === "servicos");
  assert.equal(container.items.length, 3);
});

test("/runtime retorna JSON com versões", () => {
  const runtime = { nodeversion: "v24.15.0", sdkversion: "2.0.0" };
  const result = run({ command: "/runtime", text: "/runtime", runtime });

  assert.deepEqual(JSON.parse(result.text), runtime);
});

test("/diag retorna a activity em JSON", () => {
  const activity = { type: "message", text: "/diag", conversation: { id: "conv-1" } };
  const result = run({ command: "/diag", text: "/diag", activity });

  assert.deepEqual(JSON.parse(result.text), activity);
});

test("/count, /state e /reset respondem em PT-BR", () => {
  const count = run({ command: "/count", text: "/count", state: { count: 7 } });
  assert.equal(count.text, "Contador da conversa: 7");

  const state = run({ command: "/state", text: "/state", state: { count: 7 } });
  assert.deepEqual(JSON.parse(state.text), { count: 7 });

  const reset = run({ command: "/reset", text: "/reset" });
  assert.equal(reset.text, "Estado da conversa apagado.");
  assert.equal(reset.reset, true);
});

test("comando desconhecido não cai no echo", () => {
  const result = run({ command: "/naoexiste", text: "/naoexiste" });

  assert.match(result.text, /Comando não reconhecido: \/naoexiste/);
  assert.match(result.text, /Use \/ajuda/);
  assert.doesNotMatch(result.text, /você disse/);
  assert.equal(result.nextCount, undefined);
});

test("texto comum mantém echo com contador em PT-BR", () => {
  const result = run({ command: "olá", text: "olá", state: { count: 2 } });

  assert.equal(result.text, "[3] você disse: olá");
  assert.equal(result.nextCount, 3);
});

test("mensagem vazia recebe orientação, não echo", () => {
  const result = run({ command: "", text: "" });

  assert.match(result.text, /Nenhum comando informado/);
  assert.match(result.text, /Use \/ajuda/);
  assert.equal(result.nextCount, undefined);
});

test("nenhum comando mock retorna echo genérico", () => {
  const cases = [
    ["/tarefas", ""],
    ["/status", ""],
    ["/deploys", ""],
    ["/doc", "runbook"],
    ["/incidentes", ""],
  ];

  for (const [command, rest] of cases) {
    const result = run({ command, rest, text: `${command} ${rest}`.trim() });
    assert.ok(result.text.length > 0, `${command} deve responder`);
    assert.doesNotMatch(result.text, /você disse/, `${command} não deve usar echo`);
  }
});

test("manifest declara todos os comandos implementados, sem duplicidade", () => {
  const commands = manifest.bots[0].commandLists[0].commands.map((item) => item.title);
  const expected = [
    "/ajuda",
    "/tarefas",
    "/status",
    "/deploys",
    "/doc",
    "/incidentes",
    "/reset",
    "/count",
    "/state",
    "/runtime",
    "/diag",
  ];

  assert.deepEqual([...commands].sort(), [...expected].sort());
  assert.equal(new Set(commands).size, commands.length, "não deve haver comandos duplicados");
});
