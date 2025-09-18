import axios from 'axios';
import { QdrantClient } from '@qdrant/js-client-rest';
import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

const {
  QDRANT_URL,
  QDRANT_API_KEY,
  JINA_API_KEY,
  GEMINI_API_KEY,
  GEMINI_MODEL = 'gemini-1.5-flash',
  TOP_K = '3',
} = process.env;

// Qdrant client
export const qdrant = new QdrantClient(
  QDRANT_API_KEY
    ? { url: QDRANT_URL, apiKey: QDRANT_API_KEY }
    : { url: QDRANT_URL }
);

// Jina embeddings
const JINA_API_URL = 'https://api.jina.ai/v1/embeddings';
async function embed(text) {
  const res = await axios.post(
    JINA_API_URL,
    { model: 'jina-embeddings-v2-base-en', input: text },
    { headers: { Authorization: `Bearer ${JINA_API_KEY}`, 'Content-Type': 'application/json' } }
  );
  return res.data.data[0].embedding;
}

// Gemini
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
console.log("DEBUG JINA key loaded?", process.env.JINA_API_KEY ? "✅ yes" : "❌ no");

// Retrieval
export async function retrieveTopK(query, k = Number(TOP_K)) {
  const vec = await embed(query);
  const results = await qdrant.search('news_articles', { vector: vec, limit: k });
  return results.map(r => ({
    score: r.score,
    title: r.payload?.title,
    link: r.payload?.link,
    pubDate: r.payload?.pubDate,
    text: r.payload?.text,
  }));
}

// Compose prompt + call Gemini
export async function answerWithRAG(userQuery, passages) {
  const context = passages
    .map((p, i) => `(${i + 1}) [${p.title ?? 'Untitled'} — ${p.link ?? 'no-link'}]\n${p.text}`)
    .join('\n\n');

const prompt = `
You are a helpful news assistant.

First, try to answer using the following context passages.
If context is relevant, use it and cite sources like (1), (2).
If context does not contain enough information, fall back to your own knowledge
to give a general but helpful answer.

Context:
${context}

User Query:
${userQuery}

Answer:
`.trim();

  const resp = await model.generateContent(prompt);
  return resp.response.text();
}
