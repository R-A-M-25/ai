// supabase/functions/reminder-engine/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Resend from "https://esm.sh/resend@3.2.0";

console.log("🚀 Reminder Engine Booting...");

serve(async () => {
  console.log("⏳ Checking reminders...");

  // Connect to DB
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);

  // Fetch reminders that must trigger
  const { data: reminders, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("is_sent", false)
    .lte("remind_at", new Date().toISOString());

  if (error) {
    console.error("❌ DB Error:", error);
    return new Response("DB error", { status: 500 });
  }

  if (!reminders || reminders.length === 0) {
    console.log("📭 No reminders now");
    return new Response("No reminders");
  }

  console.log(`📬 Found ${reminders.length} reminders`);

  // Loop through reminders
  for (const r of reminders) {
    try {
      // Get user email
      const { data: user } = await supabase.auth.admin.getUserById(r.user_id);
      const userEmail = user?.user?.email;

      if (!userEmail) {
        console.log("⚠️ No email for user:", r.user_id);
        continue;
      }

      // Send email
      await resend.emails.send({
        from: "Anjali AI <onboarding@resend.dev>",
        to: userEmail,
        subject: "⏰ Reminder from Anjali",
        html: `<p><strong>${r.title}</strong></p>`,
      });

      console.log("📧 Email sent →", userEmail);

      // Mark reminder as sent
      await supabase
        .from("reminders")
        .update({ is_sent: true })
        .eq("id", r.id);

      console.log("✔ Marked sent:", r.id);
    } catch (err) {
      console.error("❌ Error sending reminder:", err);
    }
  }

  return new Response("OK");
});
