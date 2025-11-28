import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);
  const data = await res.json();

  console.log("AVAILABLE MODELS:", data);
  return NextResponse.json(data);
}
