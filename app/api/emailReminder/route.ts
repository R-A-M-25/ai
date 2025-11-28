import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

const resend = new Resend(process.env.RESEND_API_KEY);
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!
);

export async function GET() {
  const { data: reminders } = await supabase
    .from("reminders")
    .select("*")
    .eq("is_sent", false)
    .lte("remind_at", new Date().toISOString());

  if (!reminders) return NextResponse.json({ ok: true });

  for (const r of reminders) {
    const { data: user } = await supabase.auth.admin.getUserById(r.user_id);

    if (user?.user?.email) {
      await resend.emails.send({
        from: "Anjali AI <onboarding@resend.dev>",
        to: user.user.email,
        subject: "Reminder",
        html: `<p>${r.title}</p>`,
      });
    }

    await supabase.from("reminders").update({ is_sent: true }).eq("id", r.id);
  }

  return NextResponse.json({ ok: true });
}
