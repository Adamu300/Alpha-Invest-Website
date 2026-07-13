import { Shield } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-secondary text-white/60 py-16 border-t border-white/10">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6 text-white inline-flex">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="w-4 h-4" fill="currentColor" />
              </div>
              <span className="font-bold text-lg tracking-tight">
                Alpha<span className="text-primary">Invest</span>
              </span>
            </Link>
            <p className="text-sm max-w-xs mb-6 leading-relaxed">
              Making sophisticated wealth management accessible to everyone through technology and expert financial design.
            </p>
            <div className="text-sm font-medium text-white/80">
              <p>support@alphainvest.com</p>
              <p className="mt-1">1-800-ALPHA-99</p>
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Product</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Investments</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Retirement</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Tax Optimization</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Legal</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Disclosures</a></li>
              <li><a href="#" className="hover:text-white transition-colors">ADV Part 2</a></li>
            </ul>
          </div>
          
        </div>
        
        <div className="pt-8 border-t border-white/10 text-xs leading-relaxed max-w-5xl">
          <p className="mb-4">
            Investing involves risk, including possible loss of principal. Past performance does not guarantee future results. 
            Alpha Invest LLC is an SEC registered investment adviser. Information presented is for educational purposes only and 
            does not intend to make an offer or solicitation for the sale or purchase of any specific securities, investments, or investment strategies.
          </p>
          <p>
            © {new Date().getFullYear()} Alpha Invest LLC. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
