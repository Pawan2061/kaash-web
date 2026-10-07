// Adds the email as a contact in Resend, which also sends the launch email. The key
// stays on the server. With no key set the route answers 503 and the form says the
// waitlist is closed. Resend answers 200 for an email it already has.
// ponytail: no rate limit, so a script can add junk contacts. Add a Vercel firewall
// rule or a captcha if that happens.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ error: "closed" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) return Response.json({ error: "invalid" }, { status: 400 });

  const res = await fetch("https://api.resend.com/contacts", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (res?.ok) return Response.json({ ok: true });
  console.error("waitlist: Resend answered", res?.status, await res?.text().catch(() => ""));
  return Response.json({ error: "failed" }, { status: 502 });
}
