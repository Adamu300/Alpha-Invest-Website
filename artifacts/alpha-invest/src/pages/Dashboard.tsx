import { useAuth } from "@/contexts/AuthContext";
import { useTransactions } from "@/lib/wallet";
import { useInvestments } from "@/lib/investments";
import { formatNaira } from "@/lib/currency";
import { AppLayout } from "@/components/AppLayout";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  Wallet,
  Activity,
  ArrowRight,
  History,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

const TYPE_LABELS: Record<string, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  investment: "Investment",
  profit: "Profit Accrued",
  principal_return: "Principal Returned",
  referral_bonus: "Referral Bonus",
};

const CREDIT_TYPES = new Set(["deposit", "profit", "principal_return", "referral_bonus"]);

export default function Dashboard() {
  const { profile } = useAuth();
  const { transactions, loading } = useTransactions(profile?.uid);
  const { investments } = useInvestments(profile?.uid);

  const recentTransactions = transactions.slice(0, 5);
  const activeInvestments = investments.filter((inv) => inv.status === "active");
  const totalInvested = activeInvestments.reduce((sum, inv) => sum + inv.amount, 0);
  const totalEarned = investments.reduce((sum, inv) => sum + inv.totalEarned, 0);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        
        <header>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold text-secondary">Welcome back, {profile?.displayName?.split(' ')[0] || 'Investor'}</h1>
            <p className="text-muted-foreground mt-1">Here is what's happening with your account today.</p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Balance Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.1 }}
            className="md:col-span-2 bg-secondary text-white rounded-3xl p-8 relative overflow-hidden shadow-xl"
          >
            <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] rounded-full bg-primary/20 blur-[50px]" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-white/70 mb-4 font-medium">
                <Wallet className="w-5 h-5" />
                Wallet Balance
              </div>
              <h2 className="text-5xl font-bold mb-8">
                {profile ? formatNaira(profile.walletBalance) : "₦0.00"}
              </h2>
              
              <div className="flex flex-wrap gap-4">
                <Link href="/deposit">
                  <Button className="bg-primary hover:bg-primary/90 text-white border-none rounded-xl h-12 px-6">
                    <ArrowDownToLine className="w-4 h-4 mr-2" />
                    Deposit Funds
                  </Button>
                </Link>
                <Link href="/withdraw">
                  <Button variant="outline" className="border-white/20 text-secondary bg-white hover:bg-white/90 rounded-xl h-12 px-6">
                    <ArrowUpFromLine className="w-4 h-4 mr-2" />
                    Withdraw
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-6 border border-border shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-muted-foreground font-medium mb-1">Active Investments</h3>
              <p className="text-2xl font-bold text-secondary">{formatNaira(totalInvested)}</p>
            </div>
            
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Total Profit Earned</span>
                <span className="text-sm font-semibold text-primary">{formatNaira(totalEarned)}</span>
              </div>
              <Link href="/plans">
                <Button variant="ghost" className="w-full justify-between text-primary px-0 h-auto py-2">
                  <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> View Plans</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Recent Transactions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl border border-border overflow-hidden shadow-sm"
        >
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-secondary">Recent Activity</h2>
            </div>
            <Link href="/transactions">
              <Button variant="ghost" className="text-primary text-sm font-medium">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          <div className="p-0">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground">Loading activity...</div>
            ) : recentTransactions.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 text-gray-400">
                  <History className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-secondary mb-1">No transactions yet</h3>
                <p className="text-muted-foreground">Make your first deposit to start investing.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentTransactions.map((tx) => {
                  const isCredit = CREDIT_TYPES.has(tx.type);
                  return (
                    <div key={tx.id} className="p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          isCredit ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                        }`}>
                          {isCredit ? <ArrowDownToLine className="w-5 h-5" /> : <ArrowUpFromLine className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-semibold text-secondary">{TYPE_LABELS[tx.type] || tx.type}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(tx.createdAt, "MMM d, yyyy 'at' h:mm a")}
                            {tx.method && ` • ${tx.method}`}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold text-lg ${isCredit ? 'text-green-600' : 'text-secondary'}`}>
                          {isCredit ? '+' : '-'}{formatNaira(tx.amount)}
                        </p>
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${
                          tx.status === 'completed' || tx.status === 'approved' ? 'bg-green-100 text-green-700' :
                          tx.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
        
      </div>
    </AppLayout>
  );
}
