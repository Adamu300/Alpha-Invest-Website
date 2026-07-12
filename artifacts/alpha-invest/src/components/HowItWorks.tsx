import { motion } from "framer-motion";
import { PieChart, Clock, LineChart } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      title: "Tell us about your goals",
      description: "Answer a few simple questions about your financial goals, timeline, and risk tolerance.",
      icon: <PieChart className="w-6 h-6 text-white" />
    },
    {
      title: "We build your portfolio",
      description: "Our algorithms construct a globally diversified portfolio optimized specifically for you.",
      icon: <LineChart className="w-6 h-6 text-white" />
    },
    {
      title: "Set it and forget it",
      description: "Deposit funds and let us handle rebalancing, dividend reinvestment, and tax optimization.",
      icon: <Clock className="w-6 h-6 text-white" />
    }
  ];

  return (
    <section id="how-it-works" className="py-24 bg-secondary text-white clip-diagonal-reverse -mt-10 pb-32">
      <div className="container mx-auto px-4 md:px-6 pt-20">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Sophisticated investing, <br/> brutally simple process.
            </h2>
            <p className="text-lg text-white/70 mb-10 max-w-lg">
              You don't need a finance degree to build wealth. We've distilled decades of academic research into a platform that does the hard work for you.
            </p>
            
            <div className="space-y-10">
              {steps.map((step, i) => (
                <div key={i} className="flex gap-5">
                  <div className="shrink-0 relative">
                    <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 relative z-10">
                      {step.icon}
                    </div>
                    {i !== steps.length - 1 && (
                      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-0.5 h-12 bg-white/10" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                    <p className="text-white/60 text-sm leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-sm">
              <div className="bg-secondary rounded-3xl p-6 border border-white/10 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <div className="font-semibold text-sm">Portfolio Allocation</div>
                  <div className="text-xs bg-white/10 px-2 py-1 rounded-md">Growth Strategy</div>
                </div>
                
                {/* Simulated Donut Chart */}
                <div className="relative w-48 h-48 mx-auto mb-8">
                  <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="20" />
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1649FF" strokeWidth="20" strokeDasharray="251.2" strokeDashoffset="62.8" />
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#00F0FF" strokeWidth="20" strokeDasharray="251.2" strokeDashoffset="213.5" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold">100%</span>
                    <span className="text-[10px] text-white/50 uppercase tracking-widest">Invested</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-primary" />
                      <span className="text-white/80">US Stocks</span>
                    </div>
                    <span className="font-mono">75%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <span className="text-white/80">Intl Stocks</span>
                    </div>
                    <span className="font-mono">15%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-white/20" />
                      <span className="text-white/80">Bonds</span>
                    </div>
                    <span className="font-mono">10%</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating decoration */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/30 rounded-full blur-[60px]" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/20 rounded-full blur-[60px]" />
          </motion.div>
          
        </div>
      </div>
    </section>
  );
}
