interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
}

export async function sendEmail(input: SendEmailInput): Promise<{ sent: boolean; mode: "resend" | "console" }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "Sales and Communication <no-reply@salesandcommunication.local>";

  if (!apiKey) {
    console.info("[EMAIL STUB]", { from, ...input });
    return { sent: true, mode: "console" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
    });

    if (!res.ok) {
      console.error("[EMAIL ERROR]", await res.text());
      return { sent: false, mode: "resend" };
    }
    return { sent: true, mode: "resend" };
  } catch (err) {
    console.error("[EMAIL ERROR]", err);
    return { sent: false, mode: "resend" };
  }
}
