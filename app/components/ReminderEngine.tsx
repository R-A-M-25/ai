// "use client";

// import { useEffect, useRef } from "react";
// import { supabase } from "../../lib/supabase";
// import { speakAnjali } from "../../lib/anjaliVoice"; // 🔊 Universal Anjali TTS

// export default function ReminderEngine() {
//   const started = useRef(false);

//   useEffect(() => {
//     if (started.current) return;
//     started.current = true;

//     console.log("🚀 ReminderEngine Active");

//     const checkReminders = async () => {
//       try {
//         // Get logged-in user session
//         const { data: sessionData } = await supabase.auth.getSession();
//         const session = sessionData?.session;
//         if (!session) return;

//         const userId = session.user.id;

//         // Load reminders not sent
//         const { data: reminders } = await supabase
//           .from("reminders")
//           .select("*")
//           .eq("user_id", userId)
//           .eq("is_sent", false);

//         if (!reminders?.length) return;

//         const now = new Date();

//         for (const r of reminders) {
//           const time = new Date(r.remind_at);

//           // Not yet time
//           if (now < time) continue;

//           console.log("🔔 Reminder:", r.title);

//           // 1️⃣ SPEAK WITH ANJALI VOICE (Telugu/Hindi/English automatically)
//           try {
//             await speakAnjali(`Ram, here is your reminder: ${r.title}`);
//           } catch (err) {
//             console.warn("Anjali TTS failed", err);
//           }

//           // 2️⃣ (Optional) Email notification
//           try {
//             const emailRes = await fetch("/api/emailReminder");
//             const emailData = await emailRes.json();

//             if (!emailRes.ok || !emailData?.ok) {
//               console.error("❌ Email failed");
//               continue; // don't mark as sent
//             }
//           } catch (e) {
//             console.error("❌ Email API down");
//             continue;
//           }

//           // 3️⃣ Mark reminder as sent
//           const { error: updateError } = await supabase
//             .from("reminders")
//             .update({ is_sent: true })
//             .eq("id", r.id);

//           if (updateError) {
//             console.error("❌ Failed to mark reminder as sent");
//           } else {
//             console.log("✅ Reminder marked as sent:", r.id);
//           }
//         }
//       } catch (err) {
//         console.error("🔥 ReminderEngine error:", err);
//       }
//     };

//     // Run now + every 30 sec
//     checkReminders();
//     const interval = setInterval(checkReminders, 30_000);
//     return () => clearInterval(interval);
//   }, []);

//   return null;
// }
"use client";

import { useEffect, useRef } from "react";
import { supabase } from "../../lib/supabase";
import { speakAnjali } from "../../lib/anjaliVoice";

export default function ReminderEngine() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    console.log("🚀 Reminder Engine Loaded");

    const checkReminders = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const session = sessionData?.session;
        if (!session) return;

        const userId = session.user.id;

        // fetch only pending reminders
        const { data: reminders } = await supabase
          .from("reminders")
          .select("*")
          .eq("user_id", userId)
          .eq("is_sent", false);

        console.log("📬 Reminders fetched:", reminders);

        const now = new Date();

        for (const r of reminders || []) {
          const remindAt = new Date(r.remind_at);
          if (now < remindAt) continue;

          console.log("🔔 Reminder TRIGGERED:", r.title);

          // 1️⃣ Speak using Anjali Voice (local TTS)
          await speakAnjali(`Ram, here is your reminder. ${r.title}`);

          // 2️⃣ Email reminder
          try {
            const res = await fetch("/api/emailReminder");
            const status = await res.json();

            if (!status?.ok) {
              console.error("❌ Email failed. Not marking reminder as sent.");
              continue;
            }
          } catch (err) {
            console.error("❌ Email error:", err);
            continue;
          }

          // 3️⃣ Mark as sent only after success
          await supabase
            .from("reminders")
            .update({ is_sent: true })
            .eq("id", r.id);

          console.log("✅ Marked as sent:", r.id);
        }
      } catch (err) {
        console.error("ReminderEngine error:", err);
      }
    };

    // run immediately + check every 30 sec
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, []);

  return null;
}
