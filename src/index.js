// Express server for the AI Persona demo.
//
// This file connects the browser interface to the Persona Agent.
// It has three main responsibilities:
// 1. serve the files in /public,
// 2. provide Persona data through /api/persona,
// 3. receive interview questions through /api/chat and run the Agent.

// Load environment variables such as OPENAI_API_KEY and OPENAI_MODEL.
import "dotenv/config";

// path and fileURLToPath help us build reliable file-system paths in ES modules.
import path from "node:path";
import { fileURLToPath } from "node:url";

// Express is the web-server framework used in this demo.
import express from "express";

// run() executes an Agent from the OpenAI Agents SDK.
import { run } from "@openai/agents";

// Import both the Persona data and the Agent built from that data.
import { ellaAgent, moodBoardFactExtractorAgent, persona } from "./agent.js";
import {
  buildConversationInput,
  removeConversationHistoryForMoodBoardNote,
  saveConversationTurn,
} from "./conversation-history.js";
import {
  addMoodBoardNote,
  claimPendingCatReaction,
  deleteMoodBoardNote,
  listMoodBoardNotes,
  queueCatReaction,
} from "./mood-board.js";

// The backend must have access to the API key before it can call OpenAI.
// Notice that the key stays on the server and is never sent to the browser.
if (!process.env.OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY.");
  console.error("Create a local .env file and add your OpenAI API key.");
  process.exit(1);
}

// Create the Express application.
const app = express();

// Hosting platforms often provide their own PORT environment variable.
// When running locally, this demo falls back to port 3000.
const port = process.env.PORT || 3000;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ES modules do not provide __dirname automatically, so we derive it here.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// publicDir points to the project's /public folder.
const publicDir = path.join(__dirname, "..", "public");

// express.json() allows Express to read JSON request bodies such as
// { "prompt": "What do you think about this product?" }.
app.use(express.json());

// express.static() makes index.html, app.js, style.css, and images available
// to the browser. Visiting http://localhost:3000 therefore opens the UI.
app.use(express.static(publicDir));

// GET /api/persona returns information that the browser is allowed to display.
app.get("/api/persona", (_req, res) => {
  // Object destructuring removes behavior_guidance before sending the profile.
  // This demonstrates that server-side data does not have to be fully exposed
  // to the front end.
  const { behavior_guidance, ...publicPersona } = persona;
  res.json(publicPersona);
});

app.get("/api/mood-board", (req, res) => {
  const sessionId =
    typeof req.query.sessionId === "string" ? req.query.sessionId.trim() : "";

  if (!uuidPattern.test(sessionId)) {
    return res.status(400).json({ error: "Valid session ID is required." });
  }

  return res.json({ notes: listMoodBoardNotes(sessionId) });
});

app.delete("/api/mood-board/notes/:noteId", (req, res) => {
  const sessionId = typeof req.body?.sessionId === "string" ? req.body.sessionId.trim() : "";
  const noteId = typeof req.params.noteId === "string" ? req.params.noteId.trim() : "";

  if (!uuidPattern.test(sessionId)) {
    return res.status(400).json({ error: "Valid session ID is required." });
  }
  if (!uuidPattern.test(noteId)) {
    return res.status(400).json({ error: "Valid note ID is required." });
  }

  const deletedNote = deleteMoodBoardNote(sessionId, noteId);
  if (!deletedNote) {
    return res.status(404).json({ error: "Mood board note not found." });
  }

  removeConversationHistoryForMoodBoardNote(sessionId, deletedNote);
  queueCatReaction(sessionId);

  return res.json({
    deleted: true,
    notes: listMoodBoardNotes(sessionId),
  });
});

// POST /api/chat receives one interview question from the browser.
app.post("/api/chat", async (req, res) => {
  const sessionId = typeof req.body?.sessionId === "string" ? req.body.sessionId.trim() : "";

  if (!uuidPattern.test(sessionId)) {
    return res.status(400).json({ error: "Valid session ID is required." });
  }

  // Validate that req.body.prompt exists and is a string.
  // Optional chaining (?.) avoids an error if req.body is missing.
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";

  if (!prompt) {
    return res.status(400).json({ error: "Prompt cannot be empty." });
  }

  const catReactionPending = claimPendingCatReaction(sessionId);
  const moodBoardNotes = listMoodBoardNotes(sessionId);

  let result;
  try {
    // Include this session's recent turns and current mood-board notes.
    result = await run(
      ellaAgent,
      buildConversationInput(sessionId, prompt, moodBoardNotes),
    );
  } catch (error) {
    console.error("Agent run failed:", error);
    if (catReactionPending) queueCatReaction(sessionId);
    return res.status(500).json({ error: "Agent request failed." });
  }

  let extractedFacts;
  try {
    // Extract facts from only the current user message, not Ella's reply or old turns.
    const extraction = await run(moodBoardFactExtractorAgent, prompt);
    extractedFacts = extraction.finalOutput?.facts;

    if (!Array.isArray(extractedFacts)) {
      throw new Error("Fact extractor returned an invalid result.");
    }
  } catch (error) {
    console.error("Mood board fact extraction failed:", error);
    if (catReactionPending) queueCatReaction(sessionId);
    return res.status(500).json({ error: "Mood board fact extraction failed." });
  }

  const newlyPinned = [];
  for (const fact of extractedFacts) {
    const noteText = fact.trim();
    if (!noteText) continue;

    const added = addMoodBoardNote(sessionId, noteText, prompt);
    if (added.added) newlyPinned.push(added.note);
  }

  const responseWithoutCatReaction = newlyPinned.length
    ? `${result.finalOutput}\n\nPinned to my mood board!`
    : result.finalOutput;

  // Keep the one-time reaction out of history so it cannot be repeated later.
  saveConversationTurn(
    sessionId,
    prompt,
    responseWithoutCatReaction,
    moodBoardNotes.map(({ id }) => id),
  );

  const response = catReactionPending
    ? `${responseWithoutCatReaction}\n\nOops, my cat knocked it off!`
    : responseWithoutCatReaction;

  // Return notes for verification and later UI refresh, while preserving response.
  return res.json({
    response,
    notes: listMoodBoardNotes(sessionId),
    newlyPinned: newlyPinned.length > 0,
  });
});

// Start listening for browser requests.
app.listen(port, () => {
  console.log(`AI Persona web service running at http://localhost:${port}`);
});
