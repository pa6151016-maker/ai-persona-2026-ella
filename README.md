# AI Persona 2026 — Student Demo

This is the student starter project for the Creative Product Design course. It includes a working AI Persona named **Ella**, an OpenAI Agent, a small Express server, and a browser-based chat interface.

**Learning goal:** design an AI's behavior by changing its surrounding application, instructions, and context — without retraining the underlying language model.

## Class challenges

1. **Clone and run** this project on your own computer.
2. **Publish your own copy** to a new GitHub repository.
3. Use **AI-assisted coding** to give Ella **session memory**, so she can recall earlier messages in the same conversation.
4. **Extend the Persona creatively** and demonstrate how your design changes its behavior.

Start by confirming the original version works. **Do not add memory before testing the original behavior.**

## Before you begin

- Install **Git**, **VS Code**, and a current **Node.js LTS** release (Node.js 22 or later is recommended).
- Have a **GitHub account**. This teacher repository is private: you need access permission to clone it.
- Have an **OpenAI API key** with available API credits and access to the model specified in the project's configuration. ChatGPT subscriptions and API billing are separate.

Check your terminal:

~~~bash
git --version
node --version
npm --version
~~~

## 1. Clone the repository

In VS Code, use **Source Control → Clone Repository**, paste the repository URL, and select a local folder. Or use the terminal:

~~~bash
git clone https://github.com/weichichien/ai-persona-2026-student-demo.git
cd ai-persona-2026-student-demo
~~~

Open the cloned project folder in VS Code. If GitHub reports a permission error, confirm that your GitHub account has access to this private repository.

## 2. Install dependencies and configure the API key

Open the **VS Code Terminal** in the project folder:

~~~bash
npm install
~~~

Make a copy of **.env.example** in the project root and name the copy **.env**. Edit the copy:

~~~dotenv
OPENAI_API_KEY=your_actual_openai_api_key
OPENAI_MODEL=gpt-5.6-luna
~~~

Use a model available to your API project if the configured model is not accessible. Never put your real API key in source files, screenshots, or GitHub commits. **.env is excluded by .gitignore**.

**Use npm install rather than npm ci for this starter repository.** The currently committed package-lock.json may be synchronized with package.json by npm install; keep the lockfile rather than deleting it.

## 3. Run the Persona web app

~~~bash
npm start
~~~

Open **http://localhost:3000** in your browser. You should see Ella and be able to send her messages. The API key remains on the local server, not in the browser code.

Keep the terminal open while using the website. Press **Ctrl+C** in the terminal to stop the server. To run the terminal demos below, use a second terminal or stop the server first.

## 4. Explore the three terminal demos

These scripts are retained as independent teaching demonstrations. Run them from the project root after installing dependencies and configuring .env.

| Command | What it demonstrates |
| --- | --- |
| `node scripts/test-openai.js` | A basic OpenAI Responses API request to verify authentication and connectivity. |
| `node scripts/prompt-openai.js` | A direct prompt/response call without an Agent. Type one question in the terminal. |
| `npm run prompt:agent` | A minimal Agent implemented with the OpenAI Agents SDK. Type one question and compare the behavior with the direct call. |

The minimal Agent in **src/agent.js** is intentionally separate from **ellaAgent**. These scripts do **not** provide session memory. They each make an independent request and require a working network connection, valid API credentials, and model access.

## 5. Make this project your own GitHub repository

Cloning does **not** automatically create a repository under your GitHub account. In the cloned folder, Git's **origin** initially points to the teacher's repository.

1. On GitHub, choose **New repository**. Give it a new name (for example, `my-ai-persona`), choose **Private** unless you have a reason to publish it, and **do not** initialize it with a README, .gitignore, or license.
2. In VS Code's terminal, check the existing remote, replace it with your new repository's URL, and push:

~~~bash
git remote -v
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
~~~

Replace **YOUR_USERNAME** and **YOUR_REPOSITORY** with your own GitHub information. Check `git remote -v` again: **origin should point to your account, not to the teacher's repository**. Refresh your new GitHub repository page to confirm the files arrived.

These steps publish the **source code** to GitHub; they do not deploy a public website. The application still runs locally with `npm start`.

Before every push, review changed files and confirm that **.env and your API key are not included**.

## 6. Challenge: give Ella session memory

The original app intentionally has **no conversation memory**. The browser displays earlier messages, but the server currently sends **only the newest prompt** to the Agent. Try this before changing any code:

> User: I have a dog named Cookie.
>
> User: What is my dog's name?

Today, the second request does not automatically contain the first one. Your task is to use **Copilot, Codex, or another AI-assisted coding tool** to design and implement **session memory**: Ella should use previous turns in the **same conversation** when responding.

