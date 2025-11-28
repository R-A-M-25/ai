import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID; // Female voice ID

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey!,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg" // << IMPORTANT
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2", // supports Telugu, Hindi, English
          voice_settings: {
            stability: 0.4,
            similarity_boost: 0.9,
            style: 0.5,
            use_speaker_boost: true,
          },
        }),
      }
    );

    // ElevenLabs returns raw audio (NOT JSON)
    const audioBuffer = await response.arrayBuffer();
    const audioBase64 = Buffer.from(audioBuffer).toString("base64");

    return NextResponse.json({
      ok: true,
      audio: audioBase64,
    });
  } catch (err) {
    console.error("TTS ERROR:", err);
    return NextResponse.json({ ok: false, audio: null });
  }
}
