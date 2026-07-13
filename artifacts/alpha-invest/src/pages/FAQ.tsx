import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";

const FAQ_ITEMS = [
  {
    q: "How does Alpha Invest work?",
    a: "You deposit Naira into your wallet via Paystack, then choose an investment plan with a disclosed daily rate and duration. Your funds accrue profit daily according to that plan's locked-in terms, and both your principal and profit are paid back to your wallet.",
  },
  {
    q: "Is my money safe?",
    a: "All deposits are processed and verified through Paystack, a licensed payment processor. We never fabricate balances or activity — every number you see reflects a real transaction. Investing always carries risk, and we disclose plan terms upfront.",
  },
  {
    q: "How do I deposit funds?",
    a: "Go to Deposit, enter an amount, and you'll be redirected to Paystack's secure checkout to pay by card, bank transfer, or USSD. Your wallet is credited automatically once payment is verified.",
  },
  {
    q: "How do withdrawals work?",
    a: "Request a withdrawal with your bank details. The amount is reserved from your wallet immediately, and our team reviews and processes the transfer to your bank account, typically within 1-3 business days.",
  },
  {
    q: "Is there a minimum withdrawal amount?",
    a: "Yes, the minimum withdrawal amount is ₦5,000.",
  },
  {
    q: "How does the referral program work?",
    a: "Share your referral link or code. When someone you referred makes their first verified deposit, you receive a 5% bonus credited to your wallet.",
  },
  {
    q: "When is daily profit credited?",
    a: "Profit is calculated and posted to your wallet once per day based on your investment's daily rate. At the end of the plan's duration, your original principal is also returned.",
  },
  {
    q: "How do I contact support?",
    a: "Visit the Contact page to send us a message, or chat with us directly on WhatsApp using the chat button in the corner of the screen.",
  },
];

export default function FAQ() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      <main className="pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-secondary tracking-tight mb-3">Frequently Asked Questions</h1>
            <p className="text-muted-foreground">Everything you need to know about investing with Alpha Invest.</p>
          </motion.div>

          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8">
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((item, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-left font-semibold text-secondary">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
