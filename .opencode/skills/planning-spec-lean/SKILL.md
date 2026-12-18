---
name: planning-spec-lean
description: Converte pedidos de mudança em uma Spec Lean verificável antes da implementação. Use para planejar features, correções ou mudanças multidomínio; faça perguntas sequenciais somente sobre lacunas e aplique o gate de informação suficiente.
---

# Planning Spec Lean

Transforme o pedido e o contexto já disponível em uma especificação curta. Não repita perguntas respondidas. Faça **uma pergunta por vez**, apenas quando uma lacuna puder alterar o resultado; após cada resposta, reavalie o que ainda falta.

## Perguntas sequenciais

Verifique nesta ordem e ignore itens já claros:

1. **Objetivo:** qual resultado observável deve mudar?
2. **Escopo:** quais fluxos ou usuários são afetados e quais limites ou exclusões importam?
3. **Comportamento:** quais condições e resultados esperados precisam ser definidos?
4. **Riscos:** há dependências, compatibilidade, dados, segurança ou efeitos colaterais relevantes?
5. **Verificações:** como confirmar o comportamento e quais checks existentes se aplicam?

Pergunte somente a próxima questão necessária. Se a resposta puder ser inferida com baixo risco do pedido ou do repositório, registre a suposição na Spec em vez de interromper. Não invente ferramentas, agentes, scripts ou capacidades.

## Spec Lean

Produza o artefato neste formato, preenchendo cada seção de forma concisa:

### Objetivo
Resultado observável pretendido.

### Escopo
Inclui, exclui e interfaces/fluxos afetados.

### Critérios Given/When/Then
- **Given** [estado ou pré-condição verificável]
- **When** [ação ou evento]
- **Then** [resultado observável e verificável]

### Riscos
Dependências, compatibilidade, dados, segurança e suposições relevantes; escreva “Nenhum identificado” quando apropriado.

### Verificações
Checks existentes que demonstram os critérios, incluindo limitações ou dependências de ambiente.

## Gate: informação suficiente para implementar

Marque **SUFICIENTE** somente quando:

- o objetivo e o escopo estiverem claros;
- cada comportamento relevante tiver critério Given/When/Then observável;
- riscos que possam mudar a solução estiverem resolvidos ou explicitamente aceitos;
- houver ao menos uma verificação adequada por critério, ou a impossibilidade estiver registrada.

Se qualquer condição falhar, marque **INSUFICIENTE**, indique a lacuna e faça uma única pergunta sobre a próxima lacuna necessária. Não inicie implementação antes de **SUFICIENTE**. O usuário pode aceitar explicitamente uma limitação; registre-a na Spec e ajuste as verificações sem ocultar o risco.
