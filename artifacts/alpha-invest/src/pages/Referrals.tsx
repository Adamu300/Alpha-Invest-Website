import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useReferralStats, referralShareLink } from "@/lib/referrals";
import { formatNaira } from "@/lib/currency";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Users, Copy, Check, Gift, Share2 } from "lucide-react";

export default function Referrals() {
  const { profile } = useAuth();
  const { referredCount, loading } = useReferralStats(profile?.uid);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!profile) return null;

  const shareLink = referralShareLink(profile);

  const copy = async (text: string, which: "code" | "link") => {
    await navigator.clipboard.writeText(text);
    if (which === "code") {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-secondary">Refer & Earn</h1>
          <p className="text-muted-foreground mt-1">
            Invite friends to Alpha Invest. When they make their first verified deposit, you earn a 5% bonus credited straight to your wallet.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Friends Referred</p>
              <h3 className="text-3xl font-bold text-secondary">{loading ? "—" : referredCount}</h3>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
              <Gift className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Referral Earnings</p>
              <h3 className="text-3xl font-bold text-secondary">{formatNaira(profile.referralEarnings)}</h3>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8 space-y-6"
        >
          <div>
            <p className="text-sm font-semibold text-secondary mb-2">Your Referral Code</p>
            <div className="flex gap-2">
              <div className="flex-1 h-12 flex items-center px-4 bg-gray-50 rounded-xl font-mono font-bold text-secondary">
                {profile.referralCode}
              </div>
              <Button onClick={() => copy(profile.referralCode, "code")} variant="outline" className="rounded-xl h-12 w-12 p-0 shrink-0">
                {copiedCode ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-secondary mb-2">Share Link</p>
            <div className="flex gap-2">
              <div className="flex-1 h-12 flex items-center px-4 bg-gray-50 rounded-xl text-sm text-muted-foreground truncate">
                {shareLink}
              </div>
              <Button onClick={() => copy(shareLink, "link")} variant="outline" className="rounded-xl h-12 w-12 p-0 shrink-0">
                {copiedLink ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div className="p-4 bg-primary/5 rounded-2xl text-sm text-secondary">
            Bonuses are only paid after a referred friend's deposit is verified by Paystack — never estimated or advanced in advance.
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
