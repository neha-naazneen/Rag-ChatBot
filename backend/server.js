import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { v4 as uuid } from 'uuid';

import { retrieveTopK, answerWithRAG } from './rag/rag-core.js';
import { redis, pushMessage, getHistory, clearSession } from './store/session-store.js';
import { initSQL, persistMessage } from './store/sql.js';
import { warmCache } from './cache-warm.js';

const { PORT = 8080, CORS_ORIGIN = '*' } = process.env;

await initSQL(); // no-op if PERSIST_SQL !== true

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: CORS_ORIGIN } });

/**
 * REST Endpoints
 */

// Create session
app.post('/session', async (_req, res) => {
  const sessionId = uuid();
  res.json({ sessionId });
});

// Ask (RAG)
app.post('/ask', async (req, res) => {
  try {
    const { sessionId, query, topK } = req.body;
    if (!sessionId || !query) return res.status(400).json({ error: 'sessionId and query are required' });

    await pushMessage(sessionId, 'user', query);
    await persistMessage(sessionId, 'user', query);

    const passages = await retrieveTopK(query, topK);
    const answer = await answerWithRAG(query, passages);

    await pushMessage(sessionId, 'assistant', answer);
    await persistMessage(sessionId, 'assistant', answer);

    res.json({ answer, sources: passages.map((p, i) => ({ i: i + 1, title: p.title, link: p.link, score: p.score })) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'RAG failure', detail: e?.message });
  }
});

// Get session history
app.get('/history/:sessionId', async (req, res) => {
  const history = await getHistory(req.params.sessionId);
  res.json({ sessionId: req.params.sessionId, history });
});

// Clear a session
app.post('/clear', async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
  await clearSession(sessionId);
  res.json({ ok: true });
});

/**
 * Socket.IO (optional chat UX)
 *
 * Events:
 *  - client emits 'join' with { sessionId }
 *  - client emits 'user_message' with { sessionId, text, topK? }
 *  - server emits 'assistant_message' with { text, sources }
 *  - server emits 'error'
 */
io.on('connection', (socket) => {
  socket.on('join', ({ sessionId }) => {
    if (!sessionId) return;
    socket.join(sessionId);
  });

  socket.on('user_message', async ({ sessionId, text, topK }) => {
    try {
      if (!sessionId || !text) {
        socket.emit('error', { error: 'sessionId and text required' });
        return;
      }

      await pushMessage(sessionId, 'user', text);
      await persistMessage(sessionId, 'user', text);

      const passages = await retrieveTopK(text, topK);
      const answer = await answerWithRAG(text, passages);

      await pushMessage(sessionId, 'assistant', answer);
      await persistMessage(sessionId, 'assistant', answer);

      io.to(sessionId).emit('assistant_message', {
        text: answer,
        sources: passages.map((p, i) => ({ i: i + 1, title: p.title, link: p.link, score: p.score })),
      });
    } catch (e) {
      socket.emit('error', { error: 'RAG failure', detail: e?.message });
    }
  });
});

server.listen(PORT, () => {
  console.log(`✅ API listening on http://localhost:${PORT}`);
  warmCache();
});
