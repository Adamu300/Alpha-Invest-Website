import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useInvestmentPlans } from "@/lib/plans";
import { createInvestment } from "@/lib/investments";
import { useInvestments, projectedAccrualDays } from "@/lib/investments";
import { formatNaira } from "@/lib/currency";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion } from "framer-motion";
import { TrendingUp, Loader2, AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import type { InvestmentPlan } from "@/lib/types";

export default function Plans() {
  const { profile } = useAuth();
  const { plans, loading: plansLoading } = useInvestmentPlans();
  const { investments, loading: investmentsLoading } = useInvestments(profile?.uid);

  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const balance = profile?.walletBalance ?? 0;

  const openPlan = (plan: InvestmentPlan) => {
    setSelectedPlan(plan);
    setAmount(plan.minAmount.toString());
    setError("");
    setSuccess(false);
  };

  const handleInvest = async () => {
    if (!profile || !selectedPlan) return;
    const numAmount = parseFloat(amount);

    if (isNaN(numAmount) || numAmount < selectedPlan.minAmount || (selectedPlan.maxAmount !== null && numAmount > selectedPlan.maxAmount)) {
      setError(`Amount must be between ${formatNaira(selectedPlan.minAmount)} and ${selectedPlan.maxAmount ? formatNaira(selectedPlan.maxAmount) : "no limit"}.`);
      return;
    }
    if (numAmount > balance) {
      setError(`Amount exceeds your wallet balance of ${formatNaira(balance)}. Please deposit first.`);
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await createInvestment(profile.uid, selectedPlan, numAmount);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to create investment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-10">
        <header>
          <h1 className="text-3xl font-bold text-secondary">Investment Plans</h1>
          <p className="text-muted-foreground mt-1">
            Choose a plan and move funds from your wallet into a fixed-term investment with a disclosed daily rate.
          </p>
        </header>

        {plansLoading ? (
          <div className="p-12 text-center text-muted-foreground">Loading plans...</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-3xl border border-border shadow-sm p-6 flex flex-col"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-secondary">{plan.name}</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-6 flex-1">{plan.description}</p>
                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Daily Rate</span>
                    <span className="font-semibold text-secondary">{plan.dailyRatePercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-semibold text-secondary">{plan.durationDays} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Min. Amount</span>
                    <span className="font-semibold text-secondary">{formatNaira(plan.minAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max. Amount</span>
                    <span className="font-semibold text-secondary">{plan.maxAmount ? formatNaira(plan.maxAmount) : "No limit"}</span>
                  </div>
                </div>
                <Button onClick={() => openPlan(plan)} className="w-full rounded-xl h-11">
                  Invest Now
                </Button>
              </motion.div>
            ))}
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold text-secondary mb-4">Your Investments</h2>
          {investmentsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : investments.length === 0 ? (
            <div className="bg-white rounded-3xl border border-border p-12 text-center text-muted-foreground">
              <TrendingUp className="w-10 h-10 mx-auto mb-4 text-gray-300" />
              You have no active investments yet. Choose a plan above to get started.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {investments.map((inv) => {
                const projectedDays = projectedAccrualDays(inv);
                const progressPercent = Math.min(100, (inv.accrualsPaid / inv.durationDays) * 100);
                return (
                  <div key={inv.id} className="bg-white rounded-2xl border border-border p-6 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="font-bold text-secondary">{inv.planName} Plan</p>
                        <p className="text-sm text-muted-foreground">{formatNaira(inv.amount)} invested</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${
                        inv.status === "active" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                      }`}>
                        {inv.status}
                      </span>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{inv.accrualsPaid} / {inv.durationDays} days</span>
                        <span>{Math.round(progressPercent)}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-primary h-2 rounded-full" style={{ width: `${progressPercent}%` }} />
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total Earned</span>
                      <span className="font-bold text-green-600">{formatNaira(inv.totalEarned)}</span>
                    </div>
                    {inv.status === "active" && (
                      <p className="text-xs text-muted-foreground mt-2">~{projectedDays} day(s) until next accrual is posted.</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedPlan} onOpenChange={(open) => !open && setSelectedPlan(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Invest in {selectedPlan?.name}</DialogTitle>
          </DialogHeader>

          {success ? (
            <div className="text-center py-6">
              <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto mb-4" />
              <p className="font-semibold text-secondary mb-1">Investment Created</p>
              <p className="text-sm text-muted-foreground mb-6">Your funds are now working under the {selectedPlan?.name} plan terms.</p>
              <Button onClick={() => setSelectedPlan(null)} className="rounded-xl">Close</Button>
            </div>
          ) : (
            <>
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="invest-amount">Amount (NGN)</Label>
                <Input
                  id="invest-amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-12 rounded-xl"
                />
                <p className="text-xs text-muted-foreground">
                  Wallet balance: {formatNaira(balance)}
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedPlan(null)} className="rounded-xl">Cancel</Button>
                <Button onClick={handleInvest} disabled={isSubmitting} className="rounded-xl">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Investment"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
