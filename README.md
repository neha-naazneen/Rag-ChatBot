# 📰 News RAG Chatbot
A full-stack Retrieval-Augmented Generation (RAG) chatbot that answers queries over a news corpus.
---

## Getting Started

### Prerequisites
Ensure you have the following installed:
* Node.js (v18 or higher)
* npm (Node package manager)
* Docker (for Redis & Qdrant)
* Valid API keys: Jina & Gemini

---
### Installation
1. Clone the Repository:
```bash
git clone https://github.com/your-username/rag-chatbot.git
cd rag-chatbot
```
2. Install Backend Dependencies:
```bash
npm install
```
3. Install Frontend Dependencies:
```bash
cd frontend
npm install
```
---
### Environment Variables
Create a .env file at the project root:
```bash
PORT=8080
REDIS_URL=redis://localhost:6379
SESSION_TTL=86400

QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

JINA_API_KEY=sk-xxxxxx
GEMINI_API_KEY=AIzaSyxxxxxx
GEMINI_MODEL=gemini-1.5-flash
```
---

### Running Services
Start Qdrant and Redis:
```bash
docker run -p 6333:6333 qdrant/qdrant
```
---

### Running the Backend:
```bash
node backend/server.js
```
API available at: http://localhost:8080

---
### Running the Frontend:
```bash
cd frontend
npm run dev
```
Open in browser: http://localhost:5173

---
### API Usage
Create Session:
```bash
curl -X POST http://localhost:8080/session
```
Ask a Question:
```bash
curl -X POST http://localhost:8080/ask \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"<uuid>", "query":"What is the latest on global markets?"}'
```
Get History:
```bash
curl http://localhost:8080/history/<uuid>
```
Clear Session::
```bash
curl -X POST http://localhost:8080/clear \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"<uuid>"}'
```
---

### Caching & Performance
* Session History stored in Redis:
```bash
session:<id>:messages
```
Each entry is a JSON string:
```bash
{ "role": "user", "content": "Hello", "ts": 1695050000 }
```
* TTL (Time-to-Live):
```bash
SESSION_TTL=86400
```
```bash
await redis.expire(key, SESSION_TTL);
```
* Cache Warming:
```bash
const popularQueries = [
  "What are today's top headlines?",
  "What is the latest on global markets?",
  "Update on technology news"
];
```
---

### FrontEnd UI
* Fixed card (700px × 80vh) centered
* Blue bubbles (user, right)
* Grey bubbles (assistant, left)
* Input box with:
    * Send (blue)
    * Reset (red)

