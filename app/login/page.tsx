"use client";
import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: any) => {
    e.preventDefault();
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      return;
    }

    // ⭐⭐⭐ IMPORTANT: Save tokens for Reminder Engine ⭐⭐⭐
    if (data.session) {
      localStorage.setItem("sb-access-token", data.session.access_token);
      localStorage.setItem("sb-refresh-token", data.session.refresh_token);
    }

    // Redirect
    router.push("/chat");
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
      <form
        onSubmit={handleLogin}
        className="flex flex-col w-80 bg-gray-800 p-6 rounded-xl"
      >
        <h1 className="text-2xl font-bold mb-4">Welcome Back</h1>

        <input
          type="email"
          placeholder="Email"
          className="p-2 mb-3 rounded bg-gray-700"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="p-2 mb-3 rounded bg-gray-700"
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-400 mb-3">{error}</p>}

        <button className="bg-blue-600 p-2 rounded hover:bg-blue-500">
          Login
        </button>
      </form>
    </div>
  );
}
