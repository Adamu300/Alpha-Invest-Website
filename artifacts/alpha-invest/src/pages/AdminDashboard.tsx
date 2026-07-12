import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { motion } from "framer-motion";
import { Users, DollarSign, Activity, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AdminDashboard() {
  const { profile } = useAuth();

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold text-secondary">Admin Portal</h1>
            <p className="text-muted-foreground mt-1">Platform overview and user management.</p>
          </motion.div>
        </header>

        <Alert className="bg-primary/5 border-primary/20 text-primary">
          <AlertCircle className="h-4 w-4 text-primary" />
          <AlertDescription>
            You are logged in as an administrator. Actions taken here affect the entire platform.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <h3 className="text-3xl font-bold text-secondary">1,248</h3>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
              <DollarSign className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Assets Under Management</p>
              <h3 className="text-3xl font-bold text-secondary">$42.5M</h3>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.3 }}
            className="bg-white rounded-3xl p-6 border border-border shadow-sm flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Activity className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Withdrawals</p>
              <h3 className="text-3xl font-bold text-secondary">24</h3>
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl border border-border overflow-hidden shadow-sm p-8 text-center"
        >
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
            <Activity className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-secondary mb-2">Platform Administration</h2>
          <p className="text-muted-foreground max-w-lg mx-auto mb-8">
            The full admin dashboard API is not yet connected. For now, you can view this placeholder overview screen.
          </p>
          <Button variant="outline" className="rounded-xl h-12 px-8">
            View System Logs
          </Button>
        </motion.div>
        
      </div>
    </AppLayout>
  );
}