import { pushMessage } from "./store/session-store.js";
import { answerWithRAG } from "./rag/rag-core.js";
import { v4 as uuidv4 } from "uuid";

// Define popular questions (can be updated as needed)
const popularQueries = [
  "What are today's top headlines?",
  "What is the latest on global markets?",
  "Give me an update on technology news",
  "What are the major sports updates today?",
  "Tell me about international politics news"
];

// Warm cache by precomputing answers for popular queries
export async function warmCache() {
  const warmSessionId = uuidv4();
  console.log(`🔥 Warming cache for session ${warmSessionId}...`);

  for (const query of popularQueries) {
    try {
      const answer = await answerWithRAG(query, []);
      await pushMessage(warmSessionId, "user", query);
      await pushMessage(warmSessionId, "assistant", answer);
      console.log(`✅ Cached: "${query}"`);
    } catch (err) {
      console.error(`❌ Failed to warm cache for query "${query}":`, err.message);
    }
  }

  console.log("🔥 Cache warming complete");
}
