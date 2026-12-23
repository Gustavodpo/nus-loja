/**
 * Registro de visualizações e cliques dos óculos (navegador → /api/eventos).
 * Sem cookies nem dados pessoais: só um id aleatório da aba (sessionStorage)
 * para contar "pessoas" diferentes, e a origem da visita.
 *
 * Origem: links com ?mostruario=quintal (NFC/QR do mostruário) viram
 * "mostruario-quintal"; ?origem=instagram ou ?utm_source=instagram viram
* "instagram". As páginas /mostruario/<ponto> (compra no ponto) contam como
 * "mostruario-<ponto>". A origem vale para a visita inteira (até fechar a aba).
 */
export type TipoEvento = "view" | "clique" | "sacola" | "scan";

const K_SESSAO = "nus-sessao";
const K_ORIGEM = "nus-origem";

const limpa = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/** Origem vinda da URL atual (ou null se o link não trouxe nenhuma). */
export function origemDaUrl(): string | null {
  if (typeof window === "undefined") return null;
  // Página de compra do mostruário (/mostruario/<ponto>) já diz de onde veio
  const pt = window.location.pathname.match(/^\/mostruario\/([a-z0-9-]+)/);
  if (pt) return limpa(`mostruario-${pt[1]}`);
  const q = new URLSearchParams(window.location.search);
  const m = q.get("mostruario");
  if (m !== null) return limpa(`mostruario-${m || "nus"}`).replace(/-$/, "");
  const o = q.get("origem") ?? q.get("utm_source");
  return o ? limpa(o) || null : null;
}

function ler(k: string) {
  try { return sessionStorage.getItem(k); } catch { return null; }
}
function gravar(k: string, v: string) {
  try { sessionStorage.setItem(k, v); } catch { /* sem storage */ }
}

export function origemAtual(): string {
  const daUrl = origemDaUrl();
  if (daUrl) { gravar(K_ORIGEM, daUrl); return daUrl; }
  return ler(K_ORIGEM) || "site";
}

function sessao(): string {
  let s = ler(K_SESSAO);
  if (!s) {
    s = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    gravar(K_SESSAO, s);
  }
  return s;
}

/** true só na primeira vez que a chave aparece nesta aba. */
export function primeiraVez(k: string): boolean {
  if (ler(k)) return false;
  gravar(k, "1");
  return true;
}

export function rastrear(tipo: TipoEvento, slug?: string) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;
  try {
    const body = JSON.stringify({ tipo, slug: slug ?? null, origem: origemAtual(), sessao: sessao() });
    const blob = new Blob([body], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/eventos", blob)) {
      void fetch("/api/eventos", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch { /* nunca atrapalha a loja */ }
}
