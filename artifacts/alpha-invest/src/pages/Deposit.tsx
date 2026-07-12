import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { createDeposit } from "@/lib/wallet";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { ArrowDownToLine, Loader2, Building2, CreditCard, Bitcoin, CheckCircle2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const PAYMENT_METHODS = [
  { id: 'bank_transfer', name: 'Bank Transfer', icon: Building2, desc: '1-3 business days' },
  { id: 'credit_card', name: 'Credit/Debit Card', icon: CreditCard, desc: 'Instant' },
  { id: 'crypto', name: 'Cryptocurrency', icon: Bitcoin, desc: 'Instant' },
];

export default function Deposit() {
  const { profile } = useAuth();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bank_transfer");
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

    setError("");
    setIsSubmitting(true);
    
    try {
      const methodName = PAYMENT_METHODS.find(m => m.id === method)?.name || method;
      await createDeposit(profile.uid, numAmount, methodName);
      setSuccess(true);
      setAmount("");
    } catch (err: any) {
      setError(err.message || "Failed to process deposit");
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
          <h1 className="text-3xl font-bold text-secondary">Deposit Funds</h1>
          <p className="text-muted-foreground mt-1">Add money to your Alpha Invest account.</p>
        </header>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-8 pb-8 border-b border-border">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Current Balance</p>
              <p className="text-3xl font-bold text-secondary">
                {profile ? formatCurrency(profile.walletBalance) : "$0.00"}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <ArrowDownToLine className="w-6 h-6" />
            </div>
          </div>

          {success ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary mb-2">Deposit Successful!</h2>
              <p className="text-muted-foreground mb-8">
                Your funds have been added to your balance and are ready to invest.
              </p>
              <Button onClick={() => setSuccess(false)} className="rounded-xl h-12 px-8">
                Make Another Deposit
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
                <Label className="text-base font-semibold">Payment Method</Label>
                <div className="grid sm:grid-cols-3 gap-4">
                  {PAYMENT_METHODS.map((m) => {
                    const isSelected = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                          isSelected 
                            ? "border-primary bg-primary/5 text-primary" 
                            : "border-border bg-white text-muted-foreground hover:border-primary/30"
                        }`}
                      >
                        <m.icon className="w-8 h-8 mb-3" />
                        <span className={`font-semibold text-sm ${isSelected ? 'text-primary' : 'text-secondary'}`}>
                          {m.name}
                        </span>
                        <span className="text-xs opacity-70 mt-1">{m.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <Label htmlFor="amount" className="text-base font-semibold">Amount (USD)</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary font-bold text-lg">$</span>
                  <Input 
                    id="amount"
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="h-16 pl-10 text-2xl font-bold rounded-2xl"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-semibold rounded-2xl"
                disabled={isSubmitting || !amount}
              >
                {isSubmitting ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  `Deposit ${amount ? formatCurrency(parseFloat(amount) || 0) : ''}`
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
}