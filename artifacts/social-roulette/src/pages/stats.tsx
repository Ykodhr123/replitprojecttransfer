import { useGetStats, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Loader2, Users, MessageCircle, Star } from "lucide-react";

export default function Stats() {
  const { data: stats, isLoading } = useGetStats({ query: { queryKey: getGetStatsQueryKey() } });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Your Story</h1>
        <p className="text-muted-foreground mt-1">Every connection you've made.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-6 rounded-3xl text-center space-y-2 border-2 border-primary/10">
          <Users className="w-8 h-8 mx-auto text-primary" />
          <p className="text-4xl font-serif font-bold text-foreground">{stats?.totalMatches ?? 0}</p>
          <p className="text-sm text-muted-foreground">Matches Made</p>
        </Card>
        <Card className="p-6 rounded-3xl text-center space-y-2 border-2 border-primary/10">
          <MessageCircle className="w-8 h-8 mx-auto text-primary" />
          <p className="text-4xl font-serif font-bold text-foreground">{stats?.totalMessages ?? 0}</p>
          <p className="text-sm text-muted-foreground">Messages Sent</p>
        </Card>
      </div>

      {stats && stats.topInterests.length > 0 && (
        <Card className="p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-serif font-bold text-foreground">Your Interests</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.topInterests.map((interest) => (
              <span
                key={interest.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium"
              >
                <span>{interest.emoji}</span>
                {interest.name}
              </span>
            ))}
          </div>
        </Card>
      )}

      {stats && stats.totalMatches === 0 && (
        <Card className="p-10 rounded-3xl text-center border-dashed border-2">
          <p className="text-lg font-serif text-muted-foreground">Your story starts with the first spin.</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Every connection starts somewhere.</p>
        </Card>
      )}
    </div>
  );
}
