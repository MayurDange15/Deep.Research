import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion, AnimatePresence } from "framer-motion";
import { ArrowDown, Cpu } from "lucide-react";
import {
  GridBackground,
  IconButton,
  JarvisProvider,
  Reactor,
  Scanlines,
  StatusLabel,
  ViewportCorners,
  WaveStrip,
} from "jarvis-react-ui";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import MessageBubble from "./components/MessageBubble";
import EmptyState from "./components/EmptyState";
import ChatInput from "./components/ChatInput";
import { checkBackendHealth, sendChatQuery } from "./api/chatApi";

const STORAGE_THREADS_KEY = "deep-research-threads-v1";

function createThread() {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title: "NEW RESEARCH SESSION",
    updatedAt: Date.now(),
    messages: [],
  };
}

function deriveTitle(text) {
  const cleaned = text.trim().replace(/\s+/g, " ");
  return cleaned.length > 40 ? `${cleaned.slice(0, 40)}...` : cleaned;
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16 }}
      className="flex items-start gap-2.5 sm:gap-3.5"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-accent bg-surface text-gold-bright shadow-[var(--glow)]">
        <Cpu className="h-4 w-4 animate-pulse" />
      </div>
      <Scanlines
        sweep
        className="rounded-[2px] border border-border-bright bg-surface/95 px-4 py-3 shadow-[var(--glow-inner)]"
      >
        <div className="flex items-center gap-3">
          <WaveStrip />
          <StatusLabel
            state="thinking"
            brand="R E D S H I F T · A N A L Y S I S"
            live
          />
          <WaveStrip mirrored />
        </div>
      </Scanlines>
    </motion.div>
  );
}

