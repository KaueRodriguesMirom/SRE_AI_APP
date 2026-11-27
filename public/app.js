const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const conversation = document.querySelector("#conversation");
const welcome = document.querySelector("#welcome");
const sendButton = document.querySelector("#send-button");
const errorMessage = document.querySelector("#error-message");
const clearButton = document.querySelector("#clear-button");
const welcomeTemplate = welcome.cloneNode(true);

let history = [];

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message || sendButton.disabled) return;

  errorMessage.hidden = true;
  welcome?.remove();
  appendMessage("user", message);
  history.push({ role: "user", content: message });
  input.value = "";
  resizeInput();
  setLoading(true);
  const loadingMessage = appendLoadingMessage();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: history.slice(0, -1) })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Não foi possível obter uma resposta.");

    appendMessage("assistant", result.answer, result.sources);
    history.push({ role: "assistant", content: result.answer });
    history = history.slice(-12);
  } catch (error) {
    errorMessage.textContent = error.message || "Falha de comunicação com o servidor.";
    errorMessage.hidden = false;
  } finally {
    loadingMessage.remove();
    conversation.setAttribute("aria-busy", "false");
    setLoading(false);
    input.focus();
  }
});

conversation.addEventListener("click", (event) => {
  const button = event.target.closest(".suggestion");
  if (button) {
    input.value = button.dataset.prompt;
    resizeInput();
    input.focus();
    form.requestSubmit();
  }
});

clearButton.addEventListener("click", () => {
  history = [];
  conversation.replaceChildren();
  conversation.append(welcomeTemplate.cloneNode(true));
  conversation.setAttribute("aria-busy", "false");
  errorMessage.hidden = true;
  input.value = "";
  resizeInput();
  input.focus();
});

input.addEventListener("input", resizeInput);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (!sendButton.disabled) clearButton.click();
  }
});

function appendMessage(role, text, sources = []) {
  const message = document.createElement("article");
  message.className = `message ${role}`;
  message.setAttribute("aria-label", role === "user" ? "Sua mensagem" : "Resposta da AI_SRE");

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = role === "user" ? "U" : "N";

  const content = document.createElement("div");
  content.className = "message-content";
  renderFormattedText(content, text);

  if (role === "assistant" && sources.length > 0) {
    const sourceList = document.createElement("div");
    sourceList.className = "sources";
    sourceList.textContent = `Documentos consultados: ${sources.join(", ")}`;
    content.append(sourceList);
  }

  message.append(avatar, content);
  conversation.append(message);
  conversation.scrollTop = conversation.scrollHeight;
  return message;
}

function renderFormattedText(container, text) {
  const blocks = text.trim().split(/\n\s*\n/).filter(Boolean);
  for (const block of blocks) {
    const lines = block.split("\n");
    const heading = lines.length === 1 ? lines[0].match(/^#{1,3}\s+(.+)$/) : null;
    if (heading) {
      const element = document.createElement("h3");
      appendInlineFormatting(element, heading[1]);
      container.append(element);
      continue;
    }

    const listItems = lines.map((line) => line.match(/^\s*(?:[-*]|\d+\.)\s+(.+)$/));
    if (listItems.every(Boolean)) {
      const ordered = /^\s*\d+\./.test(lines[0]);
      const list = document.createElement(ordered ? "ol" : "ul");
      for (const item of listItems) {
        const listItem = document.createElement("li");
        appendInlineFormatting(listItem, item[1]);
        list.append(listItem);
      }
      container.append(list);
      continue;
    }

    const paragraph = document.createElement("p");
    appendInlineFormatting(paragraph, lines.join(" "));
    container.append(paragraph);
  }
}

function appendInlineFormatting(container, text) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index;
    container.append(document.createTextNode(text.slice(cursor, index)));
    const token = match[0];
    const element = document.createElement(token.startsWith("**") ? "strong" : token.startsWith("`") ? "code" : "em");
    element.textContent = token.startsWith("**") ? token.slice(2, -2) : token.slice(1, -1);
    container.append(element);
    cursor = index + token.length;
  }
  container.append(document.createTextNode(text.slice(cursor)));
}

function appendLoadingMessage() {
  conversation.setAttribute("aria-busy", "true");
  const message = document.createElement("article");
  message.className = "message assistant loading-message";
  message.setAttribute("aria-label", "A AI_SRE está preparando uma resposta");

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = "N";

  const content = document.createElement("div");
  content.className = "message-content";
  content.append(document.createTextNode("Analisando sua pergunta"));
  const dots = document.createElement("span");
  dots.className = "typing-dots";
  dots.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 3; index += 1) {
    dots.append(document.createElement("i"));
  }
  content.append(dots);
  message.append(avatar, content);
  conversation.append(message);
  conversation.scrollTop = conversation.scrollHeight;
  return message;
}

function setLoading(loading) {
  sendButton.disabled = loading;
  clearButton.disabled = loading;
  sendButton.querySelector(".send-label").textContent = loading ? "Pensando" : "Enviar";
}

function resizeInput() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
}
