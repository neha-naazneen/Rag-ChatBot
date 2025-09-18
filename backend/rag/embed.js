import fs from "fs";
import axios from "axios";
import { QdrantClient } from "@qdrant/js-client-rest";
import { v4 as uuidv4 } from "uuid";   // ✅ add this
import 'dotenv/config';


// Load cleaned chunks
const chunks = JSON.parse(fs.readFileSync("backend/ingest/cleaned-news.json", "utf-8"));

// Jina API
const JINA_API_KEY = process.env.JINA_API_KEY;
const JINA_API_URL = "https://api.jina.ai/v1/embeddings";

// Qdrant client
const qdrant = new QdrantClient({ url: "http://localhost:6333" });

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

async function main() {
  await qdrant.recreateCollection("news_articles", {
    vectors: { size: 768, distance: "Cosine" }
  });

  const points = [];

  for (let chunk of chunks) {
    try {
      const embedding = await generateEmbedding(chunk.text);

      points.push({
        id: uuidv4(),   // ✅ always generate a valid UUID
        vector: embedding,
        payload: {
          title: chunk.title,
          link: chunk.link,
          pubDate: chunk.pubDate,
          text: chunk.text
        }
      });
    } catch (err) {
      console.error("❌ Embedding error:", err.message);
    }
  }

  console.log(`✅ Generated ${points.length} embeddings`);

  // Upload to Qdrant
  await qdrant.upsert("news_articles", { points });
  console.log("📁 Stored embeddings in Qdrant collection: news_articles");
}

main();
