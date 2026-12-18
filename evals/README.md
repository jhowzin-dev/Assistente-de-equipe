# Harness Eval

`evals.json` define casos verificáveis com evidência em testes e código existentes. Não há runner de avaliação definido aqui; use `npm test` conforme `AGENTS.md` e avalie apenas os critérios do caso pertinente. Não trate `/runtime` e `/diag` unitários como teste de Playground.

## Registro por check

Registre exatamente um status para cada check:

- `aprovado`: a verificação foi executada e o critério passou.
- `falhou`: a verificação foi executada e o critério não passou; registre a saída relevante.
- `não executado`: a verificação não foi feita; registre o motivo. Classifique como bloqueado quando uma dependência, ambiente ou impedimento impedir sua execução, e explique a causa.
- `não aplicável`: o check não se aplica à tarefa; registre o motivo. Checks não aplicáveis ficam fora do Harness Score.

Não converta falha de infraestrutura em aprovação nem reescreva registros históricos para representar uma execução nova. Registre uma nova avaliação separadamente, mantendo os resultados anteriores.

## Harness Score

Considere apenas checks aplicáveis. Defina `A` como aprovados, `F` como falhados e `N` como não executados, incluindo os bloqueados. Calcule:

`score = A / (A + F + N) × 100`

Se `A + F + N = 0`, informe `N/A`. Checks marcados como não aplicáveis não entram no denominador.

Informe junto ao score as contagens de checks falhados e não executados/bloqueados, com os motivos de cada falha ou não execução. Bloqueio é uma classificação e motivo de `não executado`, não um status adicional.

O score é um resumo agregado e não substitui a avaliação de cada critério individual, nem as evidências, falhas ou justificativas de checks não executados.
