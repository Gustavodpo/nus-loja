import { NextResponse } from "next/server";
import { onlyDigits } from "@/lib/format";
import { validarCupom } from "@/lib/cupons";

/** POST /api/cupom { codigo, cpf? } → { codigo, pct } ou { erro } */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { codigo?: unknown; cpf?: unknown } | null;
  const r = await validarCupom(String(body?.codigo ?? ""), body?.cpf ? onlyDigits(String(body.cpf)) : undefined);
  if (!r.ok) return NextResponse.json({ erro: r.erro }, { status: 400 });
  return NextResponse.json({ codigo: r.codigo, pct: r.pct });
}
