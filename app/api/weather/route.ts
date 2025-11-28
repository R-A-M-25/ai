
// import { NextResponse } from "next/server";

// export async function GET(req: Request) {
//   try {
//     const { searchParams } = new URL(req.url);
//     const city = searchParams.get("city");

//     const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`;

//     const res = await fetch(url);
//     const data = await res.json();

//     return NextResponse.json(data);
//   } catch {
//     return NextResponse.json({ error: "Weather error" });
//   }
// }
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city");

    if (!city) {
      return NextResponse.json(
        { error: "City is required", cod: 400 },
        { status: 400 }
      );
    }

    const key = process.env.OPENWEATHER_API_KEY;
    if (!key) {
      return NextResponse.json(
        { error: "API key missing", cod: 500 },
        { status: 500 }
      );
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&units=metric&appid=${key}`;

    const res = await fetch(url);
    const data = await res.json();

    // Return API error directly
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message ?? "City not found", cod: data.cod },
        { status: res.status }
      );
    }

    return NextResponse.json({
      cod: 200,
      name: data.name,
      weather: data.weather,
      main: data.main,
      wind: data.wind,
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Server error", cod: 500 },
      { status: 500 }
    );
  }
}
