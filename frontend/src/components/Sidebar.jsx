import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  MessageSquare,
  Trash2,
  X,
  RefreshCw,
  Flame,
} from 'lucide-react';
import {
  Button,
  CornerBrackets,
  IconButton,
  Pill,
  StatusBadge,
} from 'jarvis-react-ui';

function SidebarContent({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
  onClose,
  healthStatus,
  onCheckHealth,
}) {
  const badgeState =
    healthStatus === 'online'
      ? 'online'
      : healthStatus === 'checking'
        ? 'warn'
        : 'offline';

  const badgeLabel =
    healthStatus === 'online'
      ? 'LINK · ONLINE'
      : healthStatus === 'checking'
        ? 'PROBING...'
        : 'LINK · OFFLINE';

  return (
    <div className="flex h-full flex-col border-r border-border-bright/70 bg-surface/95 text-text backdrop-blur-md">
      {/* Brand header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-gold-dim bg-gradient-to-br from-accent/25 to-gold/15 text-gold-bright shadow-[var(--glow)]">
            <Flame className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold uppercase tracking-[2px] text-text">
              REDSHIFT // HUD
            </p>
            <p className="truncate text-[10px] uppercase tracking-[1.4px] text-gold-bright">
              Mark III Research Core
            </p>
          </div>
        </div>
        <IconButton
          icon={X}
          label="Close sidebar"
          variant="ghost"
          size="md"
          onClick={onClose}
        />
      </div>

      {/* New Session Button */}
      <div className="p-3">
        <Button
          variant="primary"
          onClick={() => {
            onNewChat();
            onClose?.();
          }}
          className="w-full min-h-[42px] justify-center uppercase tracking-[1.5px] text-xs"
        >
          <span className="inline-flex items-center gap-2">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Session
          </span>
        </Button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto chat-scroll px-2.5 pb-3">
        <div className="flex items-center justify-between px-2 pb-2 pt-1">
          <span className="text-[10px] font-medium uppercase tracking-[1.8px] text-text-secondary">
            Threads
          </span>
          <Pill variant="default">{conversations.length}</Pill>
        </div>

        {conversations.length === 0 ? (
          <div className="rounded-[2px] border border-dashed border-border p-4 text-center text-xs text-text-secondary">
            NO LOGS RECORDED
          </div>
        ) : (
          <ul className="space-y-1.5">
            {conversations.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <li key={conv.id} className="group relative">
                  <CornerBrackets focused={isActive} size={6}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(conv.id);
                        onClose?.();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-[2px] border px-3 py-2.5 pr-10 text-left text-xs transition-all cursor-pointer min-h-[42px] ${
                        isActive
                          ? 'border-accent bg-surface-raised text-gold-bright shadow-[var(--glow-inner)]'
                          : 'border-border bg-bg/50 text-text-secondary hover:border-border-bright hover:text-text'
                      }`}
                    >
                      <MessageSquare
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-accent-bright' : 'opacity-80'
                        }`}
                      />
                      <span className="flex-1 truncate">{conv.title}</span>
                    </button>
                  </CornerBrackets>

                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <IconButton
                      icon={Trash2}
                      label={`Delete ${conv.title}`}
                      variant="danger"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(conv.id);
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer status */}
      <div className="shrink-0 border-t border-border p-3">
        <div className="flex items-center justify-between gap-2 rounded-[2px] border border-border bg-bg/80 px-3 py-2">
          <StatusBadge state={badgeState} label={badgeLabel} />
          <IconButton
            icon={RefreshCw}
            label="Refresh backend status"
            size="sm"
            variant="ghost"
            onClick={onCheckHealth}
            className={healthStatus === 'checking' ? '[&_svg]:animate-spin' : ''}
          />
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
  isOpen,
  onClose,
  healthStatus,
  onCheckHealth,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            aria-label="Research sessions drawer"
            className="relative z-10 h-full w-[min(84vw,310px)] shadow-[var(--glow-strong)]"
          >
            <SidebarContent
              conversations={conversations}
              activeId={activeId}
              onSelect={onSelect}
              onNewChat={onNewChat}
              onDelete={onDelete}
              onClose={onClose}
              healthStatus={healthStatus}
              onCheckHealth={onCheckHealth}
            />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
