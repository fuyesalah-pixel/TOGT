import { NextResponse } from "next/server";

const API_BASE =
  process.env.GROUP_API_URL ||
  process.env.NEXT_PUBLIC_GROUP_API_URL ||
  "http://localhost:3001";

type InquiryBody = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  division?: string;
  message?: string;
  website?: string;
};

/**
 * Same-origin proxy for the contact form. Keeping the browser call on
 * togtrading.com means the travel API needs no CORS change, and the internal
 * API URL never leaks into the client bundle.
 */
export async function POST(request: Request) {
  let body: InquiryBody;
  try {
    body = (await request.json()) as InquiryBody;
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  // Honeypot: pretend success so bots do not learn the trap.
  if (body.website && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? "").trim();
  const message = (body.message ?? "").trim();
  if (name.length < 2) {
    return NextResponse.json({ message: "Please add your name." }, { status: 400 });
  }
  if (message.length < 5) {
    return NextResponse.json({ message: "Please add a short message." }, { status: 400 });
  }

  const payload = {
    name: name.slice(0, 120),
    email: (body.email ?? "").trim().slice(0, 160),
    phone: (body.phone ?? "").trim().slice(0, 60),
    company: (body.company ?? "").trim().slice(0, 160),
    division: (body.division ?? "").trim().slice(0, 80),
    message: message.slice(0, 4000),
    source: "togttrading.com",
  };

  try {
    const res = await fetch(`${API_BASE}/api/group-site/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { message: "We could not record your message right now. Please email info@togttrading.com." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { message: "The enquiry service is temporarily unavailable. Please email info@togttrading.com." },
      { status: 502 },
    );
  }
}
