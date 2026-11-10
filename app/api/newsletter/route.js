import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/admin/store";
import { clean, clientIp, isEmail, rateLimited, readJsonBody, sendMail } from "@/lib/forms";

export async function POST(request) {
  const body = await readJsonBody(request, 4_000);
  if (!body) return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });

  if (body.company_website) return NextResponse.json({ success: true });

  const email = clean(body.email, 160).toLowerCase();
  if (!isEmail(email)) {
    return NextResponse.json({ success: false, message: "Please enter a valid email address." }, { status: 422 });
  }
  const [byIp, overall] = await Promise.all([rateLimited(`nl:${clientIp(request)}`, 3, 10 * 60_000), rateLimited("nl:*", 200, 60 * 60_000)]);
  if (byIp || overall) {
    return NextResponse.json({ success: false, message: "Too many attempts. Please try again later." }, { status: 429 });
  }

  // TODO(VGA): swap for a mailing-list provider (Mailchimp, Brevo, Resend Audiences) once chosen.
  const ok = await sendMail({ subject: "[VGA website] Newsletter sign-up", replyTo: email, fields: { Email: email } });
  let saved = false;
  try {
    await addSubscriber(email);
    saved = true;
  } catch (err) {
    console.error("[forms] Could not save subscriber to the admin store:", err.code || err.message);
  }
  if (!ok && !saved) return NextResponse.json({ success: false, message: "Sign-up failed. Please try again later." }, { status: 502 });
  return NextResponse.json({ success: true });
}
