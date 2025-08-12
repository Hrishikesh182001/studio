"use client";

import { useRef, useState, useEffect } from "react";
import { Send, Bot, CornerDownLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import ChatMessage from "./ChatMessage";
import type { Chat } from "@/lib/types";
import { SidebarInset } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "../ui/avatar";

interface ChatViewProps {
  chat: Chat | undefined;
  isTyping: boolean;
  onSendMessage: (text: string) => Promise<void>;
}

export default function ChatView({ chat, isTyping, onSendMessage }: ChatViewProps) {
  const [message, setMessage] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [chat?.messages, isTyping]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isTyping) return;
    const textToSend = message;
    setMessage("");
    await onSendMessage(textToSend.trim());
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <SidebarInset className="flex flex-col h-screen">
      <header className="border-b p-4 flex items-center h-16 shrink-0">
        {chat ? (
          <>
            <Bot className="mr-3 h-6 w-6 text-primary shrink-0" />
            <h2 className="text-lg font-semibold truncate">{chat.title}</h2>
          </>
        ) : (
          <h2 className="text-lg font-semibold">ChatFlow</h2>
        )}
      </header>

      <div className="flex-1 overflow-y-auto">
        <ScrollArea className="h-full" viewportRef={scrollAreaRef}>
          <div className="p-4 md:p-6 space-y-6">
            {chat ? (
              <>
                {chat.messages.map((msg) => (
                  <ChatMessage key={msg.id} message={msg} />
                ))}
                {isTyping && (
                  <div className="flex items-start gap-4">
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback>
                        <Bot size={18} />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg p-3">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <Bot size={48} className="mb-4" />
                <h3 className="text-xl font-semibold">Welcome to ChatFlow</h3>
                <p>Select a chat or start a new one to begin.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="border-t bg-background p-4 shrink-0">
        <form onSubmit={handleSubmit} className="relative">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder="Type your message here..."
            className="pr-24 min-h-[52px] resize-none"
            rows={1}
            disabled={isTyping}
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <p className="text-xs text-muted-foreground hidden md:block">
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                <CornerDownLeft size={12} />
              </kbd>{" "}
              Send
            </p>
            <Button type="submit" size="icon" disabled={!message.trim() || isTyping}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </SidebarInset>
  );
}
