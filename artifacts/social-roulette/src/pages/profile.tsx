import { useState, useEffect } from "react";
import { useGetMe, getGetMeQueryKey, useListInterests, getListInterestsQueryKey, useUpdateMe } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Check, LogOut } from "lucide-react";
import { useClerk } from "@clerk/react";

export default function Profile() {
  const queryClient = useQueryClient();
  const { signOut } = useClerk();
  const { data: user, isLoading: isUserLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: interests } = useListInterests({ query: { queryKey: getListInterestsQueryKey() } });
  const updateMe = useUpdateMe();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio);
      setCity(user.city);
      setSelectedIds(user.interestIds);
    }
  }, [user]);

  const toggleInterest = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    updateMe.mutate(
      { data: { name, bio, city, interestIds: selectedIds } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
      }
    );
  };

  if (isUserLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const categories = interests
    ? [...new Set(interests.map((i) => i.category))]
    : [];

  return (
    <div className="max-w-lg mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Your Profile</h1>
        <p className="text-muted-foreground mt-1">Update your info and interests.</p>
      </div>

      <Card className="p-6 rounded-3xl space-y-4">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl"
            placeholder="Your name"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">City</label>
          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl"
            placeholder="Your city"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Bio</label>
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="rounded-xl resize-none"
            rows={3}
            placeholder="A sentence about yourself..."
          />
        </div>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-serif font-bold text-foreground">Interests</h2>
        {categories.map((category) => (
          <div key={category} className="space-y-2">
            <p className="text-xs uppercase tracking-wider font-bold text-muted-foreground">{category}</p>
            <div className="flex flex-wrap gap-2">
              {interests
                ?.filter((i) => i.category === category)
                .map((interest) => {
                  const selected = selectedIds.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      onClick={() => toggleInterest(interest.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                        selected
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-background text-foreground border-border hover:border-primary/40"
                      }`}
                    >
                      <span>{interest.emoji}</span>
                      {interest.name}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <Button
        className="w-full h-14 rounded-2xl text-lg font-serif italic shadow-lg"
        onClick={handleSave}
        disabled={updateMe.isPending || selectedIds.length === 0}
      >
        {updateMe.isPending ? (
          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
        ) : saved ? (
          <Check className="w-5 h-5 mr-2" />
        ) : null}
        {saved ? "Saved!" : "Save Changes"}
      </Button>

      <Button
        variant="outline"
        className="w-full h-12 rounded-2xl text-base font-medium border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
        onClick={() => signOut({ redirectUrl: "/" })}
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
