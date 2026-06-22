import { useLocation } from "wouter";
import { useGetMatchHistory, getGetMatchHistoryQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MessageCircle, Clock } from "lucide-react";

export default function History() {
  const [, setLocation] = useLocation();
  const { data: matches, isLoading } = useGetMatchHistory({
    query: { queryKey: getGetMatchHistoryQueryKey() },
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const now = new Date();

  return (
    <div className="max-w-lg mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Past Matches</h1>
        <p className="text-muted-foreground mt-1">Every conversation you've had.</p>
      </div>

      {!matches || matches.length === 0 ? (
        <Card className="p-12 text-center rounded-3xl border-dashed border-2">
          <Clock className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
          <p className="text-lg font-serif text-muted-foreground">No matches yet.</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Spin today to meet someone new.</p>
          <Button className="mt-6 rounded-xl" onClick={() => setLocation("/")}>Go Spin</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => {
            const expired = new Date(match.expiresAt) < now;
            return (
              <Card
                key={match.id}
                className="p-6 rounded-2xl border border-border/60 hover:border-primary/30 transition-all hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-serif font-bold text-foreground truncate">
                        {match.matchedUser.name}
                      </h3>
                      {!expired && (
                        <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(match.matchedAt).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {match.sharedInterests.map((interest) => (
                        <span
                          key={interest.id}
                          className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary-foreground"
                        >
                          <span>{interest.emoji}</span>
                          {interest.name}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground/60">
                      {match.messageCount} message{match.messageCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                  {!expired && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0 rounded-xl"
                      onClick={() => setLocation(`/chat/${match.id}`)}
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Chat
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
