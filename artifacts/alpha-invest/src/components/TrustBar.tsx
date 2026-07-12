import { motion } from "framer-motion";

export function TrustBar() {
  const logos = [
    "Forbes", "Bloomberg", "TechCrunch", "Wall Street Journal", "Financial Times"
  ];

  return (
    <section className="py-10 bg-white border-y border-border">
      <div className="container mx-auto px-4 md:px-6">
        <p className="text-center text-sm font-bold tracking-wider text-muted-foreground uppercase mb-8">
          Featured In & Trusted By
        </p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale">
          {logos.map((logo, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-xl md:text-2xl font-black tracking-tighter text-secondary"
            >
              {logo}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
