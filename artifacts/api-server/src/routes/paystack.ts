import { randomUUID } from "node:crypto";
import { Router, type IRouter } from "express";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "../lib/firebaseAdmin";
import { verifyAndCreditDeposit } from "../lib/depositProcessing";
import { initializeTransaction, isValidWebhookSignature } from "../lib/paystack";
import { requireAuth } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post("/paystack/initialize", requireAuth, async (req, res) => {
  const { uid, email, amount, callbackUrl } = req.body ?? {};

  if (req.uid !== uid) {
    res.status(403).json({ error: "You can only deposit into your own account." });
    return;
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ error: "amount must be a positive number." });
    return;
  }

  if (typeof email !== "string" || !email) {
    res.status(400).json({ error: "email is required." });
    return;
  }

  try {
    const reference = `alphainvest_${randomUUID()}`;

    const result = await initializeTransaction({
      email,
      amountKobo: Math.round(amount * 100),
      reference,
      callbackUrl: typeof callbackUrl === "string" ? callbackUrl : "",
      metadata: { uid },
    });

    await adminDb.collection("transactions").doc(reference).set({
      uid,
      type: "deposit",
      amount,
      method: "paystack",
      status: "pending",
      reference,
      bankDetails: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    res.json({ authorizationUrl: result.authorization_url, reference: result.reference });
  } catch (err) {
    logger.error({ err }, "Failed to initialize Paystack transaction");
    res.status(502).json({ error: "Could not start payment with Paystack." });
  }
});

router.post("/paystack/verify", requireAuth, async (req, res) => {
  const { reference } = req.body ?? {};

  if (typeof reference !== "string" || !reference) {
    res.status(400).json({ error: "reference is required." });
    return;
  }

  const txSnap = await adminDb.collection("transactions").doc(reference).get();
  if (!txSnap.exists || txSnap.data()?.uid !== req.uid) {
    res.status(404).json({ error: "Unknown transaction reference." });
    return;
  }

  try {
    const result = await verifyAndCreditDeposit(reference);
    res.json(result);
  } catch (err) {
    logger.error({ err, reference }, "Failed to verify Paystack transaction");
    res.status(502).json({ error: "Could not verify payment with Paystack." });
  }
});

// Paystack webhooks are the authoritative, server-to-server confirmation —
// this fires even if the user closes their browser after paying.
router.post("/paystack/webhook", async (req, res) => {
  const signature = req.headers["x-paystack-signature"];
  const rawBody: Buffer | undefined = (req as unknown as { rawBody?: Buffer }).rawBody;

  if (!rawBody || !isValidWebhookSignature(rawBody, typeof signature === "string" ? signature : undefined)) {
    res.status(401).json({ error: "Invalid signature." });
    return;
  }

  const event = req.body;

  if (event?.event === "charge.success" && event.data?.reference) {
    try {
      await verifyAndCreditDeposit(event.data.reference);
    } catch (err) {
      logger.error({ err, reference: event.data.reference }, "Webhook deposit processing failed");
    }
  }

  res.status(200).json({ received: true });
});

export default router;
