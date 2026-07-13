import { useAuth } from "@/contexts/AuthContext";
import { useTransactions } from "@/lib/wallet";
import { formatNaira } from "@/lib/currency";
import { AppLayout } from "@/components/AppLayout";
import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  Sparkles,
  TrendingUp,
  Gift,
  RotateCcw,
} from "lucide-react";
import { format } from "date-fns";

const TYPE_META: Record<string, { label: string; icon: any; credit: boolean }> = {
  deposit: { label: "Deposit", icon: ArrowDownToLine, credit: true },
  withdrawal: { label: "Withdrawal", icon: ArrowUpFromLine, credit: false },
  investment: { label: "Investment", icon: Sparkles, credit: false },
  profit: { label: "Profit", icon: TrendingUp, credit: true },
  principal_return: { label: "Principal Returned", icon: RotateCcw, credit: true },
  referral_bonus: { label: "Referral Bonus", icon: Gift, credit: true },
};

export default function Transactions() {
  const { profile } = useAuth();
  const { transactions, loading } = useTransactions(profile?.uid);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <header>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold text-secondary">Transaction History</h1>
            <p className="text-muted-foreground mt-1">All deposits, withdrawals, investments, and earnings on your account.</p>
          </motion.div>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl border border-border overflow-hidden shadow-sm"
        >
          {loading ? (
            <div className="p-12 text-center text-muted-foreground flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-6 text-gray-400">
                <History className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-2">No transactions yet</h3>
              <p className="text-muted-foreground max-w-sm">
                You haven't made any transactions. Once you deposit, invest, or withdraw funds, they will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-border">
                    <th className="py-4 px-6 font-semibold text-secondary text-sm whitespace-nowrap">Type</th>
                    <th className="py-4 px-6 font-semibold text-secondary text-sm whitespace-nowrap">Date</th>
                    <th className="py-4 px-6 font-semibold text-secondary text-sm whitespace-nowrap">Details</th>
                    <th className="py-4 px-6 font-semibold text-secondary text-sm whitespace-nowrap">Status</th>
                    <th className="py-4 px-6 font-semibold text-secondary text-sm text-right whitespace-nowrap">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transactions.map((tx) => {
                    const meta = TYPE_META[tx.type] || { label: tx.type, icon: History, credit: false };
                    const Icon = meta.icon;
                    return (
                      <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                              meta.credit ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                            }`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="font-semibold text-secondary">{meta.label}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-sm text-muted-foreground whitespace-nowrap">
                          {format(tx.createdAt, "MMM d, yyyy")}
                          <br />
                          <span className="text-xs">{format(tx.createdAt, "h:mm a")}</span>
                        </td>
                        <td className="py-4 px-6 text-sm text-muted-foreground">
                          {tx.type === "withdrawal" && tx.bankDetails ? (
                            <span>{tx.bankDetails.bankName} • {tx.bankDetails.accountNumber}</span>
                          ) : (
                            tx.method || "—"
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${
                            tx.status === 'completed' || tx.status === 'approved' ? 'bg-green-100 text-green-700' :
                            tx.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {tx.status}
                          </span>
                        </td>
                        <td className={`py-4 px-6 text-right font-bold whitespace-nowrap ${
                          meta.credit ? 'text-green-600' : 'text-secondary'
                        }`}>
                          {meta.credit ? '+' : '-'}{formatNaira(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
        
      </div>
    </AppLayout>
  );
}
