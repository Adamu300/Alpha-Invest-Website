import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { submitContactMessage } from "@/lib/support";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion } from "framer-motion";
import { Mail, MessageCircle, Loader2, CheckCircle2, AlertCircle, Phone } from "lucide-react";
import { WHATSAPP_LINK } from "@/lib/whatsapp";

export default function Contact() {
  const { user, profile } = useAuth();
  const [name, setName] = useState(profile?.displayName || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    setIsSubmitting(true);
    try {
      await submitContactMessage({
        uid: user?.uid ?? null,
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || "General Inquiry",
        message: message.trim(),
      });
      setSuccess(true);
      setSubject("");
      setMessage("");
    } catch (err: any) {
      setError(err.message || "Failed to send your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      <main className="pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-secondary tracking-tight mb-3">Get in Touch</h1>
            <p className="text-muted-foreground">Have a question about your account or a plan? We're here to help.</p>
          </motion.div>

          <div className="grid md:grid-cols-5 gap-8">
            <div className="md:col-span-2 space-y-4">
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 bg-white rounded-2xl border border-border p-6 shadow-sm hover:border-green-300 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-secondary">Chat on WhatsApp</p>
                  <p className="text-sm text-muted-foreground">Fastest way to reach our support team.</p>
                </div>
              </a>

              <div className="flex items-center gap-4 bg-white rounded-2xl border border-border p-6 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-secondary">Email</p>
                  <p className="text-sm text-muted-foreground">support@alphainvest.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white rounded-2xl border border-border p-6 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-secondary">Phone</p>
                  <p className="text-sm text-muted-foreground">Mon–Fri, 9am–6pm WAT</p>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="md:col-span-3 bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8"
            >
              {success ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-secondary mb-2">Message Sent</h3>
                  <p className="text-muted-foreground mb-6">Our team will get back to you shortly.</p>
                  <Button onClick={() => setSuccess(false)} variant="outline" className="rounded-xl">Send Another Message</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 rounded-xl" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-12 rounded-xl" placeholder="e.g. Withdrawal question" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} className="rounded-xl" />
                  </div>
                  <Button type="submit" disabled={isSubmitting} className="w-full h-12 rounded-xl text-base">
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Message"}
                  </Button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
