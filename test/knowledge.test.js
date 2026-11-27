import test from "node:test";
import assert from "node:assert/strict";
import { findRelevantDocs } from "../src/knowledge.js";

test("finds the document relevant to a question, including accented terms", () => {
  const docs = [
    { name: "slo.md", content: "Definição de SLO, SLI e orçamento de erro para uma API." },
    { name: "deploy.md", content: "Checklist de deploy e reversão de mudanças." }
  ];

  const result = findRelevantDocs(docs, "Como definir um SLO para API?");

  assert.deepEqual(result.map(({ name }) => name), ["slo.md"]);
});

test("does not return documents when no query terms match", () => {
  const docs = [{ name: "runbook.md", content: "Reiniciar a fila de processamento." }];

  assert.deepEqual(findRelevantDocs(docs, "qual é o orçamento de marketing?"), []);
});
