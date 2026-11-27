# Assistente SRE

Assistente local de chat para SRE, engenharia de software e apoio a decisões de negócio. Consulta documentos Markdown locais e não executa alterações em sistemas. A configuração inicial usa Ollama e um modelo local, sem custo de API.

## Requisitos

- Node.js 20 ou superior
- [Ollama](https://ollama.com/download)

## Executar

1. Baixe o modelo com `ollama pull llama3.2:1b`.
2. Copie `.env.example` para `.env`.
3. Execute `npm start`.
4. Abra `http://127.0.0.1:3000`.

O Ollama precisa estar em execução. Para usar um provedor em nuvem, configure `OPENAI_API_KEY`, `OPENAI_MODEL` e `OPENAI_BASE_URL` no `.env`.

O servidor escuta apenas em `127.0.0.1`. Para modelos locais, a chave `ollama` é apenas um valor de compatibilidade e não é uma credencial. Não publique esta versão diretamente na internet: ela ainda não tem autenticação de usuários, controle de acesso multiusuário ou proteção contra abuso.

## Personalizar o conhecimento

Adicione arquivos `.md` em `knowledge/`. O assistente seleciona até três documentos por correspondência de palavras e informa quais arquivos foram consultados. Evite colocar segredos, credenciais, dados pessoais ou qualquer conteúdo que não possa ser processado pelo provedor configurado.

## Verificações

Execute `npm test` para verificar a seleção de documentos.

## Próximos passos antes de uso empresarial

- Adicionar autenticação, autorização por equipe e limites de uso.
- Substituir a busca simples por embeddings e um banco vetorial se a base crescer.
- Integrar GitHub, incidentes e observabilidade inicialmente com permissões somente de leitura.
- Criar avaliações com perguntas reais e respostas esperadas, fontes obrigatórias e critérios de segurança.
- Exigir aprovação humana antes de criar tickets, abrir PRs ou executar qualquer ação operacional.
