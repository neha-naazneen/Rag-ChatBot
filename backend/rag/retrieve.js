import fs from "fs";
import axios from "axios";
import { QdrantClient } from "@qdrant/js-client-rest";

// Jina API
const JINA_API_KEY = process.env.JINA_API_KEY;
const JINA_API_URL = "https://api.jina.ai/v1/embeddings";

// Qdrant client
const qdrant = new QdrantClient({ url: "http://localhost:6333" });
// If you used Qdrant Cloud: { url: "https://YOUR-CLUSTER.cloud.qdrant.io", apiKey: "YOUR_API_KEY" }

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

// Run test
(async () => {
  const query = "What is the latest on global markets?";
  const topChunks = await retrieve(query, 3);

  console.log("🔎 Query:", query);
  topChunks.forEach((item, i) => {
    console.log(`\n#${i + 1} (score: ${item.score.toFixed(2)})`);
    console.log("Title:", item.payload.title);
    console.log("Date:", item.payload.pubDate);
    console.log("Snippet:", item.payload.text.slice(0, 200) + "...");
    console.log("Link:", item.payload.link);
  });
})();
