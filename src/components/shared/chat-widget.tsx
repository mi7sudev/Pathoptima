"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  RefreshCw,
  GraduationCap,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** True while an assistant message is still receiving streamed tokens. */
  streaming?: boolean;
  /** True if this message represents an error state. */
  error?: boolean;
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
  /** Abort controller for the in-flight stream (so Reset / close can cancel). */
  const abortRef = useRef<AbortController | null>(null);

  // Auto-scroll to bottom when new messages arrive or while streaming.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, busy, open]);

  // Cancel any in-flight stream when the widget unmounts.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function handleClose() {
    setOpen(false);
  }

  function handleReset() {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setBusy(false);
  }

  /**
   * Send a message and stream the assistant's reply token-by-token.
   * Reads the SSE stream from /api/chat and appends tokens live.
   */
  const send = useCallback(
    async (text?: string) => {
      const content = (text ?? input).trim();
      if (!content || busy || !token) return;

      // Cancel any previous in-flight stream (defensive — should not happen).
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content,
      };
      const assistantId = `a-${Date.now()}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        streaming: true,
      };

      // Snapshot the conversation we send to the server (welcome + history +
      // the new user message). The welcome message is the system greeting,
      // not a real assistant turn — drop it from the server payload.
      const historyForServer = [...messages, userMsg]
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
      setInput("");
      setBusy(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            Accept: "text/event-stream",
          },
          body: JSON.stringify({ messages: historyForServer }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errMsg = `Request failed (${res.status})`;
          try {
            const errJson = await res.json();
            if (errJson?.error) errMsg = errJson.error;
          } catch {
            /* ignore */
          }
          if (res.status === 401) {
            errMsg = "Please sign in again to use the guidance assistant.";
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: errMsg, streaming: false, error: true }
                : m,
            ),
          );
          return;
        }

        // The response is a text/event-stream. Read it incrementally.
        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error("Stream unavailable");
        }
        const decoder = new TextDecoder();
        let buffer = "";
        let receivedAny = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // SSE events are separated by a blank line (`\n\n`).
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const evt of events) {
            const lines = evt.split("\n");
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const payload = trimmed.slice(5).trim();
              if (payload === "[DONE]") continue;
              try {
                const json = JSON.parse(payload);
                if (json.type === "token" && typeof json.content === "string") {
                  receivedAny = true;
                  const chunk = json.content;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? { ...m, content: m.content + chunk }
                        : m,
                    ),
                  );
                } else if (json.type === "error") {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? {
                            ...m,
                            content:
                              json.message ||
                              "I'm having trouble responding right now. Please try again in a moment.",
                            streaming: false,
                            error: true,
                          }
                        : m,
                    ),
                  );
                } else if (json.type === "done") {
                  // Stream complete — handled after loop.
                }
              } catch {
                /* ignore malformed chunk */
              }
            }
          }
        }

        // Finalize: mark the assistant message as no longer streaming.
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  streaming: false,
                  content:
                    m.content.trim().length > 0
                      ? m.content
                      : "I'm sorry, I couldn't generate a response. Please try rephrasing your question.",
                  error: !receivedAny ? true : m.error,
                }
              : m,
          ),
        );
      } catch (err: any) {
        if (err?.name === "AbortError") {
          // User cancelled (Reset / close). Drop the empty placeholder.
          setMessages((prev) =>
            prev.filter((m) => m.id !== assistantId),
          );
          return;
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    "I'm having trouble responding right now. Please try again in a moment.",
                  streaming: false,
                  error: true,
                }
              : m,
          ),
        );
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setBusy(false);
        textareaRef.current?.focus();
      }
    },
    [input, busy, token, messages],
  );

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  }

  const initials = user?.fullname?.charAt(0)?.toUpperCase() || "U";
  const streamingAssistant = messages.find(
    (m) => m.role === "assistant" && m.streaming,
  );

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
                  <div className="text-[0.625rem] text-muted-foreground tracking-wide truncate flex items-center gap-1">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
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
                />
              ))}
              {/* Typing indicator only shows before the first token arrives. */}
              {streamingAssistant &&
                streamingAssistant.content.length === 0 && <TypingBubble />}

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
              : message.error
              ? "bg-destructive/15 text-destructive"
              : "bg-primary text-primary-foreground"
          )}
        >
          {isUser ? (
            initials
          ) : message.error ? (
            <AlertCircle className="h-3.5 w-3.5" />
          ) : (
            <GraduationCap className="h-3.5 w-3.5" />
          )}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          "flex-1 min-w-0 rounded-lg px-3 py-2 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground ml-auto max-w-[85%]"
            : message.error
            ? "bg-destructive/10 text-destructive max-w-[85%] border border-destructive/20"
            : "bg-secondary/60 text-foreground max-w-[85%]"
        )}
      >
        <p className="whitespace-pre-wrap break-words">
          {message.content}
          {!isUser && message.streaming && message.content.length > 0 && (
            <span
              className="inline-block w-1.5 h-3.5 ml-0.5 align-text-bottom bg-primary/70 animate-pulse"
              aria-hidden="true"
            />
          )}
        </p>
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
