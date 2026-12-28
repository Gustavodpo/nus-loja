"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Acao } from "@/data/impacto";
import { supabaseConfigurado } from "@/lib/env";
import { arquivoValido, BUCKET_IMPACTO } from "@/lib/impacto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminAtual } from "@/lib/supabase/server";

const EXTENSAO: Record<string, string> = { "video/mp4": "mp4", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Autoriza o navegador a enviar um arquivo direto para o Storage. */
export async function urlDeEnvio(tipo: string) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const ext = EXTENSAO[tipo];
  if (!ext) throw new Error("Formato não aceito");
  const bucket = supabaseAdmin().storage.from(BUCKET_IMPACTO);
  const { data, error } = await bucket.createSignedUploadUrl(`${randomUUID()}.${ext}`);
  if (error) throw new Error(error.message);
  return { bucket: BUCKET_IMPACTO, path: data.path, token: data.token, publicUrl: bucket.getPublicUrl(data.path).data.publicUrl };
}

const slugDe = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Cria uma ação ou salva a edição de uma existente. Vale no site na hora. */
export async function salvarAcao(form: FormData) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const txt = (k: string) => String(form.get(k) ?? "").trim();
  const slugAtual = txt("slug");
  const volta = (erro: string) => redirect(`/admin/impacto?erro=${erro}${slugAtual ? `&editar=${encodeURIComponent(slugAtual)}` : ""}`);
  if (!supabaseConfigurado()) volta("banco");

  const titulo = txt("titulo");
  const mes = txt("mes");
  const pessoas = Number(txt("pessoas"));
  const capa = txt("capa_url");
  const video = txt("video_url");
  if (!titulo || !txt("resumo") || !slugDe(titulo)) volta("texto");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) volta("mes");
  if (!Number.isInteger(pessoas) || pessoas < 1 || pessoas > 1_000_000) volta("pessoas");
  if (!arquivoValido(capa)) volta("capa");
  const previa = txt("previa_url");
  if ((video && !arquivoValido(video)) || (previa && !arquivoValido(previa))) volta("video");

  const dados: Omit<Acao, "slug"> = {
    titulo, mes, pessoas,
    mais_de: form.get("mais_de") === "on",
    publico: txt("publico") || "pessoas",
    local: txt("local") || null,
    parceiro: txt("parceiro") || null,
    parceiro_instagram: txt("parceiro_instagram").replace(/[^\w.]/g, "") || null,
    resumo: txt("resumo"),
    entregas: txt("entregas").split(",").map((s) => s.trim()).filter(Boolean),
    capa_url: capa,
    video_url: video || null,
    previa_url: previa || null,
    publicado: form.get("publicado") === "on",
  };
  const tabela = supabaseAdmin().from("impact_actions");
  const { error } = slugAtual
    ? await tabela.update(dados).eq("slug", slugAtual)
    : await tabela.insert({ slug: `${slugDe(titulo)}-${mes}`, ...dados });
  if (error?.code === "23505") volta("repetida");
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/admin/impacto?ok=1");
}
