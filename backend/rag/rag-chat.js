import axios from "axios";
import { QdrantClient } from "@qdrant/js-client-rest";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Jina API
const JINA_API_KEY = process.env.JINA_API_KEY;
const JINA_API_URL = "https://api.jina.ai/v1/embeddings";

// Qdrant client (local)
const qdrant = new QdrantClient({ url: "http://localhost:6333" });

// Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

async function generateEmbedding(text) {
  const response = await axios.post(
    JINA_API_URL,
    {
      model: "jina-embeddings-v2-base-en",
      input: text
    },
    {
      headers: {
        Authorization: `Bearer ${JINA_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );
  return response.data.data[0].embedding;
}

async function retrieve(query, topK = 3) {
  const queryVector = await generateEmbedding(query);

  const results = await qdrant.search("news_articles", {
    vector: queryVector,
    limit: topK
  });

  return results;
}

async function answerQuestion(query) {
  // Step 1: Retrieve top-k chunks
  const topChunks = await retrieve(query, 3);

  // Step 2: Build context
  const context = topChunks
    .map((item, i) => `(${i + 1}) ${item.payload.text}`)
    .join("\n\n");

  // Step 3: Create prompt for Gemini
  const prompt = `
You are a helpful news assistant.
Use the following context passages to answer the user query.
If context is not enough, say so.

Context:
${context}

User Query:
${query}

Answer:
`;

  // Step 4: Call Gemini
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// Run demo
(async () => {
  const question = "What is the latest update on global markets?";
  const answer = await answerQuestion(question);

  console.log("🔎 Question:", question);
  console.log("💡 Answer:", answer);
})();
