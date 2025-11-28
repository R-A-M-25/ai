import { NextResponse } from "next/server";
// import { ANJALI_PROMPT } from ".../config/anjaliPrompts";
import { ANJALI_PROMPT } from "../../../config/anjaliPrompts";

export async function POST(req: Request) {
  try {
    const { title, description, content } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const text = `${title}. ${description}. ${content}`;

    const model = "models/gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1/${model}:generateContent?key=${apiKey}`;

    const raw = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text:
                  `${ANJALI_PROMPT}\nRam, summarise this news shortly and clearly:\n` +
                  text,
              },
            ],
          },
        ],
      }),
    });

    const data = await raw.json();

    const summary =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Ram, I could not summarise this news";

    return NextResponse.json({ summary });
  } catch {
    return NextResponse.json({ summary: "Ram, news summary failed" });
  }
}
