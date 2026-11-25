/**
 * Leitura centralizada das variáveis de ambiente (só no servidor).
 * Veja .env.example para a lista completa.
 */
export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",

  /** "mock" (padrão, sem cobrar nada) ou "asaas". */
  paymentProvider: (process.env.PAYMENT_PROVIDER ?? "mock") as "mock" | "asaas",
  asaasApiKey: process.env.ASAAS_API_KEY ?? "",
  /** "sandbox" (padrão) ou "production". */
  asaasEnv: (process.env.ASAAS_ENV ?? "sandbox") as "sandbox" | "production",
  asaasWebhookToken: process.env.ASAAS_WEBHOOK_TOKEN ?? "",

  /** E-mails que podem entrar no /admin, separados por vírgula. */
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
};

export const supabaseConfigurado = () =>
  Boolean(env.supabaseUrl && env.supabaseServiceKey);
