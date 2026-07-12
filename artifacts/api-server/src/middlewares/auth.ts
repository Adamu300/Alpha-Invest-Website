import type { NextFunction, Request, Response } from "express";
import { adminAuth, adminDb } from "../lib/firebaseAdmin";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      uid?: string;
    }
  }
}

/** Verifies the Firebase ID token in the Authorization header and attaches req.uid. */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;

  if (!token) {
    res.status(401).json({ error: "Missing Authorization bearer token." });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.uid = decoded.uid;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired auth token." });
  }
}

/** Requires requireAuth to have run first; additionally checks the caller's Firestore role. */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.uid) {
    res.status(401).json({ error: "Missing Authorization bearer token." });
    return;
  }

  const snap = await adminDb.collection("users").doc(req.uid).get();
  if (!snap.exists || snap.data()?.role !== "admin") {
    res.status(403).json({ error: "Admin access required." });
    return;
  }

  next();
}
