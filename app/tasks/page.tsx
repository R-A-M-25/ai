"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState("");
  const [dueAt, setDueAt] = useState("");

  const loadTasks = async () => {
    const { data } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    setTasks(data || []);
  };

  const addTask = async () => {
    if (!newTask.trim()) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await supabase.from("tasks").insert({
      user_id: session.user.id,
      title: newTask,
      due_at: dueAt ? new Date(dueAt).toISOString() : null,
    });

    setNewTask("");
    setDueAt("");
    loadTasks();
  };

  const toggleDone = async (id: string, current: boolean) => {
    await supabase.from("tasks").update({ is_done: !current }).eq("id", id);
    loadTasks();
  };

  const deleteTask = async (id: string) => {
    await supabase.from("tasks").delete().eq("id", id);
    loadTasks();
  };

  useEffect(() => {
    loadTasks();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Tasks</h1>

      {/* Add task input */}
      <div className="flex gap-3 mb-4">
        <input
          className="flex-1 p-3 rounded-xl bg-gray-800"
          placeholder="New Task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <input
          type="datetime-local"
          className="p-3 rounded-xl bg-gray-800"
          value={dueAt}
          onChange={(e) => setDueAt(e.target.value)}
        />
        <button
          onClick={addTask}
          className="bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-500"
        >
          Add
        </button>
      </div>

      {/* Task list */}
      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="bg-gray-800 p-4 rounded-xl flex justify-between items-center"
          >
            <div>
              <p className={`font-medium ${task.is_done ? "line-through text-gray-400" : ""}`}>
                {task.title}
              </p>
              {task.due_at && (
                <p className="text-xs text-gray-400">
                  Due: {new Date(task.due_at).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => toggleDone(task.id, task.is_done)}
                className="text-yellow-400 hover:text-yellow-300"
              >
                ✔
              </button>

              <button
                onClick={() => deleteTask(task.id)}
                className="text-red-500 hover:text-red-300"
              >
                ✖
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
