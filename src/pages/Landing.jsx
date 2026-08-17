import { Link } from 'react-router-dom';
import { Shield, Navigation, AlertTriangle, BarChart3, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GlassCard from '@/components/GlassCard';
import Scene3DGlobe from '@/components/Scene3DGlobe';

const FEATURES = [
  {
    icon: Navigation,
    title: 'Smart Navigation',
    desc: 'AI-optimized routes that balance speed, distance, and safety in real time.',
  },
  {
    icon: AlertTriangle,
    title: 'One-Tap SOS',
    desc: 'Instantly alert your emergency contacts with your live location.',
  },
  {
    icon: BarChart3,
    title: 'Trip Analytics',
    desc: 'Track safety scores, fuel usage, and driving patterns over time.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <header className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center badge-3d">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg gradient-text">SafeRoute AI</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Get Started</Link>
          </Button>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div className="text-center lg:text-left">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Drive smarter. <span className="gradient-text glow-text">Arrive safer.</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
            SafeRoute AI blends live traffic intelligence, emergency response, and
            AI route planning into one companion for every trip you take.
          </p>
          <div className="mt-8 flex items-center justify-center lg:justify-start gap-3">
            <Button size="lg" asChild>
              <Link to="/register">
                Start driving safer <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">I have an account</Link>
            </Button>
          </div>
        </div>

        <div className="relative float-3d">
          <div className="absolute inset-0 gradient-primary opacity-20 blur-3xl rounded-full" />
          <Scene3DGlobe className="relative" height={380} />
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24 grid sm:grid-cols-3 gap-5 perspective-container">
        {FEATURES.map((f) => (
          <GlassCard key={f.title} className="text-left">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center mb-4 badge-3d">
              <f.icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-semibold mb-1">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </GlassCard>
        ))}
      </section>
    </div>
  );
}
