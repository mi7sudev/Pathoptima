"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  RefreshCw,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

/** Suggested prompts shown in the empty state — all PathOptima-scoped. */
const SUGGESTIONS = [
  "Which SHS track fits someone who likes math and problem-solving?",
  "What programs can I take with the STEM track?",
  "How does PathOptima calculate my recommendation?",
  "What's the difference between ABM and GAS?",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Good day. I'm the PathOptima Guidance Assistant. I can help you understand SHS tracks, our 99 CHED-aligned programs, how recommendations work, and how to use this platform. How can I help you today?",
};

export function ChatWidget() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages arrive or while typing
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, busy, open]);

  // Reset conversation when the widget is closed (fresh start next open)
  function handleClose() {
    setOpen(false);
  }

  function handleReset() {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
  }

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || busy || !token) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
    };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setBusy(true);

    try {
      const res = await apiFetch<{ reply: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            err?.message?.includes("Authentication")
              ? "Please sign in again to use the guidance assistant."
              : "I'm having trouble responding right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setBusy(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  }

  const initials = user?.fullname?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6 print:hidden">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[560px] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-xl"
            role="dialog"
            aria-label="PathOptima Guidance Assistant"
          >
            {/* Header strip — institutional style */}
            <div className="border-b border-border bg-secondary/60 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="icon-tile h-8 w-8 rounded-md shrink-0">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-foreground leading-tight truncate">
                    Guidance Assistant
                  </div>
                  <div className="text-[0.625rem] text-muted-foreground tracking-wide truncate">
                    PathOptima · CHED-aligned
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={handleReset}
                  disabled={busy}
                  aria-label="Reset conversation"
                  title="Reset conversation"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={handleClose}
                  aria-label="Close chat"
                  title="Close"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 scroll-smooth"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  initials={initials}
                  busy={false}
                />
              ))}
              {busy && <TypingBubble />}

              {/* Suggested prompts — only show before the first user message */}
              {messages.length === 1 && !busy && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-[0.625rem] uppercase tracking-wide text-muted-foreground px-1 mb-1">
                    Suggested questions
                  </div>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void send(s)}
                      className="w-full text-left text-xs rounded-md border border-border bg-secondary/40 px-3 py-2 text-foreground hover:bg-secondary hover:border-primary/30 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-border p-3 bg-card">
              <div className="relative">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about programs, tracks, or recommendations…"
                  disabled={busy}
                  rows={2}
                  className="min-h-[44px] max-h-28 resize-none pr-11 text-sm border-border bg-background focus-visible:ring-primary/30"
                  aria-label="Message the guidance assistant"
                />
                <Button
                  type="button"
                  size="icon"
                  className="absolute bottom-1.5 right-1.5 h-7 w-7 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                  onClick={() => void send()}
                  disabled={!input.trim() || busy}
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[0.625rem] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" />
                  PathOptima-scoped · Enter to send
                </span>
                <span>{messages.filter((m) => m.role === "user").length} sent</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="fab"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setOpen(true)}
            className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-1 ring-primary/20 hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/50"
            aria-label="Open guidance assistant"
          >
            <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-primary ring-2 ring-card" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function MessageBubble({
  message,
  initials,
}: {
  message: ChatMessage;
  initials: string;
  busy: boolean;
}) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-2.5", isUser && "flex-row-reverse")}>
      <Avatar className="h-7 w-7 rounded-md shrink-0 mt-0.5">
        <AvatarFallback
          className={cn(
            "rounded-md text-[0.625rem] font-medium",
            isUser
              ? "bg-secondary text-secondary-foreground"
              : "bg-primary text-primary-foreground"
          )}
        >
          {isUser ? initials : <GraduationCap className="h-3.5 w-3.5" />}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          "flex-1 min-w-0 rounded-lg px-3 py-2 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground ml-auto max-w-[85%]"
            : "bg-secondary/60 text-foreground max-w-[85%]"
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex gap-2.5">
      <Avatar className="h-7 w-7 rounded-md shrink-0 mt-0.5">
        <AvatarFallback className="rounded-md text-[0.625rem] font-medium bg-primary text-primary-foreground">
          <GraduationCap className="h-3.5 w-3.5" />
        </AvatarFallback>
      </Avatar>
      <div className="bg-secondary/60 rounded-lg px-3 py-2.5 flex items-center gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce" />
      </div>
    </div>
  );
}
