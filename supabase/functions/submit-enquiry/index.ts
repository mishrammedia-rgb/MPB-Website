// MPB College — enquiry handler
// Stores each submission in the `enquiries` table AND emails an alert via Resend.
//
// Deploy: Supabase Dashboard → Edge Functions → Create function → name it
// "submit-enquiry" → paste this file → Deploy. Then turn OFF "Enforce JWT
// verification" in the function's settings (it's a public contact form).
//
// Secrets it reads (set under Edge Functions → Manage secrets):
//   RESEND_API_KEY  — your Resend API key (required for email)
//   ALERT_EMAIL     — where alerts go (optional; defaults to mpbimer@gmail.com)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALERT_EMAIL = Deno.env.get("ALERT_EMAIL") ?? "mpbimer@gmail.com";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function clean(v: unknown, max: number) {
  return (v ?? "").toString().trim().slice(0, max);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!
  ));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  // Honeypot: bots fill the hidden "company" field. Pretend success, store nothing.
  if (clean(body.company, 1)) return json({ ok: true });

  const name = clean(body.name, 200);
  const phone = clean(body.phone, 50);
  const email = clean(body.email, 200);
  const course = clean(body.course, 100);
  const message = clean(body.message, 4000);
  const source = clean(body.source, 100);

  const phoneDigits = phone.replace(/\D/g, "");
  if (!name || phoneDigits.length < 10) {
    return json({ error: "A valid name and 10-digit phone number are required." }, 400);
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { error: dbError } = await supabase
    .from("enquiries")
    .insert({ name, phone, email, course, message, source });

  if (dbError) {
    console.error("DB insert failed:", dbError);
    return json({ error: "Could not save your enquiry. Please try again." }, 500);
  }

  // Email alert (best-effort: a failed email must not fail the submission).
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (resendKey) {
    const rows = [
      ["Name", name],
      ["Phone", phone],
      ["Email", email || "-"],
      ["Course", course || "-"],
      ["Message", message || "-"],
      ["Source page", source || "-"],
    ]
      .map(
        ([k, v]) =>
          `<tr><td style="padding:4px 12px 4px 0;font-weight:600;vertical-align:top">${k}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
      )
      .join("");

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "MPB College <onboarding@resend.dev>",
          to: [ALERT_EMAIL],
          ...(email ? { reply_to: email } : {}),
          subject: `New MPB enquiry: ${name}`,
          html:
            `<h2 style="font-family:system-ui,sans-serif">New enquiry from the MPB College website</h2>` +
            `<table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse">${rows}</table>`,
        }),
      });
      if (!res.ok) console.error("Resend failed:", res.status, await res.text());
    } catch (e) {
      console.error("Email send error:", e);
    }
  }

  return json({ ok: true });
});
