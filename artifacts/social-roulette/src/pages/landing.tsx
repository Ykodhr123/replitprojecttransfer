import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-md w-full text-center space-y-10 relative z-10">
        <div className="space-y-6">
          <div className="flex justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 120 120" className="drop-shadow-2xl">
              <defs>
                <radialGradient id="glow" cx="50%" cy="40%" r="55%">
                  <stop offset="0%" stopColor="#4a0066"/>
                  <stop offset="100%" stopColor="#0a0010"/>
                </radialGradient>
                <filter id="glow-filter">
                  <feGaussianBlur stdDeviation="3" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              {/* Back card */}
              <g transform="rotate(8 60 60)">
                <rect x="24" y="12" width="76" height="100" rx="10" ry="10" fill="#1a001f" stroke="#440066" strokeWidth="1" opacity="0.85"/>
              </g>
              {/* Front card */}
              <g transform="rotate(-6 60 60)">
                <rect x="22" y="10" width="76" height="100" rx="10" ry="10" fill="url(#glow)" stroke="#7700bb" strokeWidth="1.5"/>
                <rect x="28" y="16" width="64" height="88" rx="6" fill="none" stroke="#5500aa" strokeWidth="0.8" strokeDasharray="3,4" opacity="0.5"/>
                <text x="30" y="26" fontFamily="serif" fontSize="11" fill="#aa44ee" opacity="0.8">♠</text>
                <text x="60" y="74" fontFamily="Georgia, serif" fontSize="58" fontWeight="900" fill="#dd00ff" textAnchor="middle" opacity="0.15">?</text>
                <text x="60" y="74" fontFamily="Georgia, serif" fontSize="58" fontWeight="900" fill="#cc33ff" textAnchor="middle" filter="url(#glow-filter)" opacity="0.9">?</text>
              </g>
            </svg>
          </div>

          <div className="space-y-3">
            <h1 className="text-5xl font-serif font-bold text-foreground tracking-tight">
              Social Roulette
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              One random conversation a day with someone nearby who shares your interests.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              <span>Up to 4 matches per day</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              <span>Chat for 24 hours — then it's gone</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              <span>Matched by shared interests</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            size="lg"
            className="w-full h-14 text-lg font-semibold bg-primary text-primary-foreground rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            onClick={() => setLocation("/sign-up")}
          >
            Get Started
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="w-full h-14 text-lg rounded-2xl border-border"
            onClick={() => setLocation("/sign-in")}
          >
            Sign In
          </Button>
        </div>
      </div>

      <footer className="absolute bottom-6 text-xs text-muted-foreground/60 text-center">
        Published by Yash Odhrani
      </footer>
    </div>
  );
}
