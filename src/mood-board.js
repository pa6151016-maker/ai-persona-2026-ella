import { randomUUID } from "node:crypto";

export const MAX_MOOD_BOARD_NOTES = 8;

const boards = new Map();
const pendingCatReactions = new Set();

function requireSessionId(sessionId) {
  if (typeof sessionId !== "string" || !sessionId.trim()) {
    throw new TypeError("A session ID is required.");
  }

  return sessionId.trim();
}

function copyNote(note) {
  return { id: note.id, text: note.text };
}

export function listMoodBoardNotes(sessionId) {
  const notes = boards.get(requireSessionId(sessionId)) || [];
  return notes.map(copyNote);
}

export function addMoodBoardNote(sessionId, text, sourcePrompt = null) {
  const key = requireSessionId(sessionId);

  if (typeof text !== "string" || !text.trim()) {
    throw new TypeError("Mood board note text cannot be empty.");
  }
  if (sourcePrompt !== null && typeof sourcePrompt !== "string") {
    throw new TypeError("Mood board source prompt must be a string.");
  }

  const normalizedText = text.trim();
  const notes = boards.get(key) || [];

  if (notes.some((note) => note.text.toLowerCase() === normalizedText.toLowerCase())) {
    return { added: false, reason: "duplicate" };
  }

  if (notes.length >= MAX_MOOD_BOARD_NOTES) {
    return { added: false, reason: "limit" };
  }

  const note = {
    id: randomUUID(),
    text: normalizedText,
    sourcePrompt: sourcePrompt?.trim() || null,
  };
  boards.set(key, [...notes, note]);
  return { added: true, note: copyNote(note) };
}

export function deleteMoodBoardNote(sessionId, noteId) {
  const key = requireSessionId(sessionId);
  const notes = boards.get(key) || [];
  const deletedNote = notes.find((note) => note.id === noteId);

  if (!deletedNote) {
    return null;
  }

  const remainingNotes = notes.filter((note) => note.id !== noteId);
  if (remainingNotes.length === 0) {
    boards.delete(key);
  } else {
    boards.set(key, remainingNotes);
  }

  return { ...copyNote(deletedNote), sourcePrompt: deletedNote.sourcePrompt };
}

export function queueCatReaction(sessionId) {
  pendingCatReactions.add(requireSessionId(sessionId));
}

export function claimPendingCatReaction(sessionId) {
  return pendingCatReactions.delete(requireSessionId(sessionId));
}
