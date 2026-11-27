import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../knowledge");
const stopWords = new Set([
  "a", "ao", "aos", "as", "com", "como", "da", "das", "de", "do", "dos",
  "e", "em", "essa", "esse", "esta", "este", "eu", "me", "na", "nas", "no",
  "nos", "o", "os", "ou", "para", "por", "que", "se", "sem", "um", "uma"
]);

export async function loadKnowledge() {
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }

  const docs = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) continue;
    const content = await readFile(path.join(root, entry.name), "utf8");
    docs.push({ name: entry.name, content: content.slice(0, 20_000) });
  }
  return docs;
}

export function findRelevantDocs(docs, query, limit = 3) {
  const queryTerms = new Set(tokenize(query).filter((term) => !stopWords.has(term)));
  if (queryTerms.size === 0) return [];

  return docs
    .map((doc) => {
      const docTerms = tokenize(`${doc.name} ${doc.content}`);
      const termCounts = new Map();
      for (const term of docTerms) termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
      let score = 0;
      for (const term of queryTerms) {
        const count = termCounts.get(term) ?? 0;
        if (count > 0) score += 1 + Math.min(count - 1, 3) * 0.15;
      }
      return { ...doc, score };
    })
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}

function tokenize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .match(/[a-z0-9]+/g) ?? [];
}
