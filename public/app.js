// Front-end logic for the AI Persona demo.
//
// This file runs in the browser. Its main jobs are:
// 1. find and update HTML elements,
// 2. load Persona data from the server,
// 3. send interview questions to the server,
// 4. display the conversation and interface states.

// querySelector() finds an element in index.html using a CSS selector.
// Keeping these references here makes it easy to update the interface later.
const form = document.querySelector("#chatForm");
const input = document.querySelector("#promptInput");
const sendButton = document.querySelector("#sendButton");
const conversation = document.querySelector("#conversation");
const portrait = document.querySelector("#personaPortrait");
const status = document.querySelector("#personaStatus");
const statusText = document.querySelector("#statusText");
const personaName = document.querySelector("#persona-name");
const personaMeta = document.querySelector("#personaMeta");
const personaSummary = document.querySelector("#personaSummary");
const initialAvatar = document.querySelector("#initialAvatar");
const initialAuthor = document.querySelector("#initialAuthor");
const initialMessage = document.querySelector("#initialMessage");
const moodBoardNotes = document.querySelector("#moodBoardNotes");
const moodBoardEmpty = document.querySelector("#moodBoardEmpty");
const moodBoardCount = document.querySelector("#moodBoardCount");
const moodBoardStatus = document.querySelector("#moodBoardStatus");

// These variables hold data that is loaded after the page starts.
// "let" is used because their values will change later.
let persona = null;
let personaImage = "";
let moodBoardLoaded = false;
let isRemovingNote = false;
const sessionId = sessionStorage.getItem("ellaSessionId") || crypto.randomUUID();
sessionStorage.setItem("ellaSessionId", sessionId);

// Move the conversation window to the newest message.
function scrollToLatest() {
  conversation.scrollTop = conversation.scrollHeight;
}

// Automatically grow the textarea as the user types, up to 140 px.
function resizeInput() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
}

// Create one chat message using DOM elements rather than inserting raw HTML.
// The function receives one object argument and uses destructuring to read it.
function createMessage({ author, text, type, thinking = false }) {
  const row = document.createElement("article");
  row.className = `message-row ${type}-message-row`;

  // Persona messages include an avatar. User messages do not.
  if (type === "persona") {
    const avatar = document.createElement("img");
    avatar.className = "message-avatar";
    avatar.src = personaImage;
    avatar.alt = "";
    row.appendChild(avatar);
  }

  const block = document.createElement("div");
  block.className = "message-block";

  const authorLabel = document.createElement("span");
  authorLabel.className = "message-author";
  authorLabel.textContent = author;

  const bubble = document.createElement("div");
  bubble.className = `message-bubble ${type === "persona" ? "persona-bubble" : "user-bubble"}`;
  if (thinking) bubble.classList.add("thinking-bubble");

  // textContent displays text safely without interpreting it as HTML.
  bubble.textContent = text;

  block.append(authorLabel, bubble);
  row.appendChild(block);
  conversation.appendChild(row);
  scrollToLatest();

  // Return references so the caller can update this message later.
  return { row, bubble };
}

// Update the interface while a request is waiting for the AI response.
function setThinking(isThinking) {
  status.classList.toggle("is-thinking", isThinking);
  statusText.textContent = isThinking
    ? `${persona?.name || "Persona"} is thinking...`
    : "Ready to chat";

  updateControls();
}

function updateControls() {
  const isBusy = status.classList.contains("is-thinking") || isRemovingNote || !moodBoardLoaded;
  input.disabled = isBusy;
  sendButton.disabled = isBusy;
  moodBoardNotes.querySelectorAll(".note-remove").forEach((button) => {
    button.disabled = isBusy;
  });
}

// Load the public Persona profile from our own Express server.
// fetch() is the browser API used for HTTP requests.
async function loadPersona() {
  const response = await fetch("/api/persona");

  if (!response.ok) {
    throw new Error("Could not load persona profile.");
  }

  // response.json() converts the JSON response into a JavaScript object.
  persona = await response.json();
  personaImage = persona.image;

  // Fill the interface with data received from the Persona JSON on the server.
  document.title = `AI Persona — ${persona.name}`;
  personaName.textContent = persona.name;
  personaMeta.textContent = `${persona.age} years old · ${persona.job}`;
  personaSummary.textContent = `${persona.personality}. Interests: ${persona.interests.join(", ")}.`;

  portrait.src = personaImage;
  portrait.alt = `Portrait of ${persona.name}`;
  initialAvatar.src = personaImage;
  initialAuthor.textContent = persona.name;
  initialMessage.textContent = `Hi, I’m ${persona.name}. Nice to meet you. What would you like to ask me?`;

  input.placeholder = `Ask ${persona.name} something...`;
  statusText.textContent = "Ready to chat";
  updateControls();
  input.focus();
}

