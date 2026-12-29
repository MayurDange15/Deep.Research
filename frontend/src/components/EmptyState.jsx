import { motion } from 'framer-motion';
import {
  BookOpen,
  GitCompare,
  Code2,
  Lightbulb,
} from 'lucide-react';
import {
  CornerBrackets,
  CssOrb,
  Divider,
  Scanlines,
  StatusLabel,
} from 'jarvis-react-ui';

const STARTER_PROMPTS = [
  {
    icon: BookOpen,
    tag: 'BRIEF // RAG',
    title: 'Summarize architecture',
    prompt:
      'Break down how Retrieval-Augmented Generation (RAG) works and when to use it over fine-tuning.',
  },
  {
    icon: GitCompare,
    tag: 'COMPARE // DB',
    title: 'Evaluate data stores',
    prompt:
      'Compare SQLite, PostgreSQL, and Redis for a small-to-medium AI agent memory backend.',
  },
  {
    icon: Code2,
    tag: 'CODE // EXPRESS',
    title: 'Inspect API pattern',
    prompt:
      'Show a clean Express.js streaming endpoint pattern with proper error handling and abort support.',
  },
  {
    icon: Lightbulb,
    tag: 'PLAN // BENCH',
    title: 'Draft evaluation plan',
    prompt:
      'Create a structured research outline for evaluating open-source vs hosted LLM latency and cost.',
  },
];

export default function EmptyState({ onSelectPrompt, isLoading }) {
  const orbState = isLoading ? 'thinking' : 'idle';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto flex w-full flex-1 flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-10 lg:w-4/6 lg:max-w-[1280px] lg:px-0"
    >
      {/* Mark III Repulsor Core + Dual-Tone Telemetry Rings */}
      <div className="relative flex h-[220px] w-full max-w-[380px] items-center justify-center overflow-hidden sm:h-[260px] sm:max-w-[440px]">
        {/* Radial edge mask so concentric rings fade cleanly without hard clipping */}
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle at center, #000 46%, transparent 74%)',
            maskImage:
              'radial-gradient(circle at center, #000 46%, transparent 74%)',
          }}
        >
          <div className="relative h-[520px] w-[520px] shrink-0 scale-[0.44] sm:scale-[0.52]">
            <CssOrb state={orbState} rings particles />
          </div>
        </div>
      </div>

      <StatusLabel
        state={orbState}
        brand="R E D S H I F T · M A R K  I I I"
        className="-mt-2 mb-3"
      />

      <div className="w-full max-w-md">
        <Divider variant="accent" label="ARMOR TELEMETRY // STANDBY" />
      </div>

      <p className="mt-3 max-w-md text-center text-xs leading-relaxed text-text-secondary">
        AWAITING DIRECTIVE. SELECT A RESEARCH VECTOR BELOW OR TRANSMIT A CUSTOM QUERY.
      </p>

      <div className="mt-6 grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2">
        {STARTER_PROMPTS.map((item) => {
          const Icon = item.icon;
          return (
            <CornerBrackets key={item.title} size={9}>
              <button
                type="button"
                onClick={() => onSelectPrompt(item.prompt)}
                className="group relative flex h-full w-full flex-col items-start gap-2 rounded-[2px] border border-border bg-surface/90 p-3.5 text-left transition-all hover:border-accent hover:bg-surface-raised hover:shadow-[var(--glow)] active:scale-[0.99] cursor-pointer overflow-hidden"
              >
                {/* Subtle Mark III gold top-edge sheen on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-gold/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
                />
                <Scanlines className="w-full">
                  <div className="flex w-full items-center justify-between gap-2 pb-1">
                    <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[1.6px] text-gold-bright">
                      <span className="flex h-5 w-5 items-center justify-center rounded-[2px] border border-gold-dim bg-gold/10 text-gold-bright transition-colors group-hover:border-accent group-hover:bg-accent/15 group-hover:text-accent-bright">
                        <Icon className="h-3 w-3 shrink-0" />
                      </span>
                      {item.tag}
                    </span>
                    <span className="text-[9px] uppercase tracking-[1.4px] text-text-muted group-hover:text-accent-bright transition-colors">
                      ENGAGE
                    </span>
                  </div>
                </Scanlines>
                <div className="text-xs font-medium uppercase tracking-[1px] text-text group-hover:text-gold-bright transition-colors">
                  {item.title}
                </div>
                <p className="line-clamp-2 text-[11px] leading-relaxed text-text-secondary">
                  {item.prompt}
                </p>
              </button>
            </CornerBrackets>
          );
        })}
      </div>
    </motion.div>
  );
}
