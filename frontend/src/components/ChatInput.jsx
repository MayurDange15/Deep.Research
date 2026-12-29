import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { CornerBrackets, IconButton } from 'jarvis-react-ui';

export default function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  isLoading,
}) {
  const textareaRef = useRef(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSend();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div className="relative z-10 shrink-0 border-t border-border bg-bg/90 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6 sm:pt-3 lg:px-0">
      <div className="mx-auto w-full lg:w-4/6 lg:max-w-[1280px]">
        <CornerBrackets focused={focused || isLoading} size={9}>
          <div
            className={`flex items-end gap-2 rounded-[2px] border bg-surface/95 p-2 pl-3 transition-all ${
              focused
                ? 'border-accent shadow-[var(--glow)]'
                : 'border-border-bright shadow-[var(--glow-inner)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="select-none pb-2 text-xs font-semibold text-gold-bright"
            >
              &gt;_
            </span>

            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="TRANSMIT RESEARCH QUERY..."
              aria-label="Message input"
              className="max-h-40 min-h-[24px] flex-1 resize-none bg-transparent py-1.5 text-[13.5px] leading-relaxed text-text placeholder:text-[11px] placeholder:uppercase placeholder:tracking-[1.4px] placeholder:text-text-secondary/70 focus:outline-none"
            />

            {isLoading ? (
              <IconButton
                icon={Square}
                label="Abort request"
                variant="danger"
                size="md"
                onClick={onStop}
                className="min-h-[38px] min-w-[38px]"
              />
            ) : (
              <IconButton
                icon={ArrowUp}
                label="Send query"
                variant={canSend ? 'primary' : 'ghost'}
                size="md"
                disabled={!canSend}
                onClick={onSend}
                className="min-h-[38px] min-w-[38px]"
              />
            )}
          </div>
        </CornerBrackets>

        <div className="mt-1.5 hidden items-center justify-between text-[10px] uppercase tracking-[1.4px] text-text-secondary sm:flex">
          <span>ENTER // TRANSMIT</span>
          <span className="text-gold-dim">REDSHIFT // MARK III HUD</span>
          <span>SHIFT+ENTER // NEW LINE</span>
        </div>
      </div>
    </div>
  );
}