function renderMoodBoard(notes) {
  if (!Array.isArray(notes)) {
    throw new Error("Mood board response did not contain a notes list.");
  }

  moodBoardNotes.replaceChildren();
  moodBoardEmpty.hidden = notes.length > 0;
  moodBoardCount.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"} pinned`;

  for (const note of notes) {
    if (typeof note?.id !== "string" || typeof note?.text !== "string") {
      throw new Error("Mood board response contained an invalid note.");
    }

    const item = document.createElement("li");
    item.className = "swatch-note";

    const pin = document.createElement("span");
    pin.className = "swatch-pin";
    pin.setAttribute("aria-hidden", "true");

    const text = document.createElement("p");
    text.className = "swatch-note-text";
    text.textContent = note.text;

    const removeButton = document.createElement("button");
    removeButton.className = "note-remove";
    removeButton.type = "button";
    removeButton.dataset.noteId = note.id;
    removeButton.setAttribute("aria-label", `Remove note: ${note.text}`);
    removeButton.textContent = "×";

    item.append(pin, text, removeButton);
    moodBoardNotes.appendChild(item);
  }

  moodBoardStatus.textContent = notes.length
    ? `Mood board updated with ${notes.length} ${notes.length === 1 ? "note" : "notes"}.`
    : "Your board is ready for its first swatch.";
  moodBoardLoaded = true;
  updateControls();
}

async function loadMoodBoard() {
  const response = await fetch(`/api/mood-board?sessionId=${encodeURIComponent(sessionId)}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not load mood board.");
  }

  renderMoodBoard(data.notes);
}

function waitForAnimation(element) {
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timeoutId);
      element.removeEventListener("animationend", finish);
      resolve();
    };

    const timeoutId = setTimeout(finish, 800);
    element.addEventListener("animationend", finish, { once: true });
  });
}

async function removeMoodBoardNote(noteId, item, button) {
  isRemovingNote = true;
  updateControls();
  item.classList.add("is-being-knocked");

  const paw = document.createElement("span");
  paw.className = "cat-paw";
  paw.setAttribute("aria-hidden", "true");
  paw.textContent = "🐾";
  item.appendChild(paw);

  await waitForAnimation(paw);

  try {
    const response = await fetch(`/api/mood-board/notes/${encodeURIComponent(noteId)}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not remove note.");
    }

    renderMoodBoard(data.notes);
    moodBoardStatus.textContent = "Note removed from the mood board.";
  } catch (error) {
    item.classList.remove("is-being-knocked");
    paw.remove();
    moodBoardStatus.textContent = `Could not remove note. ${error.message}`;
  } finally {
    isRemovingNote = false;
    updateControls();
  }
}

// Send one interview question to the backend and display the response.
async function submitPrompt() {
  const prompt = input.value.trim();

  // Stop if the prompt is empty, a request is already running,
  // or Persona data has not finished loading.
  if (!prompt || sendButton.disabled || !persona) return;

  createMessage({ author: "You", text: prompt, type: "user" });

  input.value = "";
  resizeInput();
  setThinking(true);

  // Add a temporary message that will later be replaced by the AI response.
  const thinkingMessage = createMessage({
    author: persona.name,
    text: "Thinking...",
    type: "persona",
    thinking: true,
  });

  try {
    // POST sends data to the server. JSON.stringify() converts a JavaScript
    // object into JSON text for the HTTP request body.
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, sessionId }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Chat request failed.");
    }

    // Replace the temporary Thinking message with the real Agent response.
    thinkingMessage.bubble.classList.remove("thinking-bubble");
    thinkingMessage.bubble.textContent = data.response;
    renderMoodBoard(data.notes);
  } catch (error) {
    // Network errors and server errors are both handled here.
    thinkingMessage.bubble.classList.remove("thinking-bubble");
    thinkingMessage.bubble.textContent = `Sorry, I couldn’t respond just now. ${error.message}`;
  } finally {
    // finally runs whether the request succeeded or failed.
    setThinking(false);
    input.focus();
    scrollToLatest();
  }
}

// Prevent the browser's normal form submission and use our JavaScript function.
form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitPrompt();
});

// Resize the textarea whenever its content changes.
input.addEventListener("input", resizeInput);

// Enter sends a message. Shift + Enter keeps the normal newline behavior.
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

moodBoardNotes.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest(".note-remove");
  if (!button || !moodBoardNotes.contains(button)) return;

  const item = button.closest(".swatch-note");
  removeMoodBoardNote(button.dataset.noteId, item, button);
});

// The interface starts disabled because Persona data has not loaded yet.
input.disabled = true;
sendButton.disabled = true;

// Start loading Persona data as soon as this script runs.
// If loading fails, show the error in the interface instead of crashing silently.
loadPersona().catch((error) => {
  statusText.textContent = "Persona unavailable";
  initialMessage.textContent = error.message;
});

loadMoodBoard().catch((error) => {
  moodBoardStatus.textContent = `Could not load mood board. ${error.message}`;
});
