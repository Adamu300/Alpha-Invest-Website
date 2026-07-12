import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, UserCircle } from "lucide-react";
import { format } from "date-fns";

export default function Profile() {
  const { profile, updateUserProfile } = useAuth();
  
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || "");
      setPhone(profile.phone || "");
      setAddress(profile.address || "");
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSaved(false);
    
    try {
      await updateUserProfile({
        displayName,
        phone: phone || undefined,
        address: address || undefined
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to update profile", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!profile) return null;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        
        <header>
          <h1 className="text-3xl font-bold text-secondary">Profile Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your personal information and account details.</p>
        </header>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm">
          <div className="flex items-center gap-6 mb-8 pb-8 border-b border-border">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
              {profile.displayName ? profile.displayName.charAt(0).toUpperCase() : <UserCircle className="w-10 h-10" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-secondary">{profile.displayName}</h2>
              <p className="text-muted-foreground">{profile.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                  Role: {profile.role}
                </span>
                <span className="text-xs text-muted-foreground">
                  Member since {format(profile.createdAt, "MMM yyyy")}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground">Email Address (Read-only)</Label>
              <Input 
                id="email" 
                value={profile.email} 
                disabled 
                className="bg-gray-50 text-gray-500 h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input 
                id="phone" 
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input 
                id="address" 
                placeholder="123 Main St, City, Country"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-12"
              />
            </div>

            <div className="pt-4 flex items-center gap-4">
              <Button type="submit" className="h-12 px-8 rounded-xl" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                Save Changes
              </Button>
              
              {saved && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center text-sm font-medium text-green-600"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Saved successfully
                </motion.span>
              )}
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}