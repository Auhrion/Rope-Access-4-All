import { PublicLayout } from "@/components/Layout";
import { useCities, useServices } from "@/hooks/use-public";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowRight, Building2, CheckCircle2, ShieldAlert, Wrench } from "lucide-react";

export default function Home() {
  const { data: cities } = useCities();
  const { data: services } = useServices();

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-secondary py-24 lg:py-32 overflow-hidden">
        {/* Abstract Industrial Background */}
        <div className="absolute inset-0 opacity-10">
            <div className="absolute right-0 top-0 w-[500px] h-[500px] bg-primary rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute left-0 bottom-0 w-[300px] h-[300px] bg-white rounded-full blur-[80px] -translate-x-1/2 translate-y-1/2"></div>
            {/* Grid Pattern */}
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px', opacity: 0.2 }}></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-block px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded text-xs font-bold uppercase tracking-wider mb-6">
              Certified Rope Access Solutions
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-bold text-white leading-tight mb-6">
              REACH THE <span className="text-primary">UNREACHABLE</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl">
              Professional industrial climbing and rope access services for maintenance, inspection, and installation at any height. Safe. Efficient. Certified.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#services">
                <Button className="btn-industrial h-14 px-8 text-lg bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto">
                  Our Services
                </Button>
              </a>
              <a href="#areas">
                <Button variant="outline" className="btn-industrial h-14 px-8 text-lg border-white/20 text-white hover:bg-white/10 hover:text-white w-full sm:w-auto">
                  Find Your City
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="bg-muted py-12 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4 p-6 bg-background rounded-lg border border-border/50 shadow-sm">
              <ShieldAlert className="h-10 w-10 text-primary shrink-0" />
              <div>
                <h3 className="text-lg font-bold mb-2">Safety First</h3>
                <p className="text-muted-foreground text-sm">Strict adherence to IRATA/SPRAT guidelines with comprehensive safety planning.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 bg-background rounded-lg border border-border/50 shadow-sm">
              <CheckCircle2 className="h-10 w-10 text-primary shrink-0" />
              <div>
                <h3 className="text-lg font-bold mb-2">Certified Pros</h3>
                <p className="text-muted-foreground text-sm">All technicians are fully certified, insured, and background checked.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 bg-background rounded-lg border border-border/50 shadow-sm">
              <Wrench className="h-10 w-10 text-primary shrink-0" />
              <div>
                <h3 className="text-lg font-bold mb-2">Minimal Disruption</h3>
                <p className="text-muted-foreground text-sm">Rapid deployment without heavy machinery or scaffolding delays.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-secondary mb-4">Core Competencies</h2>
            <div className="h-1 w-20 bg-primary"></div>
            <p className="mt-4 text-muted-foreground max-w-2xl">
              Specialized access solutions for complex industrial and commercial challenges.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services?.map((service) => (
              <Link key={service.id} href={`/service/${service.slug}`} className="group cursor-default"> 
              {/* Note: In a real app we might link to a generic service page, but here we link to cities from the areas section */}
                <Card className="card-industrial h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-secondary/5 rounded flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      {/* Dynamic icon mapping would happen here, using Wrench as fallback */}
                      <Wrench className="h-6 w-6 text-secondary group-hover:text-primary transition-colors" />
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{service.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-relaxed">{service.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {/* Loading Skeleton */}
            {!services && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 bg-muted animate-pulse rounded-lg"></div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section id="areas" className="py-24 bg-secondary text-secondary-foreground relative overflow-hidden">
        {/* Background Graphic */}
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
            <Building2 size={400} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="mb-12">
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">Service Areas</h2>
            <p className="text-gray-400">Find specialized teams in your region.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cities?.map((city) => (
              <div key={city.id} className="space-y-2">
                <h3 className="font-bold text-primary uppercase tracking-wide border-b border-white/10 pb-2 mb-4">{city.name}, {city.region}</h3>
                <ul className="space-y-1">
                  {services?.map((service) => (
                    <li key={service.id}>
                      <Link 
                        href={`/${city.slug}/${service.slug}`} 
                        className="text-sm text-gray-400 hover:text-white hover:pl-2 transition-all flex items-center gap-2 py-1"
                      >
                        <ArrowRight className="h-3 w-3 text-primary opacity-0 group-hover:opacity-100" />
                        {service.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {!cities && <div className="text-gray-500">Loading cities...</div>}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
