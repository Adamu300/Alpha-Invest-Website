import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { verifyDeposit } from "@/lib/apiClient";
import { formatNaira } from "@/lib/currency";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

type VerifyState = "verifying" | "success" | "failed";

export default function DepositCallback() {
  const [, setLocation] = useLocation();
  const [state, setState] = useState<VerifyState>("verifying");
  const [amount, setAmount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");

    if (!reference) {
      setState("failed");
      setErrorMessage("No payment reference was found.");
      return;
    }

    verifyDeposit(reference)
      .then((result) => {
        if (result.status === "success") {
          setAmount(result.amount ?? null);
          setState("success");
        } else {
          setState("failed");
          setErrorMessage("Payment could not be verified.");
        }
      })
      .catch((err) => {
        setState("failed");
        setErrorMessage(err.message || "Payment could not be verified.");
      });
  }, []);

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-8 sm:p-12 border border-border shadow-sm text-center"
        >
          {state === "verifying" && (
            <>
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-secondary mb-2">Verifying your payment...</h2>
              <p className="text-muted-foreground">This should only take a moment. Please don't close this page.</p>
            </>
          )}

          {state === "success" && (
            <>
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary mb-2">Deposit Successful!</h2>
              <p className="text-muted-foreground mb-8">
                {amount
                  ? `${formatNaira(amount)} has been added to your wallet.`
                  : "Your wallet has been credited."}
              </p>
              <Button onClick={() => setLocation("/dashboard")} className="rounded-xl h-12 px-8">
                Go to Dashboard
              </Button>
            </>
          )}

          {state === "failed" && (
            <>
              <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary mb-2">Payment Not Verified</h2>
              <p className="text-muted-foreground mb-8">
                {errorMessage || "We couldn't confirm this payment. If you were charged, please contact support."}
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => setLocation("/contact")} className="rounded-xl h-12 px-6">
                  Contact Support
                </Button>
                <Button onClick={() => setLocation("/deposit")} className="rounded-xl h-12 px-6">
                  Try Again
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AppLayout>
  );
}
