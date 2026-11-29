import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import {
  addMoodBoardNote,
  deleteMoodBoardNote,
  listMoodBoardNotes,
  MAX_MOOD_BOARD_NOTES,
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
  const noteToDelete = addMoodBoardNote(sessionA, "I love cats.").note;
  const retainedNote = addMoodBoardNote(sessionA, "I design clothes.").note;
  const otherSessionNote = addMoodBoardNote(sessionB, "I love movies.").note;

  assert.equal(deleteMoodBoardNote(sessionA, noteToDelete.id), true);
  assert.deepEqual(listMoodBoardNotes(sessionA), [retainedNote]);
  assert.deepEqual(listMoodBoardNotes(sessionB), [otherSessionNote]);
  assert.equal(deleteMoodBoardNote(sessionA, noteToDelete.id), false);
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
