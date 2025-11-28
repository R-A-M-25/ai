"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function RemindersPage() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [remindAt, setRemindAt] = useState("");

  const loadReminders = async () => {
    const { data } = await supabase
      .from("reminders")
      .select("*")
      .order("remind_at", { ascending: true });

    setReminders(data || []);
  };

  const addReminder = async () => {
    if (!title.trim() || !remindAt) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await supabase.from("reminders").insert({
      user_id: session.user.id,
      title,
      remind_at: new Date(remindAt).toISOString(),
    });

    setTitle("");
    setRemindAt("");
    loadReminders();
  };

  const deleteReminder = async (id: string) => {
    await supabase.from("reminders").delete().eq("id", id);
    loadReminders();
  };

  useEffect(() => {
    loadReminders();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Reminders</h1>

      <div className="flex gap-3 mb-4">
        <input
          className="flex-1 p-3 rounded-xl bg-gray-800"
          placeholder="Reminder..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="datetime-local"
          className="p-3 rounded-xl bg-gray-800"
          value={remindAt}
          onChange={(e) => setRemindAt(e.target.value)}
        />

        <button
          onClick={addReminder}
          className="bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-500"
        >
          Add
        </button>
      </div>

      <div className="space-y-3">
        {reminders.map((r) => (
          <div
            key={r.id}
            className="bg-gray-800 p-4 rounded-xl flex justify-between items-center"
          >
            <p className="font-medium">{r.title}</p>
            <p className="text-xs text-gray-400">
              {new Date(r.remind_at).toLocaleString()}
            </p>

            <button
              onClick={() => deleteReminder(r.id)}
              className="text-red-400 hover:text-red-300"
            >
              ✖
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
