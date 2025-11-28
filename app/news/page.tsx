"use client";

import { useState } from "react";
import { speakAnjali } from "../../lib/anjaliVoice";

export default function NewsPage() {
  const [news, setNews] = useState<any[]>([]);
  const [topic, setTopic] = useState("general");
  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState(false);

  const getNews = async () => {
    setLoading(true);

    const res = await fetch(`/api/news?topic=${topic}`);
    const data = await res.json();

    setNews(data.articles || []);
    setLoading(false);
  };

  // 🔊 Anjali reads the news aloud
  const readNews = async (article: any) => {
    if (!article) return;

    setReading(true);

    const text = `
      Ram, here is a news update about ${topic}:
      Title: ${article.title}.
      Description: ${article.description || "No description available"}.
    `;

    await speakAnjali(text);
    setReading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-5">📰 Latest News</h1>

      {/* Topic selector */}
      <select
        className="p-2 rounded bg-gray-800 mb-4"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      >
        <option value="general">General</option>
        <option value="technology">Technology</option>
        <option value="sports">Sports</option>
        <option value="science">Science</option>
        <option value="business">Business</option>
      </select>

      <button
        onClick={getNews}
        className="bg-blue-600 p-2 px-4 rounded ml-2"
        disabled={loading}
      >
        {loading ? "Fetching..." : "Search"}
      </button>

      <div className="mt-6 space-y-4">
        {news.length === 0 && (
          <p className="text-gray-400">No news yet. Try searching! 🙂</p>
        )}

        {news.map((n, i) => (
          <div key={i} className="bg-gray-800 p-4 rounded-xl">
            <h2 className="font-semibold">{n.title}</h2>
            <p className="text-gray-300 text-sm mt-1">{n.description}</p>

            {/* 🔊 READ BUTTON */}
            <button
              onClick={() => readNews(n)}
              className="mt-3 bg-purple-600 px-3 py-1 rounded-lg"
              disabled={reading}
            >
              {reading ? "Anjali is reading..." : "🔊 Listen"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
