/**
 * WhatsApp click-to-chat link. No API/business account is required — this
 * opens a normal WhatsApp chat with a prefilled message. Configure the
 * destination number via VITE_WHATSAPP_NUMBER (E.164 digits only, no "+"),
 * e.g. "2348012345678". Falls back to a placeholder if unset so the button
 * still renders during development.
 */
const RAW_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || "";
const DEFAULT_MESSAGE = "Hi Alpha Invest, I need help with my account.";

export const WHATSAPP_NUMBER = RAW_NUMBER.replace(/[^0-9]/g, "");

export const WHATSAPP_LINK = WHATSAPP_NUMBER
  ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`
  : "";
