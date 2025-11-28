"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter, useSearchParams } from "next/navigation";
import { speakAnjali } from "../../lib/anjaliVoice";


export default function ChatPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const sessionFromURL = searchParams?.get("session") || null;

  const [user, setUser] = useState<any>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(sessionFromURL);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);

  // -----------------------------
  // 🎤 VOICE INPUT SETUP
  // -----------------------------
  const [recognitionRef, setRecognitionRef] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = "en-IN"; // Indian English
        setRecognitionRef(recog);
      } else {
        console.log("Speech Recognition not supported.");
      }
    }
  }, []);

  // start listening
  const startListening = () => {
    if (!recognitionRef) {
      alert("Your browser does not support voice input.");
      return;
    }

    try {
      recognitionRef.start();

      recognitionRef.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript); // Put speech into input box
      };

      recognitionRef.onerror = (event: any) => {
  if (event.error === "no-speech") {
  speakAnjali("Ram, I didn't hear anything. Please speak again.");
  return;
}

  console.error("Voice input error:", event.error);
};

    } catch (err) {
      console.error("Voice start error:", err);
    }
  };

  // -----------------------------
  // 🔊 VOICE OUTPUT
  // -----------------------------
// const speak = async (text: string) => {
//   try {
//     const res = await fetch("/api/tts", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ text }),
//     });

//     const data = await res.json();

//     if (!data.audio) {
//       console.log("No audio returned");
//       return;
//     }

//     const audio = new Audio(`data:audio/mp3;base64,${data.audio}`);
//     audio.play();
//   } catch (err) {
//     console.log("Speak error:", err);
//   }
// };


  // -----------------------------
  // INITIALIZE - LOAD USER + SESSION
  // -----------------------------
// -----------------------------
// INITIALIZE - LOAD USER + SESSION
// -----------------------------
useEffect(() => {
  const init = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return router.push("/login");

    setUser(data.session.user);

    // ONLY create a new session when user is on /chat AND URL has no session
    const isChatPage = window.location.pathname === "/chat";

    if (isChatPage && !sessionFromURL) {
      const { data: newSession } = await supabase
        .from("sessions")
        .insert([
          {
            user_id: data.session.user.id,
            title: "Anjali is with you 🤍",
          },
        ])
        .select()
        .single();

      setCurrentSessionId(newSession.id);
      router.replace(`/chat?session=${newSession.id}`);
      return;
    }

    // Use existing session
    if (sessionFromURL) setCurrentSessionId(sessionFromURL);
  };

  init();
}, []);


  // -----------------------------
  // LOAD MESSAGES FOR CURRENT SESSION
  // -----------------------------
  useEffect(() => {
    if (!currentSessionId) return;

    const loadMessages = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("session_id", currentSessionId)
        .order("created_at", { ascending: true });

      if (!error && data) {
        setMessages(data);
      }

      setLoading(false);
    };

    loadMessages();
  }, [currentSessionId]);

  // -----------------------------
  // SAVE MESSAGE
  // -----------------------------
  const saveMessage = async (role: string, content: string) => {
    if (!user || !currentSessionId) return;

    const { error } = await supabase.from("messages").insert({
      user_id: user.id,
      session_id: currentSessionId,
      role,
      content,
    });

    if (error) console.error("Save message error:", error);
  };

  // -----------------------------
  // SEND MESSAGE
  // -----------------------------
  const sendMessage = async () => {
    if (!input.trim()) return;

    const text = input;
    setInput("");

    // show user message
    const userMsg = { role: "user", content: text, created_at: new Date() };
    setMessages((p) => [...p, userMsg]);

    // save user message
    await saveMessage("user", text);

    // 🟣 AUTO-GENERATE TITLE IF FIRST MESSAGE
    if (messages.length === 0 && currentSessionId) {
      try {
        const r = await fetch("/api/title", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });

        const titleData = await r.json();
        const newTitle = titleData.title;

        await supabase
          .from("sessions")
          .update({ title: newTitle })
          .eq("id", currentSessionId);
      } catch (err) {
        console.error("Title generation error:", err);
      }
    }

    // call AI
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });

    const data = await res.json();
    const aiReply = data.reply ?? "Anjali is thinking...";

    // show assistant message
    const assistantMsg = {
      role: "assistant",
      content: aiReply,
      created_at: new Date(),
    };
    setMessages((p) => [...p, assistantMsg]);

    // save AI reply
    await saveMessage("assistant", aiReply);

    // 🔊 Anjali speaks the reply
    speakAnjali(aiReply);
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white p-6">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Anjali</h2>
      </header>

      <div className="flex-1 overflow-y-auto mb-4 space-y-3">
        {loading && (
          <div className="text-sm text-gray-400">Loading messages...</div>
        )}

        {messages.map((msg: any, i: number) => (
          <div
            key={i}
            className={`p-3 rounded-2xl max-w-xl ${
              msg.role === "user" ? "bg-blue-600 ml-auto" : "bg-gray-700 mr-auto"
            }`}
          >
            {msg.content}
          </div>
        ))}
      </div>
        
      {/* INPUT BOX + MIC + SEND */}
      <div className="flex gap-2 items-center">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 p-3 rounded-xl bg-gray-800"
          placeholder="Speak or type your message..."
        />

        {/* MIC BUTTON */}
        <button
          onClick={startListening}
          className="bg-gray-700 p-3 rounded-xl hover:bg-gray-600"
        >
          🎤
        </button>

        {/* SEND BUTTON */}
        <button
          onClick={sendMessage}
          className="bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-500"
        >
          Send
        </button>
      </div>
      
    </div>
  );
}
