import { Link, useLocation } from "wouter";
import { HardHat, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col">
      {/* Industrial Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-secondary text-secondary-foreground shadow-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary p-1.5 rounded-sm group-hover:bg-primary/90 transition-colors">
              <HardHat className="h-6 w-6 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tighter uppercase">
              Access<span className="text-primary">Pro</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className={cn("text-sm font-medium hover:text-primary transition-colors uppercase tracking-wider", location === "/" && "text-primary")}>
              Home
            </Link>
            <Link href="/#services" className="text-sm font-medium hover:text-primary transition-colors uppercase tracking-wider">
              Services
            </Link>
            <Link href="/#areas" className="text-sm font-medium hover:text-primary transition-colors uppercase tracking-wider">
              Service Areas
            </Link>
            <Link href="/admin/login">
              <Button variant="outline" size="sm" className="border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground uppercase font-bold text-xs tracking-widest">
                Partner Login
              </Button>
            </Link>
          </nav>

          {/* Mobile Toggle */}
          <button 
            className="md:hidden p-2 hover:bg-white/10 rounded"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-secondary p-4 space-y-4">
            <Link href="/" className="block py-2 text-sm font-medium hover:text-primary uppercase" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link href="/#services" className="block py-2 text-sm font-medium hover:text-primary uppercase" onClick={() => setMobileMenuOpen(false)}>Services</Link>
            <Link href="/#areas" className="block py-2 text-sm font-medium hover:text-primary uppercase" onClick={() => setMobileMenuOpen(false)}>Areas</Link>
            <Link href="/admin/login" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full mt-4 bg-primary text-primary-foreground">Partner Login</Button>
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-secondary text-secondary-foreground py-12 border-t-4 border-primary">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <HardHat className="h-6 w-6 text-primary" />
              <span className="font-display font-bold text-xl tracking-tighter uppercase">
                Access<span className="text-primary">Pro</span>
              </span>
            </div>
            <p className="text-muted-foreground text-sm max-w-sm">
              Connecting commercial and industrial clients with certified rope access professionals nationwide. Safety, efficiency, and excellence in every ascent.
            </p>
          </div>
          
          <div>
            <h4 className="font-display font-bold uppercase text-primary mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/#services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link href="/#areas" className="hover:text-white transition-colors">Service Areas</Link></li>
              <li><Link href="/admin/login" className="hover:text-white transition-colors">Contractor Portal</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display font-bold uppercase text-primary mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Emergency: (800) 555-0199</li>
              <li>Support: support@accesspro.com</li>
              <li>HQ: 123 Industrial Dr, Sector 7</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} AccessPro. All rights reserved. Industrial Grade Access Solutions.
        </div>
      </footer>
    </div>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/leads", label: "Leads" },
    { href: "/admin/contractors", label: "Contractors" },
    { href: "/admin/assignments", label: "Assignments" },
  ];

  return (
    <div className="min-h-screen bg-muted/30 font-sans flex">
      {/* Sidebar */}
      <aside className="w-64 bg-secondary text-secondary-foreground flex-shrink-0 hidden lg:flex flex-col border-r border-white/10">
        <div className="h-16 flex items-center px-6 border-b border-white/10 bg-secondary/50">
           <HardHat className="h-6 w-6 text-primary mr-2" />
           <span className="font-display font-bold text-lg uppercase tracking-wider">Admin<span className="text-primary">Panel</span></span>
        </div>
        <nav className="p-4 space-y-1 flex-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "px-4 py-3 rounded-md text-sm font-medium transition-colors cursor-pointer mb-1",
                location === item.href 
                  ? "bg-primary text-white shadow-md shadow-primary/20" 
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}>
                {item.label}
              </div>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="text-xs text-muted-foreground">v1.0.0 Stable</div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-background border-b flex items-center justify-between px-6 sticky top-0 z-30">
          <h1 className="text-xl font-display font-bold text-foreground uppercase tracking-tight">
            {navItems.find(i => i.href === location)?.label || "Dashboard"}
          </h1>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-xs uppercase font-bold text-muted-foreground">View Site</Button>
            </Link>
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              A
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
