import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import {
  usePendingWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  useAllDeposits,
  useAllUsers,
  setUserRole,
} from "@/lib/admin";
import { useInvestmentPlans, savePlanOverride } from "@/lib/plans";
import { useContactMessages, markContactMessageResolved } from "@/lib/support";
import { runAccrualNow } from "@/lib/apiClient";
import { formatNaira } from "@/lib/currency";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import {
  Users,
  Wallet,
  Activity,
  AlertCircle,
  Check,
  X,
  Loader2,
  RefreshCw,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { format } from "date-fns";
import type { InvestmentPlan } from "@/lib/types";

export default function AdminDashboard() {
  const { profile } = useAuth();
  const { withdrawals, loading: withdrawalsLoading } = usePendingWithdrawals();
  const { deposits, loading: depositsLoading } = useAllDeposits();
  const { users, loading: usersLoading } = useAllUsers();
  const { plans, loading: plansLoading } = useInvestmentPlans();
  const { messages, loading: messagesLoading } = useContactMessages();

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [accrualRunning, setAccrualRunning] = useState(false);
  const [accrualResult, setAccrualResult] = useState("");
  const [editingPlan, setEditingPlan] = useState<InvestmentPlan | null>(null);
  const [planForm, setPlanForm] = useState({ minAmount: "", maxAmount: "", dailyRatePercent: "", durationDays: "", description: "" });
  const [savingPlan, setSavingPlan] = useState(false);

  const totalDepositVolume = deposits
    .filter((d) => d.status === "completed")
    .reduce((sum, d) => sum + d.amount, 0);

  const handleApprove = async (id: string, uid: string, amount: number) => {
    setProcessingId(id);
    try {
      await approveWithdrawal(id, uid, amount);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string, uid: string, amount: number) => {
    setProcessingId(id);
    try {
      await rejectWithdrawal(id, uid, amount);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRunAccrual = async () => {
    setAccrualRunning(true);
    setAccrualResult("");
    try {
      const result = await runAccrualNow();
      setAccrualResult(`Accrued ${result.investmentsAccrued} investment(s).`);
    } catch (err: any) {
      setAccrualResult(err.message || "Accrual run failed.");
    } finally {
      setAccrualRunning(false);
    }
  };

  const openEditPlan = (plan: InvestmentPlan) => {
    setEditingPlan(plan);
    setPlanForm({
      minAmount: plan.minAmount.toString(),
      maxAmount: plan.maxAmount === null ? "" : plan.maxAmount.toString(),
      dailyRatePercent: plan.dailyRatePercent.toString(),
      durationDays: plan.durationDays.toString(),
      description: plan.description,
    });
  };

  const handleSavePlan = async () => {
    if (!editingPlan) return;
    setSavingPlan(true);
    try {
      await savePlanOverride(editingPlan.id, {
        minAmount: parseFloat(planForm.minAmount),
        maxAmount: planForm.maxAmount === "" ? null : parseFloat(planForm.maxAmount),
        dailyRatePercent: parseFloat(planForm.dailyRatePercent),
        durationDays: parseInt(planForm.durationDays, 10),
        description: planForm.description,
      });
      setEditingPlan(null);
    } finally {
      setSavingPlan(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold text-secondary">Admin Portal</h1>
            <p className="text-muted-foreground mt-1">Platform overview and management.</p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <h3 className="text-3xl font-bold text-secondary">{usersLoading ? "—" : users.length}</h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
              <Wallet className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Verified Deposit Volume</p>
              <h3 className="text-2xl font-bold text-secondary">{depositsLoading ? "—" : formatNaira(totalDepositVolume)}</h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Activity className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Withdrawals</p>
              <h3 className="text-3xl font-bold text-secondary">{withdrawalsLoading ? "—" : withdrawals.length}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-border shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-secondary">Daily Profit Accrual</p>
            <p className="text-sm text-muted-foreground">Idempotent — safe to run more than once. Also runs automatically every day.</p>
          </div>
          <div className="flex items-center gap-3">
            {accrualResult && <span className="text-sm text-muted-foreground">{accrualResult}</span>}
            <Button onClick={handleRunAccrual} disabled={accrualRunning} className="rounded-xl">
              {accrualRunning ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              Run Accrual Now
            </Button>
          </div>
        </div>

        <Tabs defaultValue="withdrawals">
          <TabsList>
            <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
            <TabsTrigger value="deposits">Deposits</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="plans">Plans</TabsTrigger>
            <TabsTrigger value="support">Support</TabsTrigger>
          </TabsList>

          <TabsContent value="withdrawals">
            <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden mt-4">
              {withdrawalsLoading ? (
                <div className="p-12 text-center text-muted-foreground">Loading...</div>
              ) : withdrawals.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">No pending withdrawals.</div>
              ) : (
                <div className="divide-y divide-border">
                  {withdrawals.map((tx) => (
                    <div key={tx.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-secondary">{formatNaira(tx.amount)}</p>
                        <p className="text-sm text-muted-foreground">
                          {tx.bankDetails ? `${tx.bankDetails.bankName} • ${tx.bankDetails.accountNumber} • ${tx.bankDetails.accountName}` : "No bank details"}
                        </p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          Requested {format(tx.createdAt, "MMM d, yyyy h:mm a")} • uid: {tx.uid}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-lg text-red-600 border-red-200 hover:bg-red-50"
                          disabled={processingId === tx.id}
                          onClick={() => handleReject(tx.id, tx.uid, tx.amount)}
                        >
                          <X className="w-4 h-4 mr-1" /> Reject
                        </Button>
                        <Button
                          size="sm"
                          className="rounded-lg"
                          disabled={processingId === tx.id}
                          onClick={() => handleApprove(tx.id, tx.uid, tx.amount)}
                        >
                          <Check className="w-4 h-4 mr-1" /> Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="deposits">
            <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden mt-4">
              {depositsLoading ? (
                <div className="p-12 text-center text-muted-foreground">Loading...</div>
              ) : deposits.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">No deposits yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50/50 border-b border-border text-sm text-secondary">
                        <th className="py-3 px-5 font-semibold">Amount</th>
                        <th className="py-3 px-5 font-semibold">Status</th>
                        <th className="py-3 px-5 font-semibold">Reference</th>
                        <th className="py-3 px-5 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {deposits.map((d) => (
                        <tr key={d.id}>
                          <td className="py-3 px-5 font-semibold text-secondary">{formatNaira(d.amount)}</td>
                          <td className="py-3 px-5">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${
                              d.status === "completed" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                            }`}>{d.status}</span>
                          </td>
                          <td className="py-3 px-5 text-sm text-muted-foreground">{d.reference || "—"}</td>
                          <td className="py-3 px-5 text-sm text-muted-foreground">{format(d.createdAt, "MMM d, yyyy h:mm a")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="users">
            <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden mt-4">
              {usersLoading ? (
                <div className="p-12 text-center text-muted-foreground">Loading...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50/50 border-b border-border text-sm text-secondary">
                        <th className="py-3 px-5 font-semibold">Name</th>
                        <th className="py-3 px-5 font-semibold">Email</th>
                        <th className="py-3 px-5 font-semibold">Wallet</th>
                        <th className="py-3 px-5 font-semibold">Role</th>
                        <th className="py-3 px-5 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {users.map((u) => (
                        <tr key={u.uid}>
                          <td className="py-3 px-5 font-medium text-secondary">{u.displayName}</td>
                          <td className="py-3 px-5 text-sm text-muted-foreground">{u.email}</td>
                          <td className="py-3 px-5 text-sm font-semibold text-secondary">{formatNaira(u.walletBalance)}</td>
                          <td className="py-3 px-5">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${u.role === "admin" ? "bg-accent/20 text-accent" : "bg-gray-100 text-gray-600"}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right">
                            {u.uid !== profile?.uid && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-lg"
                                onClick={() => setUserRole(u.uid, u.role === "admin" ? "user" : "admin")}
                              >
                                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                                {u.role === "admin" ? "Revoke Admin" : "Make Admin"}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="plans">
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {plansLoading ? (
                <div className="p-12 text-center text-muted-foreground col-span-2">Loading...</div>
              ) : (
                plans.map((plan) => (
                  <div key={plan.id} className="bg-white rounded-2xl border border-border p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-bold text-secondary">{plan.name}</p>
                      <Button size="sm" variant="outline" className="rounded-lg" onClick={() => openEditPlan(plan)}>Edit</Button>
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p>Daily Rate: <span className="font-semibold text-secondary">{plan.dailyRatePercent}%</span></p>
                      <p>Duration: <span className="font-semibold text-secondary">{plan.durationDays} days</span></p>
                      <p>Range: <span className="font-semibold text-secondary">{formatNaira(plan.minAmount)} – {plan.maxAmount ? formatNaira(plan.maxAmount) : "No limit"}</span></p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Editing a plan only affects new investments — existing investors keep the terms they signed up under.
            </p>
          </TabsContent>

          <TabsContent value="support">
            <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden mt-4">
              {messagesLoading ? (
                <div className="p-12 text-center text-muted-foreground">Loading...</div>
              ) : messages.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">No messages yet.</div>
              ) : (
                <div className="divide-y divide-border">
                  {messages.map((m) => (
                    <div key={m.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1 min-w-[200px]">
                        <div className="flex items-center gap-2 mb-1">
                          <MessageSquare className="w-4 h-4 text-primary" />
                          <p className="font-semibold text-secondary">{m.subject}</p>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${m.status === "open" ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"}`}>
                            {m.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{m.name} • {m.email}</p>
                        <p className="text-sm text-secondary mt-2">{m.message}</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">{format(m.createdAt, "MMM d, yyyy h:mm a")}</p>
                      </div>
                      {m.status === "open" && (
                        <Button size="sm" variant="outline" className="rounded-lg" onClick={() => markContactMessageResolved(m.id)}>
                          Mark Resolved
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!editingPlan} onOpenChange={(open) => !open && setEditingPlan(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Edit {editingPlan?.name} Plan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Amount (₦)</Label>
                <Input type="number" value={planForm.minAmount} onChange={(e) => setPlanForm((p) => ({ ...p, minAmount: e.target.value }))} className="rounded-xl h-11" />
              </div>
              <div className="space-y-2">
                <Label>Max Amount (₦, blank = none)</Label>
                <Input type="number" value={planForm.maxAmount} onChange={(e) => setPlanForm((p) => ({ ...p, maxAmount: e.target.value }))} className="rounded-xl h-11" />
              </div>
              <div className="space-y-2">
                <Label>Daily Rate (%)</Label>
                <Input type="number" step="0.1" value={planForm.dailyRatePercent} onChange={(e) => setPlanForm((p) => ({ ...p, dailyRatePercent: e.target.value }))} className="rounded-xl h-11" />
              </div>
              <div className="space-y-2">
                <Label>Duration (days)</Label>
                <Input type="number" value={planForm.durationDays} onChange={(e) => setPlanForm((p) => ({ ...p, durationDays: e.target.value }))} className="rounded-xl h-11" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={planForm.description} onChange={(e) => setPlanForm((p) => ({ ...p, description: e.target.value }))} className="rounded-xl h-11" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPlan(null)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSavePlan} disabled={savingPlan} className="rounded-xl">
              {savingPlan ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
