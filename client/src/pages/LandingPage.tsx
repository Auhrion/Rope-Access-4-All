import { useParams } from "wouter";
import { useLandingPage } from "@/hooks/use-public";
import { PublicLayout } from "@/components/Layout";
import { LeadForm } from "@/components/LeadForm";
import { Loader2, Check, ShieldCheck, HardHat, Award } from "lucide-react";

export default function LandingPage() {
  const params = useParams();
  const citySlug = params.citySlug || "";
  const serviceSlug = params.serviceSlug || "";

  const { data: page, isLoading, error } = useLandingPage(citySlug, serviceSlug);

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PublicLayout>
    );
  }

  if (error || !page) {
    return (
      <PublicLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-3xl font-display font-bold text-secondary mb-4">Page Not Found</h1>
          <p className="text-muted-foreground mb-8">The service area you are looking for might not be available yet.</p>
          <a href="/" className="text-primary font-bold hover:underline">Return Home</a>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-secondary text-white py-16 lg:py-24 relative overflow-hidden">
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/95 to-secondary/50 z-0"></div>
        {/* Background Image Placeholder */}
        <div 
            className="absolute inset-0 z-[-1] opacity-40 bg-cover bg-center" 
            style={{ 
                backgroundImage: page.city.imageUrl ? `url(${page.city.imageUrl})` : undefined,
                backgroundColor: '#1a202c' // Fallback color
            }}
        ></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary text-secondary font-bold text-xs uppercase rounded mb-6">
                <ShieldCheck className="w-4 h-4" />
                Licensed in {page.city.name}
              </div>
              <h1 className="text-4xl lg:text-6xl font-display font-bold leading-tight mb-6">
                {page.headline}
              </h1>
              <p className="text-xl text-gray-300 mb-8 font-light">
                {page.subheadline}
              </p>
              
              <ul className="space-y-4 mb-8">
                {page.heroBullets?.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="mt-1 bg-primary/20 p-1 rounded-full">
                        <Check className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-lg">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:pl-12">
              <LeadForm landingPageId={page.id} serviceName={page.service.name} />
            </div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 prose prose-lg prose-slate max-w-none">
              <h2 className="font-display text-3xl font-bold uppercase text-secondary">
                Professional {page.service.name} in {page.city.name}
              </h2>
              <div className="h-1 w-20 bg-primary mb-8 mt-2"></div>
              
              {/* Render HTML content safely - in a real app use a sanitizer */}
              <div dangerouslySetInnerHTML={{ __html: page.contentBody || "" }} />

              {!page.contentBody && (
                <div className="space-y-6 text-muted-foreground">
                  <p>
                    When it comes to {page.service.name.toLowerCase()} in {page.city.name}, access is often the biggest challenge. 
                    Traditional methods like scaffolding or cherry pickers can be expensive, disruptive, and sometimes impossible depending on the building's architecture.
                  </p>
                  <p>
                    Our rope access technicians provide a superior alternative. By using industrial abseiling techniques derived from climbing and caving, 
                    we can reach difficult areas quickly and safely, with minimal impact on your daily operations.
                  </p>
                  <h3 className="text-xl font-bold text-foreground mt-8 mb-4">Why Choose Rope Access?</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Cost-Effective:</strong> Fewer personnel and less equipment means lower costs.</li>
                    <li><strong>Fast Setup:</strong> We can often be rigging and working within an hour of arrival.</li>
                    <li><strong>Minimal Footprint:</strong> No bulky machinery blocking entrances or roads.</li>
                    <li><strong>Versatile:</strong> Ideal for confined spaces, high-rises, and complex structures.</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-8">
              <div className="bg-muted p-8 rounded-lg border border-border">
                <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2">
                  <Award className="text-primary" />
                  Why Hire Us?
                </h3>
                <ul className="space-y-4">
                  <li className="flex gap-3">
                    <div className="bg-background p-2 rounded shadow-sm">
                      <HardHat className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Certified Techs</h4>
                      <p className="text-xs text-muted-foreground">All staff SPRAT/IRATA certified.</p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <div className="bg-background p-2 rounded shadow-sm">
                      <ShieldCheck className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Fully Insured</h4>
                      <p className="text-xs text-muted-foreground">$5M Liability Coverage.</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="bg-secondary text-secondary-foreground p-8 rounded-lg">
                <h3 className="font-display font-bold text-xl mb-2 text-primary">Service Area</h3>
                <p className="mb-4 text-sm text-gray-400">Proudly serving {page.city.name} and surrounding regions.</p>
                {/* Placeholder Map */}
                <div className="bg-white/10 w-full h-48 rounded flex items-center justify-center text-xs text-gray-500 uppercase tracking-widest font-bold">
                  Map View
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
