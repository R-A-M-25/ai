"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const menu = [
    { name: "Chats", icon: "💬", href: "/chat" },
    { name: "Tasks", icon: "📋", href: "/tasks" },
    { name: "Reminders", icon: "⏰", href: "/reminders" },
    { name: "Weather", icon: "🌤️", href: "/weather" },
    { name: "News", icon: "📰", href: "/news" },
    { name: "Search", icon: "🔍", href: "/search" },
    { name: "Settings", icon: "⚙️", href: "/settings" },
  ];

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white p-5 border-r border-gray-800 hidden md:flex flex-col">
      <h1 className="text-xl font-bold mb-6">Anjali AI</h1>

      <nav className="flex flex-col gap-2">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all
            ${
              pathname === item.href
                ? "bg-white/10 text-white"
                : "text-gray-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-sm">{item.name}</span>
          </Link>
          
        ))}
      </nav>
    </aside>
  );
}
