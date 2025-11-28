"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSession = searchParams?.get("session") || null;

  useEffect(() => {
    const fetchSessions = async () => {
      setLoading(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setLoading(false);
        return;
      }

      const userId = session.user.id;
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!error && data) setSessions(data);
      setLoading(false);
    };

    fetchSessions();

    // subscribe to session inserts (optional realtime)
    const channel = supabase
      .channel("public:sessions")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sessions" },
        (payload) => {
          setSessions((prev) => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    
    
  }, []);

  // Create a new session and navigate to it
  const createNewSession = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return router.push("/login");

    const userId = session.user.id;
    const title = "Anjali is with you 🤍";

    const { data, error } = await supabase
      .from("sessions")
      .insert([{ user_id: userId, title }])
      .select()
      .single();

    if (error) {
      console.error("Create session error:", error);
      return;
    }

    // navigate with session id in query param
    router.push(`/chat?session=${data.id}`);
  };
  const deleteSession = async (id: string) => {
  if (!confirm("Delete this chat permanently?")) return;

  // delete messages first
  await supabase.from("messages").delete().eq("session_id", id);

  // delete session itself
  await supabase.from("sessions").delete().eq("id", id);

  // remove from UI
  setSessions((prev) => prev.filter((x) => x.id !== id));

  // redirect to blank chat
  router.push("/chat");
};

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-72 p-4 border-r border-gray-800 hidden md:block">
        <div className="mb-4">
          <button
            onClick={createNewSession}
            className="w-full py-2 px-3 bg-white/6 backdrop-blur-sm rounded-xl text-sm font-semibold hover:bg-white/10"
          >
            + New Chat
          </button>
        </div>

        <div className="space-y-3">
          {loading && <div className="text-sm text-gray-400">Loading...</div>}

          {sessions.length === 0 && !loading && (
            <div className="text-sm text-gray-400">No chats yet. Start a new chat.</div>
          )}

          {sessions.map((s) => {
            const active = currentSession === s.id;
            return (
              <div
                key={s.id}
                className={`group relative cursor-pointer p-3 rounded-2xl transition-all hover:scale-[1.01] ${
                  active ? "bg-white/10 ring-1 ring-white/10" : "bg-white/3"
  }`}
>
  <div onClick={() => router.push(`/chat?session=${s.id}`)}>
    <div className="text-sm font-medium">{s.title ?? "Anjali chat"}</div>
    <div className="text-xs text-gray-300 mt-1">
      {new Date(s.created_at).toLocaleString()}
    </div>
  </div>

  {/* DELETE BUTTON */}
  <button
    onClick={async (e) => {
      e.stopPropagation();
      await deleteSession(s.id);
    }}
    className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-200"
  >
    ✖
  </button>
</div>

            );
          })}
        </div>
      </aside>

      {/* Main area */}
      <main className="flex-1 min-h-screen">{children}</main>
    </div>
  );
}
