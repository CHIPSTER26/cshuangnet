import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const buttondownKey = process.env.BUTTONDOWN_API_KEY?.trim();
    if (!buttondownKey) {
      return NextResponse.json({
        ok: true,
        message:
          "Recorded (demo mode). Add BUTTONDOWN_API_KEY in Vercel to send real newsletter emails.",
      });
    }

    const res = await fetch("https://api.buttondown.com/v1/subscribers", {
      method: "POST",
      headers: {
        Authorization: `Token ${buttondownKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email_address: email }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { ok: false, error: `Subscription failed (${res.status}): ${errText}` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Subscribed! Check your inbox for confirmation.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
