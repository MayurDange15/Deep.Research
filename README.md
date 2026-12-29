# REDSHIFT

An Iron Man Mark III–inspired **Deep Research AI Agent** powered by **LangGraph**, **Google Gemini**, and **Ateve** web search/fetch tools, paired with a custom Hot-Rod Crimson & Titanium Gold **JARVIS HUD** frontend.

---

## Features

- **Autonomous Research Agent (LangGraph):** Uses a `StateGraph` tool-calling loop with `web_search_tool` and `url_fetch_tool` (via the Ateve SDK) to search the web, extract page content in Markdown, and synthesize structured answers.
- **Mark III HUD Interface:** Custom Hot-Rod Crimson & Titanium Gold theme layered over [`jarvis-react-ui`](https://joeyash.github.io/jarvis_ui_lib/), complete with an animated Repulsor `CssOrb`, `Reactor` horizon glow, `LightTrace`, `CornerBrackets`, `Scanlines`, and optional UI sound effects.
- **Zero-Shift Overlay Drawer & `1 - 4 - 1` Desktop Layout:** Universal slide-over session drawer (`Esc` / backdrop / button toggle) with a centered 4-of-6 column chat layout on desktop and full-width layout on mobile.
- **Resilient Chat UX:** Local thread persistence (`localStorage`), Markdown + GFM + syntax-highlighted `CodeBlock` rendering, request abort (`Stop`), error callouts with one-click `Retry`, and periodic `/health` status checks.

---

## Tech Stack

| Layer        | Technologies                                                                                                                             |
| :----------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **Backend**  | Node.js (ESM), Express 5, LangChain (`@langchain/core`, `@langchain/google`), LangGraph (`@langchain/langgraph`), Ateve SDK, Zod, dotenv |
| **Frontend** | React 19, Vite, Tailwind CSS v4, `jarvis-react-ui`, Framer Motion, Lucide React, `react-markdown`, `remark-gfm`                          |

---

## Project Structure

```text
Deep.Research.Agent/
├── backend/
│   ├── config/
│   │   ├── ateve.js           # Ateve client initialization
│   │   └── llm.js             # ChatGoogle LLM configuration
│   ├── tools/
│   │   ├── urlFetchTool.js    # URL content extraction tool
│   │   └── webSearchTool.js   # Web search tool
│   ├── graph.js               # LangGraph StateGraph (llm <-> toolNode)
│   ├── index.js               # Express server (/health, /chat)
│   └── package.json
└── frontend/
    ├── public/sounds/         # JARVIS UI sound effects
    ├── src/
    │   ├── api/chatApi.js     # /health & /chat API client
    │   ├── components/
    │   │   ├── ChatInput.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── Header.jsx
    │   │   ├── MessageBubble.jsx
    │   │   └── Sidebar.jsx
    │   ├── App.jsx
    │   ├── index.css          # Mark III Crimson & Gold theme tokens
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```env
PORT=8000
GOOGLE_API_KEY=your_google_api_key
ATEVE_API_KEY=your_ateve_api_key
# Optional: comma-separated allowed origins (defaults to "*")
# CORS_ORIGIN=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` and verify the backend URL:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend dev server:

```bash
npm run dev
```

Useful frontend scripts:

```bash
npm run lint    # Run oxlint
npm run build   # Build production bundle into frontend/dist
```

---

## API Endpoints

- `GET /health` — Returns `{ "message": "healthy" }` when the server is up.
- `POST /chat` — Accepts `{ "query": "<your research prompt>" }` and returns `{ "response": "<markdown answer>" }`.

---

## Build Log & Notes

Things I had done alongwith following the tutorial:

1. Generated frontend with the help of Antigravity
2. Added JARVIS theme ([jarvis_ui_lib](https://joeyash.github.io/jarvis_ui_lib/)) - later customized into the Iron Man Mark III Hot-Rod Crimson & Titanium Gold **REDSHIFT** HUD with an overlay drawer and `1 - 4 - 1` desktop layout
3. Shifted to Gemma 4 model but had to revert back because Gemma doesn't support tool calling (or maybe I don't know)
4. Updated `/chat` API code to obtain the text response only, ignoring the thinking part
5. As of writing this file, have to add context to the conversation flow, because each question is getting treated as a separate conversation
