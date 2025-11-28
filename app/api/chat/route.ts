import { NextResponse } from "next/server";
import { ANJALI_PROMPT } from "../../config/anjaliPrompts";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    const model = "models/gemini-2.5-flash";

    const weatherRegex = /(weather|temperature).*(in|at)?\s*([a-zA-Z ]+)/i;
    const match = message.match(weatherRegex);

    if (match) {
      const city = match[3].trim();
      const weatherRes = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/weather?city=${city}`
      );
      const data = await weatherRes.json();

      if (data.cod === 200) {
        return NextResponse.json({
          reply:
            `Weather in ${data.name}\n` +
            `Condition: ${data.weather[0].description}\n` +
            `Temperature: ${data.main.temp}°C\n` +
            `Humidity: ${data.main.humidity}%\n` +
            `Wind: ${data.wind.speed} m/s\n\n` +
            `Ram, do you want a weather alert for this city`,
        });
      } else {
        return NextResponse.json({
          reply: `Ram, I could not fetch the weather for ${city}. Try another city`,
        });
      }
    }

    const url = `https://generativelanguage.googleapis.com/v1/${model}:generateContent?key=${apiKey}`;

    const rawResponse = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${ANJALI_PROMPT}\nRam says: ${message}`,
              },
            ],
          },
        ],
      }),
    });

    const data = await rawResponse.json();

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Ram, I am thinking, please wait";

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json({ reply: "Ram, something went wrong" });
  }
}
