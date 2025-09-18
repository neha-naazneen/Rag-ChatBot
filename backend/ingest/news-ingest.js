// install: npm install rss-parser node-fetch cheerio
import RSSParser from "rss-parser";
import fetch from "node-fetch";
import * as cheerio from "cheerio";
import fs from "fs";

const parser = new RSSParser();

// Expanded RSS feeds (BBC, CNN, Reuters, Al Jazeera, NYT)
const feeds = [
  // BBC
  "http://feeds.bbci.co.uk/news/world/rss.xml",
  "http://feeds.bbci.co.uk/news/technology/rss.xml",
  "http://feeds.bbci.co.uk/news/business/rss.xml",
  // CNN
  "http://rss.cnn.com/rss/edition_world.rss",
  "http://rss.cnn.com/rss/edition_technology.rss",
  "http://rss.cnn.com/rss/edition_business.rss",
  // Reuters
  "http://feeds.reuters.com/reuters/worldNews",
  "http://feeds.reuters.com/reuters/technologyNews",
  "http://feeds.reuters.com/reuters/businessNews",
  // Al Jazeera
  "https://www.aljazeera.com/xml/rss/all.xml",
  // NYT
  "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
  "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
  "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml"
];

async function fetchArticleContent(url) {
  try {
    const res = await fetch(url);
    const html = await res.text();
    const $ = cheerio.load(html);

    // Extract text from <p> tags
    const paragraphs = $("p").map((i, el) => $(el).text()).get();
    return paragraphs.join(" ");
  } catch (err) {
    console.error("❌ Error fetching article:", url, err.message);
    return "";
  }
}

async function getNewsCorpus() {
  const articles = [];

  for (let feedUrl of feeds) {
    try {
      const feed = await parser.parseURL(feedUrl);

      for (let item of feed.items) {   // no slice limit now
        let content = await fetchArticleContent(item.link);

        // fallback if scraping fails
        if (!content || content.trim().length < 100) {
          content = item.contentSnippet || item.content || "";
        }

        if (!content) continue;

        articles.push({
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          content
        });
      }
    } catch (err) {
      console.error("❌ Error parsing feed:", feedUrl, err.message);
    }
  }

  console.log(`✅ Collected ${articles.length} articles`);

  // Save to JSON file
  fs.writeFileSync("news.json", JSON.stringify(articles, null, 2), "utf-8");
  console.log("📁 Saved articles to news.json");

  return articles;
}

// Run
getNewsCorpus();
