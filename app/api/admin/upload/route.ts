import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseService } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  const db = supabaseService();
  if (!admin || !db) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file || !file.type.startsWith("image/")) return NextResponse.json({ error: "Please choose an image file." }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Image must be under 8 MB." }, { status: 400 });
  const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const { error } = await db.storage.from("product-images").upload(path, file, { contentType: file.type });
  if (error) return NextResponse.json({ error: `Upload failed: ${error.message}. Create a public 'product-images' bucket in Supabase Storage (see README).` }, { status: 500 });
  const { data } = db.storage.from("product-images").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}
