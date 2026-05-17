# Evaluate-to-Continue — Signal Prototype

A fully functional MERN stack prototype of the **Evaluate-to-Continue** solution for ChatGPT.

Every AI response comes with three integrated layers:

1. **Evaluation layer** — A specific, targeted flag (not generic) about the single most important thing to know before using the response: a date-sensitive claim, a hidden assumption, a completeness gap, or a reasoning weakness.
2. **How I got here** — Expandable section showing exactly what was assumed, what was left out, and what the AI is less certain about.
3. **Judgment-activating follow-up** — Instead of "want me to continue?", a question that requires the user to evaluate the response against their actual situation before the next step unlocks.
4. **Feedback loop** — Yes/No rating on whether the flag was useful, which feeds back into model calibration over time.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB (Atlas) |
| AI | Anthropic Claude (swap for OpenAI in `aiService.js`) |
| Deployment | Netlify (client) + Railway/Render (server) |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier is fine)
- Anthropic API key (get one at console.anthropic.com)

### 1. Clone and install

```bash
git clone <your-repo>
cd evaluate-to-continue
```

### 2. Start the server

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5001
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/evaluate_to_continue
ANTHROPIC_API_KEY=sk-ant-...
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev
```

Server runs at `http://localhost:5001`. Health check: `http://localhost:5001/api/health`

### 3. Start the client

```bash
cd client
npm install
npm run dev
```

Client runs at `http://localhost:5173`. Vite proxies `/api` to the server automatically.

---

## Deploying to Netlify + Railway

### Frontend → Netlify

1. Push to GitHub
2. In Netlify: **New site from Git** → select your repo
3. Build settings:
   - Base directory: `client`
   - Build command: `npm install && npm run build`
   - Publish directory: `client/dist`
4. Environment variables:
   - `VITE_API_URL` = `https://your-server.railway.app` (your deployed server URL)
5. Deploy

### Backend → Railway

1. New project → Deploy from GitHub
2. Set root directory to `server`
3. Environment variables:
   - `MONGODB_URI` = your Atlas connection string
   - `ANTHROPIC_API_KEY` = your key
   - `CLIENT_URL` = your Netlify URL (e.g. `https://your-app.netlify.app`)
   - `NODE_ENV` = `production`
   - `PORT` = `5001` (Railway sets this automatically, but include it)
4. Deploy

---

## Swapping to OpenAI

In `server/services/aiService.js`, replace the top of the file:

```js
const OpenAI = require('openai');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODEL = 'gpt-4o';

async function generateMainResponse(messages) {
  const res = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      { role: 'system', content: 'You are a helpful AI assistant...' },
      ...messages,
    ],
  });
  return res.choices[0].message.content;
}
```

Update `.env` to use `OPENAI_API_KEY` instead of `ANTHROPIC_API_KEY`.

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/message` | Send message, get response + evaluation |
| POST | `/api/chat/follow-up` | Select a follow-up option, get tailored response |
| GET | `/api/conversations` | List all conversations |
| GET | `/api/conversations/:id` | Load a conversation with messages |
| DELETE | `/api/conversations/:id` | Delete a conversation |
| POST | `/api/feedback` | Submit yes/no feedback on a flag |
| GET | `/api/health` | Health check |

---

## Architecture

```
Client (React)
  └── ChatContext (global state)
       ├── Sidebar (conversation list)
       └── Main
            ├── ChatWindow
            │    └── MessageBubble
            │         ├── AI response (react-markdown)
            │         ├── EvaluationLayer    ← core feature
            │         │    └── HowIGotHere  ← expandable
            │         ├── JudgmentFollowUp  ← options
            │         └── FeedbackRow       ← yes/no
            └── InputBar

Server (Express)
  ├── POST /api/chat/message
  │    ├── generateMainResponse()   → Anthropic call #1
  │    └── generateEvaluation()     → Anthropic call #2
  ├── POST /api/chat/follow-up
  │    ├── generateFollowUpResponse() → Anthropic call #3
  │    └── generateEvaluation()       → Anthropic call #4
  └── MongoDB (Conversation + Message models)
```

---

## Troubleshooting

**"Failed to send. Check your API key and server."**
→ Confirm `ANTHROPIC_API_KEY` is set in `server/.env` and the server is running.

**CORS errors in browser**
→ Make sure `CLIENT_URL` in server `.env` matches exactly where your client runs (including protocol and port).

**MongoDB connection error**
→ Ensure your IP is whitelisted in MongoDB Atlas → Network Access, and the URI format is correct.
