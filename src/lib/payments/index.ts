import "server-only";
import { env } from "@/lib/env";
import { AsaasProvider } from "./asaas";
import { MockProvider } from "./mock";
import type { PaymentProvider } from "./types";

let instance: PaymentProvider | null = null;

/** Gateway ativo, escolhido por PAYMENT_PROVIDER ("mock" | "asaas"). */
export function payments(): PaymentProvider {
  if (!instance) instance = env.paymentProvider === "asaas" ? new AsaasProvider() : new MockProvider();
  return instance;
}

export type * from "./types";
