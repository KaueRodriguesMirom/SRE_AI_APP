# Exemplo: definir um SLO para uma API

Este arquivo é um exemplo didático, não uma política corporativa.

## Comece pelo usuário

Escolha uma jornada importante para o usuário e defina o que significa sucesso para essa jornada. Para uma API, isso pode incluir respostas corretas dentro de um limite de latência, e não apenas disponibilidade de processo.

## Defina indicador e janela

Documente o indicador de nível de serviço (SLI), a meta do objetivo de nível de serviço (SLO), a janela de medição e as exclusões. A meta deve ser baseada nas necessidades dos usuários e na capacidade operacional, não copiada automaticamente de outro serviço.

## Use orçamento de erro para orientar mudanças

O orçamento de erro é a parte permitida de falhas na janela do SLO. A equipe pode usá-lo junto com impacto e risco para decidir quando priorizar confiabilidade ou entrega. Defina previamente quem toma essa decisão e como ela será comunicada.

## Revise com dados

Revise o SLI, o SLO e os alertas após mudanças relevantes, incidentes e feedback de usuários. Alertas devem indicar impacto acionável; alertas baseados apenas em sintomas internos podem gerar ruído.
