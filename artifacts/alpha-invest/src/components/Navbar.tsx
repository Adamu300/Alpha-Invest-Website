import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, ChevronRight, LogOut, LayoutDashboard } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

export function Navbar() {
  const { user, signOutUser, isAdmin } = useAuth();

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border"
    >
      <div className="container mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <Shield className="w-6 h-6" fill="currentColor" />
          </div>
          <span className="font-bold text-xl tracking-tight text-secondary">
            Alpha<span className="text-primary">Invest</span>
          </span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-muted-foreground">
          {!user && (
            <>
              <a href="/#how-it-works" className="hover:text-secondary transition-colors">How it Works</a>
              <a href="/#plans" className="hover:text-secondary transition-colors">Plans</a>
              <a href="/#testimonials" className="hover:text-secondary transition-colors">Stories</a>
              <Link href="/faq" className="hover:text-secondary transition-colors">FAQ</Link>
              <Link href="/contact" className="hover:text-secondary transition-colors">Contact</Link>
            </>
          )}
        </nav>
        
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link href={isAdmin ? "/admin" : "/dashboard"}>
                <Button variant="ghost" className="hidden sm:flex items-center gap-2 font-semibold">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
              <Button onClick={() => signOutUser()} variant="outline" className="rounded-full shadow-sm group">
                Sign Out
                <LogOut className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors hidden sm:block">
                Sign In
              </Link>
              <Link href="/register">
                <Button className="rounded-full shadow-lg shadow-primary/20 group">
                  Get Started
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}
