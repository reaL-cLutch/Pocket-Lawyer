import { Link } from "react-router-dom";
import { Shield, FileText, Scale, ArrowRight, Lightbulb, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-accent" />
            <span className="text-xl font-bold">LegalWhisper</span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/auth">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Link to="/auth">
              <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center py-20 px-4">
        <div className="container max-w-4xl text-center space-y-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium">
            <Shield className="h-4 w-4" />
            AI-Powered Legal Simplification
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
            Legal language,{" "}
            <span className="text-accent">simplified instantly</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload contracts, leases, or terms of service and get a clear, human-readable breakdown. 
            Describe your legal situation and understand your rights in seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 text-base px-8">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-secondary/50">
        <div className="container max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-12">
            Everything you need to understand legal documents
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<FileText className="h-8 w-8 text-info" />}
              title="Document Analysis"
              description="Upload PDF, DOCX, or TXT files. Our AI extracts and simplifies every clause into plain language."
            />
            <FeatureCard
              icon={<Lightbulb className="h-8 w-8 text-accent" />}
              title="Situation Advisor"
              description="Describe your legal situation in your own words. Get a breakdown of your rights, implications, and next steps."
            />
            <FeatureCard
              icon={<AlertTriangle className="h-8 w-8 text-destructive" />}
              title="Risk Detection"
              description="Key clauses are color-coded: risks in red, obligations in amber, rights in green, and key clauses in blue."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="container max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            <Step number="1" title="Upload or Describe" description="Paste legal text, upload a document, or describe your situation." />
            <Step number="2" title="AI Analyzes" description="Our AI parses the content and identifies key elements instantly." />
            <Step number="3" title="Get Clarity" description="Receive a structured breakdown with highlighted risks and rights." />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-accent" />
            <span className="font-semibold">LegalWhisper</span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            ⚖️ LegalWhisper is not a licensed legal advisor. All outputs are for informational purposes only.
          </p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => (
  <div className="bg-card rounded-lg p-6 border shadow-sm hover:shadow-md transition-shadow animate-slide-up">
    <div className="mb-4">{icon}</div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

const Step = ({ number, title, description }: { number: string; title: string; description: string }) => (
  <div className="text-center space-y-3">
    <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground font-bold flex items-center justify-center mx-auto">
      {number}
    </div>
    <h3 className="font-semibold">{title}</h3>
    <p className="text-sm text-muted-foreground">{description}</p>
  </div>
);

export default Index;
