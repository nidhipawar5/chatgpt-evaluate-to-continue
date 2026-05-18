# Evaluate-to-Continue —  [Prototype](https://chatgptprototype.netlify.app/)

A fully functional MERN stack prototype of the **Evaluate-to-Continue** solution for ChatGPT.

Every AI response comes with three integrated layers:

1. **Evaluation layer** — A specific, targeted flag (not generic) about the single most important thing to know before using the response: a date-sensitive claim, a hidden assumption, a completeness gap, or a reasoning weakness.
2. **How I got here** — Expandable section showing exactly what was assumed, what was left out, and what the AI is less certain about.
3. **Judgment-activating follow-up** — Instead of "want me to continue?", a question that requires the user to evaluate the response against their actual situation before the next step unlocks.
4. **Feedback loop** — Yes/No rating on whether the flag was useful, which feeds back into model calibration over time.

# [Wireframes](https://www.figma.com/design/nCBAFPjxR6wRYXU8tjm1vV/ChatGPT-Evaluate-Prototype?node-id=1-4)
---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB (Atlas) / In-Memory Fallback |
| AI | Google Gemini (configured dynamically via `.env`) |
| Deployment | Netlify (client) + Railway/Render (server) |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (optional — server falls back to In-Memory mode if DB is down)
- Google Gemini API key (get one from Google AI Studio)

### 1. Clone and install

```bash
git clone https://github.com/nidhipawar5/chatgpt-evaluate-to-continue.git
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
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-2.5-flash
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
   - `MONGODB_URI` = your Atlas connection string (or leave blank to use In-Memory fallback mode)
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `GEMINI_MODEL` = model name (e.g. `gemini-2.5-flash`)
   - `CLIENT_URL` = your Netlify URL (e.g. `https://your-app.netlify.app`)
   - `NODE_ENV` = `production`
   - `PORT` = `5001` (Railway sets this automatically, but include it)
4. Deploy

---

## AI Model Customization

The server is built using the official `@google/generative-ai` SDK. You can dynamically switch models or configure settings right in the environment variables:

- `GEMINI_MODEL`: Swap the active model seamlessly (e.g., `gemini-2.5-flash`, `gemini-1.5-pro`, etc.) in `.env` without any code modifications.
- **Auto-Retry Middleware**: Includes custom handling for `429 Too Many Requests` (Quota Exceeded) that parses Google's standard retry delay headers and backs off exponentially.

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
  │    ├── generateMainResponse()   → Gemini generateContent
  │    └── generateEvaluation()     → Gemini structured JSON schema
  ├── POST /api/chat/follow-up
  │    ├── generateFollowUpResponse() → Gemini generateContent
  │    └── generateEvaluation()       → Gemini structured JSON schema
  └── MongoDB / In-Memory Fallback Maps
```

---

## Troubleshooting

**"Failed to send. Check your API key and server."**
→ Confirm `GEMINI_API_KEY` is set in `server/.env` and the server is running.

**CORS errors in browser**
→ Make sure `CLIENT_URL` in server `.env` matches exactly where your client runs (including protocol and port).

**MongoDB connection error**
→ The server automatically boots up in resilient **In-Memory Fallback Mode** if MongoDB is unreachable or down, meaning you can test the app instantly without database setups!
