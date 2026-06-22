import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetMe, getGetMeQueryKey, useSetupProfile, useListInterests, getListInterestsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const setupSchema = z.object({
  name: z.string().min(2, "Name is required"),
  city: z.string().min(2, "City is required"),
  bio: z.string().max(160, "Keep it short and sweet"),
  interestIds: z.array(z.number()).min(1, "Select at least one interest")
});

export default function Setup() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: interests, isLoading: interestsLoading } = useListInterests({
    query: { queryKey: getListInterestsQueryKey() }
  });

  const setupProfile = useSetupProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/home");
      }
    }
  });

  const form = useForm<z.infer<typeof setupSchema>>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      name: "",
      city: "",
      bio: "",
      interestIds: []
    }
  });

  const onSubmit = (data: z.infer<typeof setupSchema>) => {
    setupProfile.mutate({
      data: {
        ...data,
        latitude: 0,
        longitude: 0
      }
    });
  };

  const toggleInterest = (id: number) => {
    const current = form.getValues("interestIds");
    if (current.includes(id)) {
      form.setValue("interestIds", current.filter(i => i !== id));
    } else {
      form.setValue("interestIds", [...current, id]);
    }
  };

  if (interestsLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="max-w-xl mx-auto p-6 py-12 md:py-24">
      <div className="mb-10 space-y-4">
        <h1 className="text-4xl font-serif font-bold text-foreground">Welcome to Social Roulette</h1>
        <p className="text-lg text-muted-foreground">Set up your profile to start finding interesting people nearby.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="space-y-4 bg-card p-6 md:p-8 rounded-3xl shadow-sm border">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-serif">First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Jane" className="h-12 text-lg rounded-xl bg-background" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-serif">City</FormLabel>
                  <FormControl>
                    <Input placeholder="San Francisco" className="h-12 text-lg rounded-xl bg-background" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-serif">Short Bio</FormLabel>
                  <FormControl>
                    <Textarea placeholder="What are you up to lately?" className="resize-none h-24 text-lg rounded-xl bg-background" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-serif font-bold">What do you like?</h2>
            <p className="text-sm text-muted-foreground">Pick a few things to help us match you.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {interests?.map(interest => {
                const isSelected = form.watch("interestIds").includes(interest.id);
                return (
                  <button
                    type="button"
                    key={interest.id}
                    onClick={() => toggleInterest(interest.id)}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 text-center transition-all ${
                      isSelected 
                        ? "bg-primary text-primary-foreground shadow-lg scale-[1.02]" 
                        : "bg-card text-foreground hover:bg-secondary/5 border border-border/50 hover:border-primary/30"
                    }`}
                  >
                    <span className="text-3xl">{interest.emoji}</span>
                    <span className="text-sm font-medium">{interest.name}</span>
                  </button>
                )
              })}
            </div>
            {form.formState.errors.interestIds && (
              <p className="text-sm text-destructive mt-2">{form.formState.errors.interestIds.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full h-16 text-lg rounded-2xl font-serif italic" disabled={setupProfile.isPending}>
            {setupProfile.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            Complete Setup
          </Button>
        </form>
      </Form>
    </div>
  );
}
