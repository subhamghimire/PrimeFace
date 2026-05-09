import Link from "next/link";
import { ArrowRight, ShieldCheck, Activity, Users } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative flex-1 flex flex-col items-center justify-center overflow-hidden px-6">
      {/* Background Gradient */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[100px] animate-pulse" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto mt-20 md:mt-32">
        <div className="inline-flex items-center space-x-2 bg-surface-2 border border-border rounded-full px-4 py-1.5 mb-8">
          <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse"></span>
          <span className="text-sm font-medium text-text-secondary">FaceCare AI v1.0 is live</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold font-heading tracking-tight mb-6 text-text-primary">
          Your face. <span className="text-accent italic">Optimized.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-text-secondary mb-10 max-w-2xl leading-relaxed">
          Upload a headshot. Get your full personalized appearance analysis, covering skin, hair, dental aesthetics, and grooming—in under 30 seconds.
        </p>

        <Link
          href="/upload"
          className="group relative inline-flex items-center justify-center bg-accent text-background px-8 py-4 rounded-full font-medium text-lg transition-all hover:bg-accent-hover hover:scale-[1.02] active:scale-[0.98]"
        >
          Start Your Analysis
          <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-16 md:mt-24">
          <FeaturePill icon={<Activity className="w-4 h-4" />} text="12+ analysis categories" />
          <FeaturePill icon={<Users className="w-4 h-4" />} text="Tailored for Male & Female" />
          <FeaturePill icon={<ShieldCheck className="w-4 h-4" />} text="100% Private, Zero Storage" />
        </div>
      </div>
    </div>
  );
}

function FeaturePill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center space-x-2 bg-surface border border-border rounded-full px-5 py-2.5 text-sm text-text-secondary">
      <span className="text-accent">{icon}</span>
      <span>{text}</span>
    </div>
  );
}
