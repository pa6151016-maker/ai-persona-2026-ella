const MAX_TURNS = 10;
const histories = new Map();

export function buildConversationInput(sessionId, prompt) {
  const previousTurns = histories.get(sessionId) || [];

  const recentTurns = previousTurns.slice(-(MAX_TURNS - 1)).flatMap(({ prompt, response }) => [
    { type: "message", role: "user", content: prompt },
    {
      type: "message",
      role: "assistant",
      status: "completed",
      content: [{ type: "output_text", text: response }],
    },
  ]);

  return [...recentTurns, { type: "message", role: "user", content: prompt }];
}

export function saveConversationTurn(sessionId, prompt, response) {
  const previousTurns = histories.get(sessionId) || [];
  histories.set(sessionId, [...previousTurns, { prompt, response }].slice(-MAX_TURNS));
}
