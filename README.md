# BroAI — Natural Language Browser Automation

AI-powered browser automation: control Playwright with **plain English commands**. FastAPI backend + React frontend with WebSocket streaming, voice input, and live screenshots.

> Previously scaffolded as BrowserAI — repo name: **BroAI**

**Author:** Ali ([@mtx9666](https://github.com/mtx9666))

## Features

- **NLP command parsing** — OpenAI GPT maps natural language → browser actions
- **Playwright automation** — navigate, click, type, scroll, extract data, screenshot
- **Real-time UI** — WebSocket updates + command history
- **Voice input** — browser speech recognition for hands-free control
- **Safety layer** — confidence threshold, validation, error recovery

## Architecture

```
React UI  ──WebSocket/REST──▶  FastAPI  ──▶  NLPProcessor (GPT)
                                    │
                                    └──▶  BrowserController (Playwright)
```

## Quick start

### Prerequisites

- Python 3.10+
- Node.js 18+
- OpenAI API key

### Install

```bash
git clone https://github.com/mtx9666/BroAI.git
cd BroAI

pip install -r requirements.txt
playwright install

cd client && npm install && cd ..
```

Create `.env`:

```
OPENAI_API_KEY=sk-...
```

### Run

Terminal 1 — backend:

```bash
python main.py
```

Terminal 2 — frontend:

```bash
cd client && npm start
```

Open [http://localhost:3000](http://localhost:3000)

## Example commands

- "Go to github.com/mtx9666"
- "Search for Python data analytics jobs"
- "Click the first result"
- "Take a screenshot"
- "Extract the page title"

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/execute` | POST | Run a natural-language command |
| `/api/status` | GET | Browser & connection status |
| `/ws` | WebSocket | Real-time command streaming |

## Tech stack

Python · FastAPI · Playwright · OpenAI GPT · React · WebSockets

## What this demonstrates

- LLM intent parsing → structured action plans
- Async browser automation at scale
- Full-stack real-time architecture
- Production-style error handling & UX feedback

## License

MIT