**Minimum acceptance criteria:**

- Ella correctly answers the two-turn Cookie test in one conversation.
- Earlier messages are actually provided to the Agent or otherwise carried through an appropriate conversation mechanism; showing old messages only in the browser does not count.
- Conversations from different users or sessions do not accidentally share one global history.
- The original web chat still works after your changes.

Start by asking your coding assistant to **inspect `src/index.js` and `public/app.js`, propose an implementation plan, then make changes**. Test the result rather than assuming generated code is correct. Persistent memory across browser sessions is an **optional extension**, not a requirement for the first challenge.

Commit and push your working result:

~~~bash
git status
git add .
git commit -m "Add session memory to AI Persona"
git push
~~~

Review `git status` and staged files before committing. If `git add .` staged anything sensitive, unstage it first.

## 7. Creative extension

Once session memory works, develop at least one idea of your own. For example: redesign Ella's personality or role, introduce multiple Personas, add a visible memory/reset control, improve the interview interface, or let the Persona use a tool.

Explain what you changed, why you chose it, and how you verified the behavior. Commit and push this iteration separately so your Git history shows the development process.

## Project structure

~~~text
public/
  index.html             Browser page
  style.css              Visual design
  app.js                 Front-end chat interaction
  assets/                Persona images
src/
  index.js               Express server and /api endpoints
  agent.js               Minimal Agent and Persona Agent instructions
  personas/001.json      Ella's profile and behavior guidance
scripts/
  test-openai.js         API connectivity demo
  prompt-openai.js       Direct Responses API demo
  prompt-agent.js        Minimal Agent demo
.env.example             Safe example of local environment variables
.gitignore               Excludes secrets and local dependencies
package.json             Dependencies and npm scripts
package-lock.json        Dependency lockfile
~~~

Persona identity, interests, and behavior guidelines live in **src/personas/001.json**. **src/agent.js** turns this data into Agent instructions. The back end in **src/index.js** handles requests to OpenAI; **public/app.js** controls the browser conversation.

## Troubleshooting

- **Clone fails:** confirm GitHub login and permission to access the private teacher repository.
- **npm install fails:** check Node.js and npm versions, internet access, and package-manager error output.
- **Missing OPENAI_API_KEY:** check that a real **.env** file exists in the project root.
- **Authentication, quota, or model error:** confirm your API key, billing/credits, and access to the configured model.
- **Cannot open the page:** make sure `npm start` is still running and check the URL and port shown in the terminal.
- **Memory seems to work only in the interface:** inspect the requests to `/api/chat` and confirm earlier turns reach the Agent.

Do not publish API keys, personal interview data, or material you do not have permission to distribute.

## My Design Change: Ella's Memory Jar

### 1. Idea and why it matters

Ella's Memory Jar makes session memory visible and user-controlled. Ella keeps short notes about facts a user shares, such as their name or likes, and can use those notes in later replies. The user can see each note and remove it when they no longer want Ella to use it. This makes AI memory easier to understand and control, while giving Ella a playful way to acknowledge what she learns.

Memory is temporary: it belongs to one browser session and is cleared when the server restarts. No database or persistent account storage is used.

### Status

Session IDs per tab and session memory (the last 10 turns) are implemented and tested. The memory jar panel, forget button, and persona update are planned as future work.

### 2. Expected behavior

- The browser creates a session ID and sends it with every chat message.
- Ella receives up to 10 user turns for that session, including the current prompt, along with available replies to earlier turns.
- After each reply, the server extracts up to 8 short facts about the user and stores them for that session.
- The user can view the session's notes in a memory jar and remove an individual note.
- Ella uses current notes naturally and reacts playfully when a new note is added.
- After a note is removed, it is no longer provided as memory or retained in conversation history, so Ella should not mention it again unless the user shares it again.
- A new browser tab starts with an empty jar. Memory is lost when the server restarts.

### 3. Components and information flow

1. The browser creates a session ID and keeps it for that tab.
2. The browser sends the session ID and the user's prompt to `POST /api/chat`.
3. The server uses the session ID to retrieve that session's history and memory notes, then gives the recent history and current notes to Ella.
4. After Ella replies, the server updates the session history and extracts and stores up to 8 short user facts.
5. The browser displays Ella's response and refreshes the notes from the server.
6. The browser loads notes through a memory-jar API and sends a delete request with the session ID and note ID when the user presses the note's forget button.
7. The server removes the selected note and any related history from that session. Other sessions are not affected.

All session data stays in server memory; restarting the server clears it.

### 4. Files to change

