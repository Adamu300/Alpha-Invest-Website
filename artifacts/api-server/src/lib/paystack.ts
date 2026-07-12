import { createHmac } from "node:crypto";
import { logger } from "./logger";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

function getSecretKey(): string {
  const key = process.env["PAYSTACK_SECRET_KEY"];
  if (!key) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }
  return key;
}

interface InitializeResult {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializeTransaction(params: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}): Promise<InitializeResult> {
  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      reference: params.reference,
      callback_url: params.callbackUrl,
      currency: "NGN",
      metadata: params.metadata,
    }),
  });

  const body = (await res.json()) as { status: boolean; message?: string; data: InitializeResult };
  if (!res.ok || !body.status) {
    logger.error({ body }, "Paystack initialize transaction failed");
    throw new Error(body.message || "Failed to initialize payment.");
  }

  return body.data;
}

interface VerifyResult {
  status: "success" | "failed" | "abandoned" | string;
  amount: number;
  currency: string;
  reference: string;
  metadata: Record<string, unknown> | null;
}

export async function verifyTransaction(reference: string): Promise<VerifyResult> {
  const res = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${getSecretKey()}` },
    },
  );

  const body = (await res.json()) as { status: boolean; message?: string; data: VerifyResult };
  if (!res.ok || !body.status) {
    logger.error({ body }, "Paystack verify transaction failed");
    throw new Error(body.message || "Failed to verify payment.");
  }

  return body.data;
}

/** Verifies the x-paystack-signature header against the raw request body. */
export function isValidWebhookSignature(rawBody: Buffer, signature: string | undefined): boolean {
  if (!signature) return false;
  const hash = createHmac("sha512", getSecretKey()).update(rawBody).digest("hex");
  return hash === signature;
}
