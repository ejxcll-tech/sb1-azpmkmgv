import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
  fromName?: string;
  fromEmail?: string;
  contactName?: string;
}

function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

export async function sendEmail({
  to,
  subject,
  body,
  fromName = 'Launch Pad',
  fromEmail = 'onboarding@resend.dev',
  contactName = '',
}: SendEmailParams): Promise<{ success: boolean; error?: string }> {
  const vars = { name: contactName || to.split('@')[0], email: to };

  const interpolatedSubject = interpolate(subject, vars);
  const interpolatedBody = interpolate(body, vars);

  const htmlBody = interpolatedBody
    .split('\n\n')
    .map((para) => `<p style="margin:0 0 16px 0;line-height:1.6;">${para.replace(/\n/g, '<br />')}</p>`)
    .join('');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <tr>
            <td style="background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;padding:40px;">
              <div style="color:#1e293b;font-size:15px;">
                ${htmlBody}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 0;text-align:center;color:#94a3b8;font-size:12px;">
              Sent by ${fromName} via Solo Founder Launch Pad
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    const { error } = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to,
      subject: interpolatedSubject,
      html,
      text: interpolatedBody,
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message ?? 'Unknown error' };
  }
}
