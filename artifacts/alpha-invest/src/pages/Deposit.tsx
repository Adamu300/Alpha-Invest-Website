import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { initializeDeposit } from "@/lib/apiClient";
import { formatNaira } from "@/lib/currency";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { ArrowDownToLine, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const QUICK_AMOUNTS = [5000, 20000, 50000, 200000];

export default function Deposit() {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 100) {
      setError("Please enter a valid amount of at least ₦100.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const callbackUrl = `${window.location.origin}${import.meta.env.BASE_URL}deposit/callback`;
      const { authorizationUrl } = await initializeDeposit({
        uid: user.uid,
        email: profile.email,
        amount: numAmount,
        callbackUrl,
      });
      window.location.href = authorizationUrl;
    } catch (err: any) {
      setError(err.message || "Failed to start deposit. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-secondary">Deposit Funds</h1>
          <p className="text-muted-foreground mt-1">
            Fund your Alpha Invest wallet securely via Paystack — card, bank transfer, or USSD.
          </p>
        </header>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-8 pb-8 border-b border-border">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Current Balance</p>
              <p className="text-3xl font-bold text-secondary">
                {profile ? formatNaira(profile.walletBalance) : "₦0.00"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <ArrowDownToLine className="w-6 h-6" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <Label htmlFor="amount" className="text-base font-semibold">Amount (NGN)</Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary font-bold text-lg">₦</span>
                <Input
                  id="amount"
                  type="number"
                  step="100"
                  min="100"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="h-16 pl-10 text-2xl font-bold rounded-2xl"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((qa) => (
                  <button
                    key={qa}
                    type="button"
                    onClick={() => setAmount(qa.toString())}
                    className="px-4 py-2 rounded-xl border border-border text-sm font-medium text-secondary hover:border-primary/40 hover:bg-primary/5 transition-colors"
                  >
                    {formatNaira(qa)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl flex gap-3 text-sm text-muted-foreground">
              <ShieldCheck className="w-5 h-5 text-secondary shrink-0" />
              <p>
                You'll be redirected to Paystack's secure checkout to complete payment. Your wallet
                is credited automatically once the payment is verified.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg font-semibold rounded-2xl"
              disabled={isSubmitting || !amount}
            >
              {isSubmitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                `Continue to Paystack`
              )}
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
