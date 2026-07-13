import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { WHATSAPP_LINK } from "@/lib/whatsapp";

/** Floating click-to-chat button shown on every page. Hidden if no number is configured. */
export function WhatsAppButton() {
  if (!WHATSAPP_LINK) return null;

  return (
    <motion.a
      href={WHATSAPP_LINK}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5 }}
      whileHover={{ scale: 1.08 }}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center shadow-xl shadow-green-500/30"
      aria-label="Chat with us on WhatsApp"
    >
      <MessageCircle className="w-7 h-7" fill="currentColor" />
    </motion.a>
  );
}
