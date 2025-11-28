import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const model = "models/gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1/${model}:generateContent?key=${apiKey}`;

    const prompt = `
Your job: Create a short creative title for a chat conversation.
Rules:
- Maximum 4 words.
- Should be warm and emotional.
- Add one emoji only if suitable.
- Do NOT mention "Ram" or "Anjali".
- Do NOT use quotes.
What is a good title for this message: "${message}" ?
`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    const data = await response.json();

    const title =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      "Chat with Anjali 🤍";

    return NextResponse.json({ title });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ title: "Chat with Anjali 🤍" });
  }
}
