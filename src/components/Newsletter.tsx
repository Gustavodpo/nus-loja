"use client";

import { useCart } from "./CartProvider";

/** PENDENTE: ligar numa ferramenta de e-mail (ou tabela no Supabase). Hoje só confirma. */
export function Newsletter() {
  const { toast } = useCart();
  return (
    <form
      className="news"
      onSubmit={(e) => {
        e.preventDefault();
        toast("Pronto, você está na lista");
        e.currentTarget.reset();
      }}
    >
      <input type="email" placeholder="seu@email.com" aria-label="Seu e-mail" required />
      <button className="btn btn-sun" style={{ height: 48 }}>Entrar</button>
    </form>
  );
}
