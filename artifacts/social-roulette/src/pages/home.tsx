import { useEffect } from "react";
import { useLocation } from "wouter";
import { useGetMe, getGetMeQueryKey, useGetTodayMatch, getGetTodayMatchQueryKey, useSpinMatch, useGetMatchHistory, getGetMatchHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MessageCircle, Sparkles, Clock } from "lucide-react";

const DAILY_SPIN_LIMIT = 4;

export default function Home() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: user, isLoading: isUserLoading, error: userError } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), retry: false }
  });

  const { data: match, isLoading: isMatchLoading } = useGetTodayMatch({
    query: { queryKey: getGetTodayMatchQueryKey(), enabled: !!user, retry: false }
  });

  const { data: history } = useGetMatchHistory({
    query: { queryKey: getGetMatchHistoryQueryKey(), enabled: !!user }
  });

  const spinMatch = useSpinMatch({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayMatchQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMatchHistoryQueryKey() });
      }
    }
  });

  useEffect(() => {
    spinMatch.reset();
  }, []);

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

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const spinsToday = history?.filter(m => new Date(m.matchedAt) >= today).length ?? (match ? 1 : 0);
  const spinsLeft = Math.max(0, DAILY_SPIN_LIMIT - spinsToday);
  const limitReached = spinMatch.isError && (spinMatch.error as any)?.status === 409;
  const noMorePeople = spinMatch.isError && (spinMatch.error as any)?.status === 404;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] md:min-h-screen p-6 relative">
      <div className="max-w-md w-full space-y-6 text-center">
        <div className="space-y-4">
          <div className="w-24 h-32 mx-auto bg-primary text-primary-foreground rounded-lg shadow-2xl flex items-center justify-center transform -rotate-6 border-4 border-white/20">
            <Sparkles className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">Your Daily Spins</h1>
          <p className="text-lg text-muted-foreground">Find people nearby who share your interests. Up to {DAILY_SPIN_LIMIT} matches a day.</p>
        </div>

        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: DAILY_SPIN_LIMIT }).map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all ${i < spinsToday ? "bg-primary" : "bg-border"}`}
            />
          ))}
          <span className="text-sm text-muted-foreground ml-1">
            {spinsLeft > 0 ? `${spinsLeft} spin${spinsLeft !== 1 ? "s" : ""} left` : "All spins used today"}
          </span>
        </div>

        {spinsLeft > 0 && (
          <Button
            size="lg"
            className="w-full h-16 text-lg font-serif italic shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 bg-primary text-primary-foreground rounded-2xl"
            onClick={() => spinMatch.mutate()}
            disabled={spinMatch.isPending}
          >
            {spinMatch.isPending ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <Sparkles className="w-6 h-6 mr-2" />}
            {spinMatch.isPending ? "Spinning..." : "Spin the Wheel"}
          </Button>
        )}

        {limitReached && (
          <p className="text-sm text-muted-foreground">
            You've used all {DAILY_SPIN_LIMIT} spins for today. Come back tomorrow!
          </p>
        )}

        {noMorePeople && (
          <p className="text-sm text-muted-foreground">
            No new people to match with right now — try adding more interests, or check back later as more people join!
          </p>
        )}

        {match && (
          <div className="animate-in fade-in zoom-in duration-500 text-left">
            <p className="text-xs uppercase tracking-wider font-bold text-muted-foreground mb-3 text-center">Latest Match</p>
            <Card className="p-6 border-2 border-primary/20 shadow-xl bg-card rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles className="w-20 h-20" />
              </div>
              <div className="space-y-4 relative z-10">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-foreground">{match.matchedUser.name}</h3>
                  <p className="text-muted-foreground">{match.matchedUser.city}</p>
                </div>
                {match.matchedUser.bio && (
                  <p className="italic text-foreground/80 border-l-4 border-primary/20 pl-4 py-1 text-sm">
                    "{match.matchedUser.bio}"
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {match.sharedInterests.map(interest => (
                    <span key={interest.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary-foreground text-sm font-medium">
                      <span>{interest.emoji}</span>
                      {interest.name}
                    </span>
                  ))}
                </div>
                <Button
                  className="w-full h-12 rounded-xl shadow-md bg-primary"
                  onClick={() => setLocation(`/chat/${match.id}`)}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Open Chat
                </Button>
              </div>
            </Card>
          </div>
        )}

        {(() => {
          const otherMatches = history?.filter(m => m.id !== match?.id) ?? [];
          if (otherMatches.length === 0) return null;
          return (
            <div className="text-left w-full">
              <p className="text-xs uppercase tracking-wider font-bold text-muted-foreground mb-3 text-center">Other Matches</p>
              <div className="space-y-3">
                {otherMatches.map(m => (
                  <Card
                    key={m.id}
                    className="p-4 rounded-2xl border border-border/60 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => setLocation(`/chat/${m.id}`)}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-serif font-bold text-foreground truncate">{m.matchedUser.name}</h4>
                          <span className="text-muted-foreground text-xs shrink-0">{m.matchedUser.city}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {m.sharedInterests.slice(0, 3).map(interest => (
                            <span key={interest.id} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                              {interest.emoji} {interest.name}
                            </span>
                          ))}
                          {m.sharedInterests.length > 3 && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                              +{m.sharedInterests.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {new Date(m.matchedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </div>
                        <MessageCircle className="w-4 h-4 text-primary/60" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
