import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { Resend } from "npm:resend@4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

function buildHtml(body: string, fromName: string): string {
  const paragraphs = body
    .split("\n\n")
    .map((p) => `<p style="margin:0 0 16px 0;line-height:1.6;">${p.replace(/\n/g, "<br />")}</p>`)
    .join("");

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
      <tr><td style="background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;padding:40px;">
        <div style="color:#1e293b;font-size:15px;">${paragraphs}</div>
      </td></tr>
      <tr><td style="padding:20px 0;text-align:center;color:#94a3b8;font-size:12px;">
        Sent by ${fromName} via Solo Founder Launch Pad
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const authHeader = req.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resendKey = Deno.env.get("RESEND_API_KEY");

  if (!resendKey) {
    return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const resend = new Resend(resendKey);

  const stats = { processed: 0, sent: 0, failed: 0, errors: [] as string[] };

  try {
    const { data: sequences } = await supabase
      .from("email_sequences")
      .select("id, workspace_id")
      .eq("is_active", true);

    if (!sequences?.length) {
      return new Response(JSON.stringify({ ok: true, ...stats, message: "No active sequences" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    for (const sequence of sequences) {
      const { data: emails } = await supabase
        .from("sequence_emails")
        .select("*")
        .eq("sequence_id", sequence.id)
        .eq("is_active", true)
        .order("position", { ascending: true });

      if (!emails?.length) continue;

      const { data: workspace } = await supabase
        .from("workspaces")
        .select("name")
        .eq("id", sequence.workspace_id)
        .maybeSingle();

      const { data: contacts } = await supabase
        .from("contacts")
        .select("id, email, name, created_at")
        .eq("workspace_id", sequence.workspace_id)
        .in("status", ["waitlist", "subscriber", "customer"]);

      if (!contacts?.length) continue;

      const { data: sentLogs } = await supabase
        .from("email_logs")
        .select("contact_id, sequence_email_id")
        .eq("workspace_id", sequence.workspace_id);

      const sentSet = new Set(
        (sentLogs ?? []).map((l: any) => `${l.contact_id}::${l.sequence_email_id}`)
      );

      const fromName = workspace?.name ?? "Launch Pad";

      for (const contact of contacts) {
        const signupDate = new Date(contact.created_at);

        for (const email of emails) {
          const key = `${contact.id}::${email.id}`;
          if (sentSet.has(key)) continue;

          const sendAfter = new Date(signupDate);
          sendAfter.setDate(sendAfter.getDate() + email.delay_days);
          if (new Date() < sendAfter) continue;

          stats.processed++;

          const vars = {
            name: contact.name || contact.email.split("@")[0],
            email: contact.email,
          };

          const subject = interpolate(email.subject, vars);
          const body = interpolate(email.body, vars);

          let success = false;
          let errorMsg = "";

          try {
            const { error } = await resend.emails.send({
              from: `${fromName} <onboarding@resend.dev>`,
              to: contact.email,
              subject,
              html: buildHtml(body, fromName),
              text: body,
            });
            if (error) {
              errorMsg = error.message;
            } else {
              success = true;
            }
          } catch (e: any) {
            errorMsg = e.message ?? "Unknown error";
          }

          await supabase.from("email_logs").insert({
            contact_id: contact.id,
            sequence_email_id: email.id,
            workspace_id: sequence.workspace_id,
            status: success ? "sent" : "failed",
            sent_at: new Date().toISOString(),
          });

          if (success) {
            stats.sent++;
          } else {
            stats.failed++;
            stats.errors.push(`${contact.email}: ${errorMsg}`);
          }

          await new Promise((r) => setTimeout(r, 100));
        }
      }
    }

    return new Response(JSON.stringify({ ok: true, ...stats }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
