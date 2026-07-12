import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, ShieldCheck, Lock, Activity } from "lucide-react";

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-accent/5 blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Text Content */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Over $2 Billion in Assets Managed
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold text-secondary leading-[1.1] mb-6">
              Grow Your Wealth with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Alpha Invest</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-lg">
              Institutional-grade investing, simplified for everyday people. We build and manage your portfolio so you can focus on your life, not the markets.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/register">
                <Button size="lg" className="rounded-full h-14 px-8 text-base shadow-xl shadow-primary/25 group w-full sm:w-auto">
                  Get Started Now
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-base bg-white w-full sm:w-auto">
                View Performance
              </Button>
            </div>
            
            <div className="mt-10 flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                Bank-level Security
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                SIPC Protected
              </div>
            </div>
          </motion.div>
          
          {/* Visual Content */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative lg:h-[600px] flex items-center justify-center"
          >
            {/* Main App Mockup Card */}
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-border p-6 z-20">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Total Balance</p>
                  <h3 className="text-4xl font-bold text-secondary">$142,850.00</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" /> +12.4% All time
                  </span>
                  <span className="text-xs text-muted-foreground">Auto-investing ON</span>
                </div>
                
                {/* Abstract Chart */}
                <div className="h-32 w-full flex items-end gap-2">
                  {[40, 55, 45, 60, 50, 75, 65, 85, 80, 100].map((h, i) => (
                    <motion.div 
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.5, delay: 0.4 + (i * 0.05) }}
                      className="flex-1 bg-primary/20 rounded-t-sm relative overflow-hidden group"
                    >
                      <div className="absolute bottom-0 w-full bg-primary transition-all duration-300 group-hover:opacity-80" style={{ height: '100%' }} />
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-gray-50 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-secondary">Tech Vanguard Fund</p>
                    <p className="text-xs font-medium text-muted-foreground">+4.2% this month</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-gray-50 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-secondary">Safe Haven Bonds</p>
                    <p className="text-xs font-medium text-muted-foreground">+0.8% this month</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -right-6 top-20 bg-white p-4 rounded-2xl shadow-xl border border-border z-30"
            >
              <p className="text-xs font-bold text-muted-foreground mb-1">Dividend Paid</p>
              <p className="text-lg font-bold text-green-600">+$450.25</p>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 15, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -left-8 bottom-32 bg-secondary text-white p-4 rounded-2xl shadow-xl z-30"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs text-white/70">Portfolio Health</p>
                  <p className="text-sm font-bold">Excellent</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
          
        </div>
      </div>
    </section>
  );
}
