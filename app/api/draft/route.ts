import { getCitizenUser } from "../../citizen-auth";
import { getDb } from "../../../db";
import { drafts } from "../../../db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const user = await getCitizenUser();
  if (!user) return Response.json({ error: "Sign in to load your saved draft." }, { status: 401 });
  try {
    const rows = await getDb().select().from(drafts).where(eq(drafts.owner, user.userId)).limit(1);
    return Response.json({ draft: rows[0] ? JSON.parse(rows[0].data) : null, updatedAt: rows[0]?.updatedAt ?? null }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Saved drafts are temporarily unavailable. You can continue without saving." }, { status: 503 }); }
}
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}
export async function PUT(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin." }, { status: 403 });
  const raw = await request.text();
  if (raw.length > 12000) return Response.json({ error: "Draft is too large." }, { status: 413 });
  const user = await getCitizenUser();
  if (!user) return Response.json({ error: "Sign in to JanSahaay to save your draft." }, { status: 401 });
  let input: any;
  try { input = JSON.parse(raw); } catch { return Response.json({ error: "Invalid draft." }, { status: 400 }); }
  if (input.consent !== true || !Array.isArray(input.values) || input.values.length !== 5 || input.values.some((v: unknown) => typeof v !== "string" || v.length > 180) || !["en", "kn", "hi"].includes(input.lang) || !["draft", "demo-completed"].includes(input.status)) return Response.json({ error: "Consent and a valid draft are required." }, { status: 400 });
  const data = JSON.stringify({ values: input.values, lang: input.lang, scheme: input.scheme === "pmegp" ? "pmegp" : input.scheme === "mudra" ? "mudra" : "demo", status: input.status, checklist: Array.isArray(input.checklist) ? input.checklist.filter((v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 4) : [] });
  const updatedAt = new Date().toISOString();
  try {
    await getDb().insert(drafts).values({ owner: user.userId, data, updatedAt }).onConflictDoUpdate({ target: drafts.owner, set: { data, updatedAt } });
    return Response.json({ ok: true, updatedAt });
  } catch { return Response.json({ error: "Could not save. Your current form remains on screen; try again." }, { status: 503 }); }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin." }, { status: 403 });
  const user = await getCitizenUser();
  if (!user) return Response.json({ error: "Sign in to delete your draft." }, { status: 401 });
  try {
    await getDb().delete(drafts).where(eq(drafts.owner, user.userId));
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Could not delete your saved draft. Please retry." }, { status: 503 }); }
}
