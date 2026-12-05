import 'server-only';

// Emails automatiques via Resend. Sans RESEND_API_KEY, rien n'est envoye et le site fonctionne quand meme.
export async function envoyerEmail(to: string | null | undefined, subject: string, texte: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'acesoirr <onboarding@resend.dev>',
        to,
        subject,
        text: texte,
      }),
    });
  } catch {
    // Un email rate ne doit jamais bloquer la mise en relation.
  }
}
