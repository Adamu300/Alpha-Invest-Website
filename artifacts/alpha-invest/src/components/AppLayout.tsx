import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Shield, 
  LayoutDashboard, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  History, 
  UserCircle, 
  LogOut,
  ShieldCheck,
  Menu,
  Sparkles,
  Gift,
  HelpCircle,
  MessageSquare
} from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { NotificationBell } from "./NotificationBell";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, profile, isAdmin, signOutUser } = useAuth();
  const [location] = useLocation();

  const navItems = isAdmin ? [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
  ] : [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Plans", href: "/plans", icon: Sparkles },
    { label: "Deposit", href: "/deposit", icon: ArrowDownToLine },
    { label: "Withdraw", href: "/withdraw", icon: ArrowUpFromLine },
    { label: "Transactions", href: "/transactions", icon: History },
    { label: "Referrals", href: "/referrals", icon: Gift },
    { label: "Profile", href: "/profile", icon: UserCircle },
    { label: "FAQ", href: "/faq", icon: HelpCircle },
    { label: "Contact", href: "/contact", icon: MessageSquare },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-secondary text-white">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Shield className="w-5 h-5" fill="currentColor" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            Alpha<span className="text-primary">Invest</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium ${
                  isActive 
                    ? "bg-primary text-white" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="mb-4 px-4 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs text-white/50 mb-1">Signed in as</p>
            <p className="text-sm font-semibold truncate">{profile?.displayName || user?.email}</p>
            {isAdmin && (
              <div className="flex items-center gap-1 mt-1 text-xs text-accent">
                <ShieldCheck className="w-3 h-3" /> Admin
              </div>
            )}
          </div>
          {!isAdmin && <NotificationBell />}
        </div>
        <Button 
          variant="ghost" 
          className="w-full flex items-center justify-start gap-3 px-4 py-3 h-auto text-white/70 hover:text-white hover:bg-white/10 rounded-xl"
          onClick={() => signOutUser()}
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 h-screen sticky top-0 shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Nav & Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border h-16 flex items-center px-4 justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
              <Shield className="w-5 h-5" fill="currentColor" />
            </div>
            <span className="font-bold text-lg tracking-tight text-secondary">
              Alpha<span className="text-primary">Invest</span>
            </span>
          </Link>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-none">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
