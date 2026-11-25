"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

export function Sair() {
  const router = useRouter();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return (
    <button style={{ textDecoration: "underline" }} onClick={async () => { await createBrowserClient(url, key).auth.signOut(); router.push("/admin/login"); }}>
      sair
    </button>
  );
}