export default function App() {
  const [conversations, setConversations] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_THREADS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed storage
    }
    return [createThread()];
  });

  const [activeId, setActiveId] = useState(() => conversations[0]?.id);
  const [input, setInput] = useState("");
  const [loadingThreadId, setLoadingThreadId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [healthStatus, setHealthStatus] = useState("checking");
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollContainerRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Persist threads
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THREADS_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota issues
    }
  }, [conversations]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeId) || conversations[0] || null,
    [conversations, activeId],
  );

  const isAnyLoading = loadingThreadId !== null;
  const isCurrentThreadLoading =
    loadingThreadId !== null && loadingThreadId === activeConversation?.id;

  // Check backend /health on mount and periodically
  const verifyHealth = useCallback(async () => {
    setHealthStatus("checking");
    try {
      await checkBackendHealth();
      setHealthStatus("online");
    } catch {
      setHealthStatus("offline");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const runHealthProbe = () => {
      checkBackendHealth()
        .then(() => {
          if (!cancelled) setHealthStatus("online");
        })
        .catch(() => {
          if (!cancelled) setHealthStatus("offline");
        });
    };

    runHealthProbe();
    const timer = setInterval(runHealthProbe, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const scrollToBottom = useCallback((behavior = "smooth") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    scrollToBottom("smooth");
  }, [
    activeConversation?.id,
    activeConversation?.messages?.length,
    isCurrentThreadLoading,
    scrollToBottom,
  ]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 140);
  };

  const handleNewChat = () => {
    if (isAnyLoading) {
      abortControllerRef.current?.abort();
      setLoadingThreadId(null);
    }
    const existingEmpty = conversations.find((c) => c.messages.length === 0);
    if (existingEmpty) {
      setActiveId(existingEmpty.id);
      return;
    }
    const fresh = createThread();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setInput("");
  };

  const handleDeleteChat = (id) => {
    if (loadingThreadId === id) {
      abortControllerRef.current?.abort();
      setLoadingThreadId(null);
    }
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const fresh = createThread();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const executeQuery = async (
    queryText,
    targetThreadId,
    replaceErrorMsgId = null,
  ) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setLoadingThreadId(targetThreadId);

    try {
      const reply = await sendChatQuery(trimmed, controller.signal);
      setHealthStatus("online");
      const assistantMsg = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-ai`,
        role: "assistant",
        content: reply,
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== targetThreadId) return conv;
          const nextMessages = replaceErrorMsgId
            ? conv.messages.map((m) =>
                m.id === replaceErrorMsgId ? assistantMsg : m,
              )
            : [...conv.messages, assistantMsg];
          return {
            ...conv,
            updatedAt: Date.now(),
            messages: nextMessages,
          };
        }),
      );
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }
      const errorMsg = {
        id:
          replaceErrorMsgId ||
          (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-err`),
        role: "assistant",
        content:
          error.message ||
          "Unable to reach the chat server. Check that the backend is running and VITE_API_BASE_URL is reachable.",
        isError: true,
        retryQuery: trimmed,
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== targetThreadId) return conv;
          const nextMessages = replaceErrorMsgId
            ? conv.messages.map((m) =>
                m.id === replaceErrorMsgId ? errorMsg : m,
              )
            : [...conv.messages, errorMsg];
          return {
            ...conv,
            updatedAt: Date.now(),
            messages: nextMessages,
          };
        }),
      );
    } finally {
      setLoadingThreadId((current) =>
        current === targetThreadId ? null : current,
      );
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleSend = (overrideText) => {
    const queryText = (overrideText ?? input).trim();
    if (!queryText || isAnyLoading || !activeConversation) return;

    const targetId = activeConversation.id;
    const userMsg = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-user`,
      role: "user",
      content: queryText,
      createdAt: Date.now(),
    };

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetId) return conv;
        const isFirstMessage = conv.messages.length === 0;
        return {
          ...conv,
          title: isFirstMessage ? deriveTitle(queryText) : conv.title,
          updatedAt: Date.now(),
          messages: [...conv.messages, userMsg],
        };
      }),
    );

    if (!overrideText) {
      setInput("");
    }

    executeQuery(queryText, targetId);
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
    setLoadingThreadId(null);
  };

  const handleRetry = (errorMsgId) => {
    if (!activeConversation || isAnyLoading) return;
    const targetMsg = activeConversation.messages.find(
      (m) => m.id === errorMsgId,
    );
    if (!targetMsg?.retryQuery) return;
    executeQuery(targetMsg.retryQuery, activeConversation.id, errorMsgId);
  };

  return (
    <JarvisProvider
      sfx={false}
      orbState={isAnyLoading ? "thinking" : "idle"}
      connected={healthStatus !== "offline"}
      toastPlacement="bottom-right"
    >
      <MotionConfig reducedMotion="user">
        <div className="relative flex h-[100dvh] w-full overflow-hidden bg-bg text-text">
          <div
            aria-hidden="true"
            className="mk3-backdrop pointer-events-none fixed inset-0 z-0"
          />
          <GridBackground gridSize={44} />
          <Reactor />
          <ViewportCorners className="hidden sm:block opacity-70" />

          <Sidebar
            conversations={conversations}
            activeId={activeConversation?.id}
            onSelect={(id) => setActiveId(id)}
            onNewChat={handleNewChat}
            onDelete={handleDeleteChat}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            healthStatus={healthStatus}
            onCheckHealth={verifyHealth}
          />

          <div className="relative z-10 flex min-w-0 flex-1 flex-col">
            <Header
              title={activeConversation?.title}
              sidebarOpen={sidebarOpen}
              onToggleSidebar={() => setSidebarOpen((v) => !v)}
              onNewChat={handleNewChat}
              healthStatus={healthStatus}
              onCheckHealth={verifyHealth}
            />

            <main
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="relative flex flex-1 flex-col overflow-y-auto chat-scroll"
            >
              {!activeConversation ||
              activeConversation.messages.length === 0 ? (
                <EmptyState
                  onSelectPrompt={(prompt) => handleSend(prompt)}
                  isLoading={isCurrentThreadLoading}
                />
              ) : (
                <div className="mx-auto flex w-full flex-1 flex-col gap-5 px-3 py-5 sm:px-6 sm:py-7 lg:w-4/6 lg:max-w-[1280px] lg:px-0">
                  {activeConversation.messages.map((msg) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      onRetry={handleRetry}
                    />
                  ))}
                  <AnimatePresence>
                    {isCurrentThreadLoading && <TypingIndicator />}
                  </AnimatePresence>
                  <div className="h-2 shrink-0" />
                </div>
              )}

              {/* Floating scroll-to-bottom button */}
              <AnimatePresence>
                {showScrollBottom && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="fixed bottom-24 right-4 sm:right-8 z-20"
                  >
                    <IconButton
                      icon={ArrowDown}
                      label="Scroll to latest message"
                      variant="secondary"
                      size="md"
                      onClick={() => scrollToBottom("smooth")}
                      className="shadow-[var(--glow)] bg-surface"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            <ChatInput
              value={input}
              onChange={setInput}
              onSend={() => handleSend()}
              onStop={handleStop}
              isLoading={isAnyLoading}
            />
          </div>
        </div>
      </MotionConfig>
    </JarvisProvider>
  );
}
