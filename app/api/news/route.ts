import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const topic = searchParams.get("topic") || "general";

    // const url = `https://newsapi.org/v2/top-headlines?country=in&category=${topic}&apiKey=${process.env.NEWS_API_KEY}`;
    // const url = `https://newsapi.org/v2/top-headlines?country=in&category=${topic}&apiKey=${process.env.NEWS_API_KEY}&pageSize=10`;
    const url = `https://gnews.io/api/v4/top-headlines?category=${topic}&lang=en&country=in&apikey=${process.env.GNEWS_API_KEY}`;



    const res = await fetch(url);
    const data = await res.json();

    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: "News error" });
  }
}
