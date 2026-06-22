import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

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
            <div className="w-24 h-32 bg-primary text-primary-foreground rounded-xl shadow-2xl flex items-center justify-center transform -rotate-6 border-4 border-white/20 relative">
              <Sparkles className="w-10 h-10" />
              <div className="absolute -right-3 -top-3 w-16 h-20 bg-card rounded-lg border border-border shadow-lg flex items-center justify-center rotate-6">
                <span className="text-2xl font-serif font-bold text-primary">?</span>
              </div>
            </div>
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