- `src/index.js` — validate session IDs; handle chat, get-memory, and delete-memory requests; connect session history and memories to Ella.
- `src/conversation-history.js` — keep each session's recent conversation turns in server memory and build the Agent input.
- `src/conversation-history.test.js` — test per-session isolation and the 10-turn input limit.
- `src/agent.js` — build the Agent input so Ella can refer to current memories and respond playfully when a new one is added.
- `public/app.js` — create and send a per-tab session ID; load and refresh memory notes; render note cards; send forget requests.
- `public/index.html` — add the memory jar panel and its accessible structure.
- `public/style.css` — style the side panel and paper-like note cards, including their forget buttons.

### 5. Step-by-step plan

Each step is small and should be tested before moving on.

1. **Create and send a session ID.** Update `public/app.js` to generate an ID for each browser tab and include it with chat requests. Update `src/index.js` to require and validate it. Test that chat still works and two tabs use different IDs.
   **Files:** `public/app.js`, `src/index.js`

2. **Add per-session conversation history.** Store messages separately by session ID, send the latest 10 user turns (including the current prompt) and earlier replies to Ella, and append each user message and reply to that session's history. Test follow-up recall in one tab and confirm another tab does not receive that history.
   **Files:** `src/index.js`, `src/conversation-history.js`, `src/conversation-history.test.js`

3. **Add server-side memory storage and APIs.** Store up to 8 short facts per session, extract facts after each reply, provide an API to get the jar, and provide an API to delete one note. Test adding, listing, limiting, and deleting notes, and confirm sessions stay separate.
   **Files:** `src/index.js`, `src/agent.js`

4. **Use current memories in Ella's replies.** Pass only the current jar notes along with the recent history. Make Ella refer to notes naturally and react playfully when a new note is saved. When a note is deleted, also remove related content from that session's history before the next request. Test that Ella can use a saved name or like, and does not use a deleted note.
   **Files:** `src/index.js`, `src/agent.js`

5. **Build the memory jar interface.** Add a side panel, render each memory as a small paper note card, and add an accessible forget button to each card. Load notes when the page starts and refresh them after chat replies and deletions. Test that the panel stays in sync with server state.
   **Files:** `public/index.html`, `public/app.js`, `public/style.css`

6. **Test session and restart behavior.** Verify that a new tab gets an empty jar, that deleting a note affects only the current session, and that restarting the server clears all session history and notes.
   **Files:** No additional files; test the completed changes.

### 6. Test checklist

- [x] Ella remembers my name and likes in the same tab: passed
- [x] A new tab does not know my name: passed
- [x] Each tab has its own session ID (checked in DevTools Session storage and Network payload): passed
- [x] Memory is cleared after server restart: passed

### 7. Debug log

- **At first Ella seemed to have no memory**
- **Steps:** tested after Copilot finished.
- **Expected:** Ella remembers my name.
- **Actual:** she did not.
- **Evidence:** no Node.js terminal was running, so the old server version was used.
- **Fix:** restarted the server with `npm start` and hard-refreshed the page.
- **Result:** memory works.

### 8. Reflection
- The LLM itself has no memory. The application must save the conversation and send it again every time.
- Working step by step with AI and testing each step helped me find problems early.
- I learned that a good bug report needs steps, expected result, actual result, and evidence.

## Ella Variation: Ella's Mood Board

### Idea

Ella's Mood Board makes the things Ella learns about a user visible as fabric-swatch-style notes pinned beside the chat. The board belongs to one browser tab's session and stays in server memory only, so opening a new tab starts with an empty board and restarting the server clears it.

### How this variation changes Ella

Ella remains a cheerful 33-year-old fashion designer who loves pets and movies. The Mood Board gives her a new function: she keeps up to eight short facts the user shares and can occasionally use them as natural design inspiration, rather than bringing them up in every reply. When a new fact is pinned, she briefly acknowledges it. When a note is removed, a small cat paw animation plays and Ella says in her next reply, “Oops, my cat knocked it off!” A deleted fact is removed from saved conversation context, but Ella may save it again if the user shares it again.

### Expected behavior

- After each reply, extract up to eight short facts about the user for that session and show them as pinned notes.
- Display the notes in an “Ella's Mood Board” side panel, styled like fabric swatches.
- Briefly acknowledge when a new note is pinned.
- Give each note a remove button. Removing a note plays a small cat paw animation and cues Ella to mention the cat in her next reply.
- Do not use a deleted note from saved memory or earlier conversation context. If the user shares that fact again, it may be saved again.
- Use the notes as design inspiration naturally and occasionally, not in every reply.
- Keep the board separate for each tab/session and clear all session data when the server restarts.

### Components and information flow

