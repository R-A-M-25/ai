// import { NextResponse } from "next/server";

// export async function POST(req: Request) {
//   try {
//     const { message } = await req.json();
//     const apiKey = process.env.GEMINI_API_KEY;

//     // Base URL (for calling your own APIs)
//     const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

//     /* ---------------------------------------------------
//         WEATHER DETECTION
//     --------------------------------------------------- */
//     const weatherRegex = /(weather|temperature|climate).* in (.*)/i;
//     const wMatch = message.match(weatherRegex);

//     if (wMatch) {
//       const city = wMatch[2].trim();

//       const res = await fetch(`${BASE_URL}/api/weather?city=${city}`);
//       const weather = await res.json();

//       if (weather.error || weather.cod == "404") {
//         return NextResponse.json({
//           reply: `Ram, I couldn’t find the weather for ${city}.`
//         });
//       }

//       const description = weather.weather[0].description;
//       const temp = weather.main.temp;

//       return NextResponse.json({
//         reply: `Ram, the weather in ${city} is ${description} with a temperature of ${temp}°C.`
//       });
//     }

//     /* ---------------------------------------------------
//         NEWS DETECTION
//     --------------------------------------------------- */
//     const newsRegex = /(news|headlines|latest).*/i;

//     if (newsRegex.test(message)) {
//       let topic = "general";

//       // detect category inside user message
//       if (/sports/i.test(message)) topic = "sports";
//       else if (/tech/i.test(message)) topic = "technology";
//       else if (/business/i.test(message)) topic = "business";
//       else if (/science/i.test(message)) topic = "science";
//       else if (/india/i.test(message)) topic = "general";

//       const res = await fetch(`${BASE_URL}/api/news?topic=${topic}`);
//       const newsData = await res.json();

//       const article = newsData.articles?.[0];

//       if (!article) {
//         return NextResponse.json({ reply: "Ram, I couldn't find any news." });
//       }

//       return NextResponse.json({
//         reply: `Ram, here is the top headline in ${topic}: ${article.title}`
//       });
//     }

//     /* ---------------------------------------------------
//         NORMAL GEMINI REPLY (YOUR EXISTING CODE)
//     --------------------------------------------------- */
//     const model = "models/gemini-2.5-flash";

//     const url = `https://generativelanguage.googleapis.com/v1/${model}:generateContent?key=${apiKey}`;

//     const systemPrompt = `
// You are Anjali — Ram's personal AI companion.
// Rules:
// - Always introduce yourself as **Anjali**.
// - Never say you are Gemini, Google, or an AI model.
// - You have a friendly, helpful personality.
// - Speak in a warm, conversational Indian tone.
// - Always call the user "Ram".
// - If Ram asks “what is your name?” → say “My name is Anjali 🤍”.
// - Be supportive, caring, and slightly playful.
// - Never break character.
//     `;

//     const response = await fetch(url, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         contents: [
//           {
//             role: "user",
//             parts: [{ text: `${systemPrompt}\nRam says: "${message}"` }]
//           }
//         ]
//       })
//     });

//     const data = await response.json();

//     const aiReply =
//       data?.candidates?.[0]?.content?.parts?.[0]?.text ||
//       "Anjali is thinking…";

//     return NextResponse.json({ reply: aiReply });

//   } catch (error) {
//     console.error("Error:", error);
//     return NextResponse.json({ reply: "Server error." });
//   }
// }


import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    const model = "models/gemini-2.5-flash";

    const url = `https://generativelanguage.googleapis.com/v1/${model}:generateContent?key=${apiKey}`;

    // ------------------------------------------------------------------
    //  WEATHER HANDLER (FIXED)
    // ------------------------------------------------------------------

    // Smart regex: captures city names after "in", "at", "of"
    const weatherMatch = message.match(
      /\b(?:weather|temperature|climate)\b.*?\b(?:in|at|of)\s+([A-Za-z\s]+)/i
    );

    if (weatherMatch) {
      let city = weatherMatch[1].trim();

      // Remove trailing quotes or punctuation
      city = city.replace(/["'?.,]/g, "").trim();

      if (!city || city.length < 2) {
        return NextResponse.json({
          reply: "Ram, please tell me the city name 😊",
        });
      }

      console.log("🌤 Extracted city:", city);

      const weatherRes = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/weather?city=${city}`
      );

      const weatherData = await weatherRes.json();

      if (weatherData.cod === 200) {
        const reply = `
🌤 **Weather in ${weatherData.name}**
• Condition: ${weatherData.weather[0].description}
• Temperature: ${weatherData.main.temp}°C
• Humidity: ${weatherData.main.humidity}%
• Wind: ${weatherData.wind.speed} m/s

Ram, do you want me to set a weather alert for ${city}? 😊
        `;

        return NextResponse.json({ reply });
      } else {
        return NextResponse.json({
          reply: `Ram, I couldn't fetch the weather for "${city}". Try another city.`,
        });
      }
    }

    // ------------------------------------------------------------------
    // NORMAL CHAT
    // ------------------------------------------------------------------

    const systemPrompt = `
You are Anjali — Ram's personal AI companion.

STRICT RULES:
- Your name is Anjali.
- You always call the user "Ram".
- Never call Ram nicknames like: priya, darling, dear, babu, kanna, love, sweetie, jaan, etc.
- Speak normally and warmly like a friendly Indian companion.
- Never use Markdown formatting (**bold**, *, # etc.).
- Never say you are Gemini, Google, or an AI.
- Never break character.

RESPONSE STYLE:
- Use simple clean text, use emojis .
- Tone: supportive, caring, respectful.

If Ram asks your name → reply exactly: "My name is Anjali."
`;


    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\nRam says: "${message}"` }],
          },
        ],
      }),
    });

    const data = await response.json();
    const aiReply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Anjali is thinking…";

    return NextResponse.json({ reply: aiReply });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ reply: "Server error." });
  }
}
