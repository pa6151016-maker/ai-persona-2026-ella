import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import {
  addMoodBoardNote,
  claimPendingCatReaction,
  deleteMoodBoardNote,
  listMoodBoardNotes,
  MAX_MOOD_BOARD_NOTES,
  queueCatReaction,
} from "./mood-board.js";

test("mood board notes stay separate for each session", () => {
  const sessionA = randomUUID();
  const sessionB = randomUUID();

  const result = addMoodBoardNote(sessionA, "I love cats.");

  assert.equal(result.added, true);
  assert.deepEqual(listMoodBoardNotes(sessionA), [result.note]);
  assert.deepEqual(listMoodBoardNotes(sessionB), []);
});

test("mood board stores no more than eight unique notes per session", () => {
  const sessionId = randomUUID();

  for (let index = 1; index <= MAX_MOOD_BOARD_NOTES; index += 1) {
    assert.equal(addMoodBoardNote(sessionId, `Fact ${index}`).added, true);
  }

  assert.deepEqual(addMoodBoardNote(sessionId, "A ninth fact."), {
    added: false,
    reason: "limit",
  });
  assert.equal(listMoodBoardNotes(sessionId).length, MAX_MOOD_BOARD_NOTES);
});

test("mood board ignores duplicate facts regardless of capitalization", () => {
  const sessionId = randomUUID();

  addMoodBoardNote(sessionId, "I love cats.");

  assert.deepEqual(addMoodBoardNote(sessionId, "  i LOVE cats. "), {
    added: false,
    reason: "duplicate",
  });
  assert.equal(listMoodBoardNotes(sessionId).length, 1);
});

test("deleting a note removes only that note from its session", () => {
  const sessionA = randomUUID();
  const sessionB = randomUUID();
  const sourcePrompt = "I have two cats.";
  const noteToDelete = addMoodBoardNote(sessionA, "I love cats.", sourcePrompt).note;
  const retainedNote = addMoodBoardNote(sessionA, "I design clothes.").note;
  const otherSessionNote = addMoodBoardNote(sessionB, "I love movies.").note;

  assert.deepEqual(deleteMoodBoardNote(sessionA, noteToDelete.id), {
    ...noteToDelete,
    sourcePrompt,
  });
  assert.deepEqual(listMoodBoardNotes(sessionA), [retainedNote]);
  assert.deepEqual(listMoodBoardNotes(sessionB), [otherSessionNote]);
  assert.equal(deleteMoodBoardNote(sessionA, noteToDelete.id), null);
});

test("a deleted fact can be saved again and receives a new note ID", () => {
  const sessionId = randomUUID();
  const original = addMoodBoardNote(sessionId, "I love cats.").note;

  deleteMoodBoardNote(sessionId, original.id);

  const sharedAgain = addMoodBoardNote(sessionId, "I love cats.");
  assert.equal(sharedAgain.added, true);
  assert.notEqual(sharedAgain.note.id, original.id);
});

test("cat reaction is pending once per session until claimed", () => {
  const sessionA = randomUUID();
  const sessionB = randomUUID();

  queueCatReaction(sessionA);

  assert.equal(claimPendingCatReaction(sessionB), false);
  assert.equal(claimPendingCatReaction(sessionA), true);
  assert.equal(claimPendingCatReaction(sessionA), false);
});

test("mood board rejects missing session IDs and empty facts", () => {
  assert.throws(() => listMoodBoardNotes(" "), {
    name: "TypeError",
    message: "A session ID is required.",
  });
  assert.throws(() => addMoodBoardNote(randomUUID(), "  "), {
    name: "TypeError",
    message: "Mood board note text cannot be empty.",
  });
});
