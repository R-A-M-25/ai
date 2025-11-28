// lib/anjaliVoice.ts

// Wait for voices to load (important for Chrome/Windows)
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    let voices = speechSynthesis.getVoices();
    if (voices.length) return resolve(voices);

    speechSynthesis.onvoiceschanged = () => {
      voices = speechSynthesis.getVoices();
      resolve(voices);
    };
  });
}

// Detect language from text
export function detectLanguage(text: string) {
  if (/[\u0C00-\u0C7F]/.test(text)) return "te-IN"; // Telugu
  if (/[\u0900-\u097F]/.test(text)) return "hi-IN"; // Hindi
  return "en-IN"; // English
}

// Pick real female voice
async function pickFemaleVoice(lang: string) {
  const voices = await loadVoices();
  lang = lang.toLowerCase();

  // 1️⃣ female voice filter
  const female = voices.filter(
    (v) =>
      v.lang.toLowerCase().includes(lang) &&
      /female|woman|girl|feminin|zira|sona|shalini|meera|linda|sara/i.test(
        v.name
      )
  );

  if (female.length > 0) return female[0];

  // 2️⃣ special OS-based fallback
  const fallbackNames = [
    "Google हिन्दी", "Google हिन्दी महिला",
    "Google తెలుగు", "Google Telugu Female",
    "Microsoft Heera", "Microsoft Zira",
    "Google UK English Female", "Google US English Female",
  ];

  const fallback = voices.find((v) =>
    fallbackNames.some((name) => v.name.toLowerCase().includes(name.toLowerCase()))
  );

  if (fallback) return fallback;

  // 3️⃣ fallback to any voice in language
  const langVoice = voices.find((v) => v.lang.toLowerCase().includes(lang));
  if (langVoice) return langVoice;

  // 4️⃣ final fallback
  return voices[0];
}

// MAIN SPEAK FUNCTION
export async function speakAnjali(text: string) {
  const lang = detectLanguage(text);
  const voice = await pickFemaleVoice(lang);

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = lang;
  speech.voice = voice;

  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}
