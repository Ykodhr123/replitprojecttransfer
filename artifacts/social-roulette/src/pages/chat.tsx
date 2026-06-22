import { useEffect, useRef } from "react";
import { useRoute } from "wouter";
import { useGetMe, getGetMeQueryKey, useGetMatchHistory, getGetMatchHistoryQueryKey, useGetMessages, getGetMessagesQueryKey, useSendMessage } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { format } from "date-fns";

const messageSchema = z.object({
  content: z.string().min(1)
});

export default function Chat() {
  const [, params] = useRoute("/chat/:matchId");
  const matchId = Number(params?.matchId);
  const queryClient = useQueryClient();
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });

  const { data: history = [], isLoading: historyLoading } = useGetMatchHistory({
    query: { queryKey: getGetMatchHistoryQueryKey(), enabled: !!user }
  });

  const match = history.find(m => m.id === matchId);

  const { data: messages = [], isLoading: messagesLoading } = useGetMessages(matchId, {
    query: {
      queryKey: getGetMessagesQueryKey(matchId),
      enabled: !!matchId && !!match,
      refetchInterval: 3000
    }
  });

  const sendMessage = useSendMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMessagesQueryKey(matchId) });
        form.reset();
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  });

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: { content: "" }
  });

  const onSubmit = (data: z.infer<typeof messageSchema>) => {
    if (!user) return;
    sendMessage.mutate({
      matchId,
      data: {
        content: data.content,
        senderId: user.id
      }
    });
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (historyLoading || messagesLoading) return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!match) return <div className="p-8 text-center text-muted-foreground">Match not found.</div>;

  return (
    <div className="flex flex-col h-[100dvh] md:h-screen bg-background">
      <header className="px-6 py-4 border-b bg-card/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-serif font-bold">{match.matchedUser.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              {match.sharedInterests.map(i => (
                <span key={i.id} className="text-xs bg-secondary/10 text-secondary-foreground px-2 py-0.5 rounded-full">
                  {i.emoji} {i.name}
                </span>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {format(new Date(match.matchedAt), "MMM d")}
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-3 opacity-50">
            <p className="font-serif text-lg">Say hello!</p>
            <p className="text-sm">You both like {match.sharedInterests[0]?.name}.</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderId === user?.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${isMe ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border rounded-tl-sm shadow-sm"}`}>
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    {format(new Date(msg.sentAt), "h:mm a")}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 bg-background border-t">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input
                      placeholder="Type a message..."
                      className="rounded-full bg-card h-12 px-6 shadow-sm border-border/50"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="icon"
              className="rounded-full h-12 w-12 shrink-0 shadow-md"
              disabled={sendMessage.isPending || !form.watch("content").trim()}
            >
              <Send className="w-5 h-5 ml-1" />
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
