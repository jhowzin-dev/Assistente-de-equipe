# Assistente de Equipe

## Roteamento

O `orchestrator` classifica e coordena tarefas multidomínio ou ambíguas e delega via `Task` aos especialistas configurados. Especialistas executam a tarefa recebida e não dependem de `Task` para delegar.

- Revisão de diff: `code-reviewer` (somente leitura).
- Implementação do bot: `teams-implementer`.
- Adaptive Cards e UI do Teams: `teams-frontend-engineer`.
- Testes e Playground: `test-engineer`.
- IA, LLM, RAG e orquestração: aplique `teams-llm-skill` com o agente apropriado; não há agente LLM dedicado configurado.
- Pergunta informativa sem análise de código: responder diretamente.

Use apenas agentes e skills configurados em `opencode.json` e disponíveis em `.opencode/`. Se o agente ou ferramenta necessária não estiver disponível, informe o bloqueio; não invente recursos.

## Planejamento e escopo

Para mudanças com múltiplas etapas, use a skill `planning-spec-lean`; o orquestrador delega exploração via `Task` e apresenta um plano curto com objetivo, escopo, critérios verificáveis, riscos e checks aplicáveis. Use critérios Given/When/Then para comportamentos. Esclareça ambiguidades que alterem comportamento, dados ou interfaces antes de implementar. Não amplie o escopo sem necessidade.

## Permissões e segurança

`code-reviewer` e `orchestrator` têm edição negada. Os demais agentes seguem as permissões individuais definidas em `.opencode/agents/`; `test-engineer` pode editar. Preserve mudanças preexistentes. Não exponha segredos ou detalhes internos em logs e respostas. Confirme ações destrutivas conforme as regras do agente aplicável.

## Verificação

Use somente scripts e ferramentas presentes no projeto. Para mudanças de código:

- `npm run build` — compilação TypeScript.
- `npm test` — executa `npm run build && node --test "tests/**/*.test.js"`.
- Para fluxo do bot, use o Playground configurado pelo Agents Toolkit e valide `/runtime` e `/diag` quando disponível e relevante.

Não exija Playground para tarefas que não alterem o fluxo do bot nem Playwright, que não está configurado no repositório. Registre checks executados, resultados e limitações. Um check passa somente com exit code 0. Em falhas, corrija a causa e repita os checks afetados; limite tentativas a cinco.

Selecione os casos aplicáveis de `evals/evals.json` e registre os estados conforme `evals/README.md`. Informe o Harness Score e apresente separadamente as falhas e os checks não executados/bloqueados.

## Conclusão

Antes de concluir, confira o diff contra o escopo e os critérios. Relate alterações, checks realmente executados e seus resultados; distinga falhas, bloqueios e checks não executados. Não declare sucesso sem evidência.
