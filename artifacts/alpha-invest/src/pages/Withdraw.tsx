import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { createWithdrawal } from "@/lib/wallet";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { ArrowUpFromLine, Loader2, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Withdraw() {
  const { profile } = useAuth();
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid amount greater than 0");
      return;
    }

    if (numAmount > profile.walletBalance) {
      setError(`Amount exceeds available balance of ${formatCurrency(profile.walletBalance)}`);
      return;
    }

    setError("");
    setIsSubmitting(true);
    
    try {
      await createWithdrawal(profile.uid, numAmount);
      setSuccess(true);
      setAmount("");
    } catch (err: any) {
      setError(err.message || "Failed to request withdrawal");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-secondary">Withdraw Funds</h1>
          <p className="text-muted-foreground mt-1">Transfer money from your Alpha Invest account to your bank.</p>
        </header>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-8 pb-8 border-b border-border">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Available to Withdraw</p>
              <p className="text-3xl font-bold text-secondary">
                {profile ? formatCurrency(profile.walletBalance) : "$0.00"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
              <ArrowUpFromLine className="w-6 h-6" />
            </div>
          </div>

          {success ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-6">
                <Clock className="w-10 h-10 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary mb-2">Withdrawal Initiated</h2>
              <p className="text-muted-foreground mb-8">
                Your request is pending review. Funds will be transferred to your linked bank account within 2-3 business days.
              </p>
              <Button onClick={() => setSuccess(false)} className="rounded-xl h-12 px-8">
                Done
              </Button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <Label htmlFor="amount" className="text-base font-semibold">Amount to Withdraw (USD)</Label>
                  <button 
                    type="button" 
                    onClick={() => setAmount(profile?.walletBalance.toString() || "")}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Withdraw Max
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary font-bold text-lg">$</span>
                  <Input 
                    id="amount"
                    type="number"
                    step="0.01"
                    min="1"
                    max={profile?.walletBalance || 0}
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="h-16 pl-10 text-2xl font-bold rounded-2xl"
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl flex gap-3 text-sm text-muted-foreground">
                <Clock className="w-5 h-5 text-secondary shrink-0" />
                <p>Withdrawals are subject to review for security purposes. The process typically takes 1-3 business days.</p>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-semibold rounded-2xl"
                disabled={isSubmitting || !amount || parseFloat(amount) > (profile?.walletBalance || 0)}
              >
                {isSubmitting ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  `Request Withdrawal`
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
}