1. The browser creates or reuses the tab's session ID and sends it with each chat request.
2. The server retrieves that session's recent conversation history and mood-board notes.
3. Ella replies using the current notes as context. The server extracts up to eight short user facts and saves new notes to that session's in-memory board.
4. The browser displays the reply and refreshes the side panel with the current notes.
5. When a note is removed, the browser sends its session ID and note ID to the server, plays the cat paw animation, and refreshes the board. The server removes it from the board and saved context, then cues Ella's next reply with the cat reaction.
6. All notes, conversation history, and pending reaction cues are held in server memory; there is no database or persistence across server restarts.

### Files to change

- `src/mood-board.js` — new per-session, in-memory note storage and add/list/delete behavior, capped at eight notes.
- `src/mood-board.test.js` — new tests for note limits, deletion, and session isolation.
- `src/index.js` — connect chat to the mood-board store and provide endpoints for listing and deleting notes.
- `src/agent.js` — guide Ella to use current notes naturally and respond to new or removed notes.
- `src/conversation-history.js` — pass session context to Ella and remove deleted facts from saved history.
- `src/conversation-history.test.js` — test recent-history behavior and deleted-note context.
- `public/index.html` — add the Mood Board side panel.
- `public/app.js` — load and refresh notes, render notes and send remove requests.
- `public/style.css` — style fabric-swatch notes and the cat paw animation.
- `README.md` — document the variation and its tests.

### Five-step plan

1. [x] **Add an isolated mood-board store.** Implement per-session note listing, addition, and deletion, capped at eight facts. Test session isolation, the cap, and deleting one note.
   **Files:** `src/mood-board.js`, `src/mood-board.test.js`

2. [x] **Connect fact extraction and memory to chat.** Extract facts after replies, save them to the session board, give Ella the current notes, acknowledge newly pinned notes, and preserve the existing 10-turn history. Test that notes are saved, limited, and isolated between sessions.
   **Files:** `src/index.js`, `src/agent.js`, `src/conversation-history.js`, `src/conversation-history.test.js`

3. [x] **Implement forgetting and the next-reply cat reaction.** Add note deletion, remove deleted facts from saved context, and cue the cat reaction once on Ella's next reply. Allow a fact to be saved again if the user shares it again. Test deletion, context removal, the one-time cue, and session isolation.
   **Files:** `src/index.js`, `src/conversation-history.js`, `src/conversation-history.test.js`, and `src/mood-board.js` / `src/mood-board.test.js` if needed

4. [x] **Build the Mood Board side panel.** Add accessible fabric-swatch notes and remove buttons, play the cat paw animation, and refresh the board on page load, after replies, and after removals. Test the panel, animation, responsive layout, and accessibility in the browser.
   **Files:** `src/index.js` (board read endpoint), `public/index.html`, `public/app.js`, `public/style.css`

5. [x] **Document and verify the completed behavior.** Update this README section and run focused tests plus browser checks for separate tabs, deletion and re-sharing, and clearing data after a server restart.
   **Files:** `README.md`

### Test checklist

- [x] The board updates after a reply and displays newly extracted user facts.
- [x] The board stores no more than eight short facts per session.
- [x] Ella can use a current note naturally without mentioning notes in every reply.
- [x] A new tab starts with an empty board, and reloading the same tab restores its board.
- [x] Clicking a note's (x) plays a cat paw animation under one second and removes the note.
- [x] Ella gives the cat reaction in her next reply only.
- [x] A deleted fact is absent from saved context and is not recalled from earlier turns.
- [x] Sharing a deleted fact again can add it back to the board.
- [x] Removing a note in one session does not affect another session.
- [x] Restarting the server clears the board and session history.

**Result:** All 10 tests passed.

### Debug log

- **Steps:** Opened the app on port 3000, hard-refreshed the page, and checked the Mood Board request in the Network panel.
- **Expected:** The board request returns an empty JSON note list for a new session, and chat remains enabled.
- **Actual:** The request returned a 404 HTML page; the board showed a JSON parsing error and chat controls stayed disabled.
- **Evidence:** Network showed `GET /api/mood-board?sessionId=...` returning 404 with an HTML response. An older Node.js server process was still listening on port 3000.
- **Fix:** Stopped the stale server process and restarted the current app, which includes the Mood Board read endpoint.
- **Result:** The request returned 200 with `{"notes":[]}`; the Mood Board loaded and the message box and Send button were enabled.


### Reflection
- I turned invisible AI memory into a visible mood board, so users can see and control what Ella remembers.
- Combining function and personality (a fashion designer with a cat) made the interaction warmer and more fun.
- Allowing deleted facts to be learned again taught me that memory design is about user control.
- Approving the plan first and building step by step helped me test and debug each part.