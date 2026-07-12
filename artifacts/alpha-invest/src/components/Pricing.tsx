import { motion } from "framer-motion";
import { Check, Zap, Target, Star, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pricing() {
  const plans = [
    {
      name: "Starter",
      description: "Perfect for those just beginning their investment journey.",
      price: "$0",
      priceDetail: "management fee up to $10k",
      icon: <Target className="w-6 h-6 text-blue-500" />,
      features: [
        "Automated portfolio rebalancing",
        "Fractional shares trading",
        "Basic tax-loss harvesting",
        "Dividend reinvestment",
        "Standard email support"
      ],
      cta: "Start for free",
      popular: false,
    },
    {
      name: "Premium",
      description: "Advanced tools and lower fees for serious wealth building.",
      price: "0.25%",
      priceDetail: "annual management fee",
      icon: <Star className="w-6 h-6 text-primary" />,
      features: [
        "Everything in Starter",
        "Advanced tax-loss harvesting",
        "Custom portfolio allocation",
        "Smart beta strategies",
        "Priority 24/7 support",
        "Financial planning tools"
      ],
      cta: "Get Premium",
      popular: true,
    },
    {
      name: "VIP",
      description: "Dedicated advisors and exclusive access for high net worth.",
      price: "0.15%",
      priceDetail: "for balances over $1M",
      icon: <Crown className="w-6 h-6 text-amber-500" />,
      features: [
        "Everything in Premium",
        "Dedicated wealth advisor",
        "Alternative investments access",
        "Estate planning integration",
        "Private events & insights",
        "Margin lending at lower rates"
      ],
      cta: "Contact VIP Team",
      popular: false,
    }
  ];

  return (
    <section id="plans" className="py-24 bg-gray-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-secondary mb-6">
            Transparent pricing. <br className="hidden md:block"/> No hidden fees.
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose the plan that fits your financial goals. We make money when you make money, which is why our fees are clear from day one.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative bg-white rounded-3xl p-8 border ${plan.popular ? 'border-primary shadow-xl shadow-primary/10' : 'border-border shadow-lg'} flex flex-col`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                  <Zap className="w-3 h-3 fill-current" /> Most Popular
                </div>
              )}
              
              <div className="mb-6">
                <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mb-4">
                  {plan.icon}
                </div>
                <h3 className="text-2xl font-bold text-secondary mb-2">{plan.name}</h3>
                <p className="text-sm text-muted-foreground h-10">{plan.description}</p>
              </div>
              
              <div className="mb-8 pb-8 border-b border-border">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-secondary">{plan.price}</span>
                </div>
                <p className="text-sm font-medium text-muted-foreground mt-1">{plan.priceDetail}</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="mt-0.5 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-green-600 stroke-[3]" />
                    </div>
                    <span className="text-sm font-medium text-secondary">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button 
                size="lg" 
                variant={plan.popular ? "default" : "outline"} 
                className={`w-full rounded-full h-12 ${plan.popular ? 'shadow-md shadow-primary/20' : ''}`}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
