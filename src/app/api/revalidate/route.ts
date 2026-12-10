import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (secret) {
    const auth = request.headers.get("authorization");
    const token = auth?.replace(/^Bearer\s+/i, "").trim();
    if (token !== secret) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/about");
  revalidatePath("/subscribe");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, revalidatedAt: new Date().toISOString() });
}
