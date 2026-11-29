import { randomUUID } from "node:crypto";

export const MAX_MOOD_BOARD_NOTES = 8;

const boards = new Map();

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

export function addMoodBoardNote(sessionId, text) {
  const key = requireSessionId(sessionId);

  if (typeof text !== "string" || !text.trim()) {
    throw new TypeError("Mood board note text cannot be empty.");
  }

  const normalizedText = text.trim();
  const notes = boards.get(key) || [];

  if (notes.some((note) => note.text.toLowerCase() === normalizedText.toLowerCase())) {
    return { added: false, reason: "duplicate" };
  }

  if (notes.length >= MAX_MOOD_BOARD_NOTES) {
    return { added: false, reason: "limit" };
  }

  const note = { id: randomUUID(), text: normalizedText };
  boards.set(key, [...notes, note]);
  return { added: true, note: copyNote(note) };
}

export function deleteMoodBoardNote(sessionId, noteId) {
  const key = requireSessionId(sessionId);
  const notes = boards.get(key) || [];
  const remainingNotes = notes.filter((note) => note.id !== noteId);

  if (remainingNotes.length === notes.length) {
    return false;
  }

  if (remainingNotes.length === 0) {
    boards.delete(key);
  } else {
    boards.set(key, remainingNotes);
  }

  return true;
}
