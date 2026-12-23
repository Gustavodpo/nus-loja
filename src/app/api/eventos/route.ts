import { NextResponse } from "next/server";
import { z } from "zod";
import { PRODUCTS } from "@/data/products";
import { supabaseConfigurado } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

const SLUGS = new Set(PRODUCTS.map((p) => p.slug));
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|pingdom/i;

const Evento = z.object({
  tipo: z.enum(["view", "clique", "sacola", "scan"]),
  slug: z.string().max(80).nullable().optional(),
  origem: z.string().regex(/^[a-z0-9-]{1,40}$/).catch("site"),
  sessao: z.string().regex(/^[a-z0-9]{4,40}$/).nullable().optional().catch(null),
});

/** POST /api/eventos: registra visualização/clique de um óculos (ver src/lib/rastreio.ts). */
export async function POST(req: Request) {
  if (!supabaseConfigurado() || BOT.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
  const raw = await req.text().catch(() => "");
  if (raw.length > 1000) return new NextResponse(null, { status: 413 });
  let json: unknown = null;
  try { json = JSON.parse(raw); } catch { /* inválido */ }
  const r = Evento.safeParse(json);
  if (!r.success) return new NextResponse(null, { status: 400 });
  const { tipo, origem, sessao } = r.data;
  const slug = r.data.slug && SLUGS.has(r.data.slug) ? r.data.slug : null;
  if (tipo !== "scan" && !slug) return new NextResponse(null, { status: 400 });
  const { error } = await supabaseAdmin().from("product_events").insert({ tipo, slug, origem, sessao: sessao ?? null });
  if (error) console.error("[eventos]", error.message);
  return new NextResponse(null, { status: 204 });
}
