import { motion } from "framer-motion";
import { Star } from "lucide-react";

export function Testimonials() {
  const testimonials = [
    {
      quote: "I always thought investing was just for rich people. Alpha Invest made it accessible and frankly, effortless. My money is finally working for me.",
      author: "Sarah J.",
      role: "Teacher",
      initials: "SJ",
      color: "bg-blue-100 text-blue-700"
    },
    {
      quote: "Switched from a traditional broker and immediately saw the difference in fees. The tax-loss harvesting alone has paid for the service.",
      author: "Michael T.",
      role: "Software Engineer",
      initials: "MT",
      color: "bg-purple-100 text-purple-700"
    },
    {
      quote: "The interface is beautiful and the transparency is refreshing. I can see exactly what I'm invested in and why.",
      author: "David L.",
      role: "Small Business Owner",
      initials: "DL",
      color: "bg-amber-100 text-amber-700"
    }
  ];

  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-secondary mb-6">
            Trusted by over 100,000 investors.
          </h2>
          <p className="text-lg text-muted-foreground">
            Don't just take our word for it. Hear from the people who are building their financial future with Alpha Invest.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-gray-50 rounded-3xl p-8 border border-border"
            >
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-secondary font-medium leading-relaxed mb-8 h-24">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${t.color}`}>
                  {t.initials}
                </div>
                <div>
                  <h4 className="font-bold text-secondary">{t.author}</h4>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
