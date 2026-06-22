import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetMe, getGetMeQueryKey, useGetTodayMatch, getGetTodayMatchQueryKey, useSpinMatch } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MessageCircle, Sparkles } from "lucide-react";

export default function Home() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: user, isLoading: isUserLoading, error: userError } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), retry: false }
  });

  const { data: match, isLoading: isMatchLoading } = useGetTodayMatch({
    query: { queryKey: getGetTodayMatchQueryKey(), enabled: !!user, retry: false }
  });

  const spinMatch = useSpinMatch({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayMatchQueryKey() });
      }
    }
  });

  // Redirect to setup if no profile
  useEffect(() => {
    if (userError && (userError as any)?.status === 404) {
      setLocation("/setup");
    }
  }, [userError, setLocation]);

  if (isUserLoading || isMatchLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] md:min-h-screen p-6">
      <div className="max-w-md w-full space-y-8 text-center">
        {!match ? (
          <>
            <div className="space-y-4">
              <div className="w-24 h-32 mx-auto bg-primary text-primary-foreground rounded-lg shadow-2xl flex items-center justify-center transform -rotate-6 border-4 border-white/20">
                <Sparkles className="w-10 h-10" />
              </div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">Your Daily Spin</h1>
              <p className="text-lg text-muted-foreground">Find one person nearby who shares an interest. You have 24 hours to chat.</p>
            </div>
            
            <Button 
              size="lg" 
              className="w-full h-16 text-lg font-serif italic shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 bg-primary text-primary-foreground rounded-2xl"
              onClick={() => spinMatch.mutate()}
              disabled={spinMatch.isPending}
            >
              {spinMatch.isPending ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <Sparkles className="w-6 h-6 mr-2" />}
              {spinMatch.isPending ? "Spinning..." : "Spin the Wheel"}
            </Button>
          </>
        ) : (
          <div className="animate-in fade-in zoom-in duration-500">
            <h2 className="text-2xl font-serif font-bold mb-6 text-foreground">Today's Match</h2>
            
            <Card className="p-8 border-2 border-primary/20 shadow-2xl bg-card rounded-3xl relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles className="w-24 h-24" />
              </div>
              
              <div className="space-y-6 relative z-10">
                <div>
                  <h3 className="text-3xl font-serif font-bold text-foreground">{match.matchedUser.name}</h3>
                  <p className="text-muted-foreground">{match.matchedUser.city}</p>
                </div>
                
                {match.matchedUser.bio && (
                  <p className="text-lg italic text-foreground/80 border-l-4 border-primary/20 pl-4 py-1">
                    "{match.matchedUser.bio}"
                  </p>
                )}

                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Shared Interests</span>
                  <div className="flex flex-wrap gap-2">
                    {match.sharedInterests.map(interest => (
                      <span key={interest.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary-foreground text-sm font-medium">
                        <span>{interest.emoji}</span>
                        {interest.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <Button 
                    className="w-full h-14 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all bg-primary"
                    onClick={() => setLocation(`/chat/${match.id}`)}
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Open Chat
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
