import {
  PanelLeft,
  Plus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  IconButton,
  LightTrace,
  StatusBadge,
  useJarvis,
} from 'jarvis-react-ui';

export default function Header({
  title,
  sidebarOpen,
  onToggleSidebar,
  onNewChat,
  healthStatus,
  onCheckHealth,
}) {
  const { isMuted, toggleMute } = useJarvis();

  const badgeState =
    healthStatus === 'online'
      ? 'online'
      : healthStatus === 'checking'
        ? 'warn'
        : 'offline';

  const badgeLabel =
    healthStatus === 'online'
      ? 'LINK · SECURE'
      : healthStatus === 'checking'
        ? 'SYNCING'
        : 'OFFLINE';

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="relative flex h-14 items-center justify-between gap-2 px-3 sm:px-5">
        <LightTrace />

        {/* Left: Overlay drawer toggle + Brand badge + Active thread title */}
        <div className="relative flex min-w-0 items-center gap-2.5">
          <IconButton
            icon={PanelLeft}
            label={sidebarOpen ? 'Close sessions drawer' : 'Open sessions drawer'}
            variant="ghost"
            size="md"
            pressed={sidebarOpen}
            onClick={onToggleSidebar}
            className="min-h-[38px] min-w-[38px]"
          />

          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-[2px] border border-gold-dim bg-gold/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[1.8px] text-gold-bright shadow-[var(--glow-gold)]">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-bright" />
            REDSHIFT
          </span>

          <div className="min-w-0">
            <span className="block truncate text-xs sm:text-[13px] font-medium uppercase tracking-[1.2px] text-text">
              {title || 'NEW RESEARCH SESSION'}
            </span>
          </div>
        </div>

        {/* Right: Health badge, SFX toggle, New session */}
        <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onCheckHealth}
            title="Probe backend status"
            className="flex items-center rounded-[2px] border border-border bg-bg/70 px-2.5 py-1.5 hover:border-border-bright transition-colors cursor-pointer"
          >
            <StatusBadge
              state={badgeState}
              label={badgeLabel}
              className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline"
            />
          </button>

          <IconButton
            icon={isMuted ? VolumeX : Volume2}
            label={isMuted ? 'Enable HUD sound effects' : 'Mute HUD sound effects'}
            variant="secondary"
            size="md"
            pressed={!isMuted}
            onClick={toggleMute}
            className="min-h-[34px] min-w-[34px]"
          />

          <IconButton
            icon={Plus}
            label="New session"
            variant="primary"
            size="md"
            onClick={onNewChat}
            className="min-h-[34px] min-w-[34px]"
          />
        </div>
      </div>
    </header>
  );
}
