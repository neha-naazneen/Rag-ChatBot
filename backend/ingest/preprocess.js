import fs from "fs";

// Load raw articles
const rawArticles = JSON.parse(fs.readFileSync("use-this.json", "utf-8"));

function cleanText(text) {
  return text
    .replace(/\s+/g, " ")          // collapse multiple spaces
    .replace(/[\r\n]+/g, " ")      // remove newlines
    .replace(/[^a-zA-Z0-9.,!?;:'"()\- ]/g, "") // strip odd characters
    .trim();
}

function chunkText(text, chunkSize = 300) {
  const words = text.split(" ");
  const chunks = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    if (chunk.length > 50) { // ignore very small chunks
      chunks.push(chunk);
    }
  }
  return chunks;
}

const processed = [];

rawArticles.forEach((article, idx) => {
  const cleaned = cleanText(article.content);
  const chunks = chunkText(cleaned, 300); // ~300 words per chunk

  chunks.forEach((chunk, i) => {
    processed.push({
      id: `${idx}_${i}`,         // unique chunk id
      title: article.title,
      link: article.link,
      pubDate: article.pubDate,
      text: chunk
    });
  });
});

console.log(`✅ Created ${processed.length} chunks from 50 articles`);

// Save cleaned + chunked data
fs.writeFileSync("backend/ingest/cleaned-news.json", JSON.stringify(processed, null, 2), "utf-8");
console.log("📁 Saved cleaned corpus to cleaned-news.json");
