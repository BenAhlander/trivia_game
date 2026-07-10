import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfileStore, type Settings } from '../stores/profileStore';
import JuicyButton from '../components/ui/JuicyButton';

function ToggleRow({
  label,
  hint,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      role="switch"
      aria-checked={value}
      disabled={disabled}
      onClick={() => onChange(!value)}
      className={`flex w-full items-center justify-between rounded-[20px] border-2 border-white/15 bg-white/10 px-4 py-3 text-left ${
        disabled ? 'opacity-50' : ''
      }`}
    >
      <span>
        <span className="font-display font-semibold">{label}</span>
        {hint && <span className="block text-xs text-white/55">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`relative h-7 w-12 rounded-full transition-colors ${
          value ? 'bg-[#7CFF4A]' : 'bg-white/20'
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
            value ? 'left-6' : 'left-1'
          }`}
        />
      </span>
    </button>
  );
}

export default function SettingsScreen() {
  const navigate = useNavigate();
  const settings = useProfileStore((s) => s.settings);
  const setSetting = useProfileStore((s) => s.setSetting);
  const resetAll = useProfileStore((s) => s.resetAll);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const set = <K extends keyof Settings>(key: K) => (v: Settings[K]) => setSetting(key, v);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 px-4 py-6">
      <header className="flex items-center gap-3">
        <JuicyButton variant="ghost" onClick={() => navigate('/')} aria-label="Back to home">
          ←
        </JuicyButton>
        <h1 className="font-display text-2xl font-bold">⚙️ Settings</h1>
      </header>

      <ToggleRow label="🔊 Sound effects" value={settings.sound} onChange={set('sound')} />
      <ToggleRow
        label="🎵 Music"
        hint="Coming in a future update — SFX only for now"
        value={settings.music}
        onChange={set('music')}
        disabled
      />
      <ToggleRow
        label="🐢 Reduce motion"
        hint="Swaps shakes and bounces for gentle fades"
        value={settings.reducedMotion}
        onChange={set('reducedMotion')}
      />

      <div className="mt-6 rounded-[20px] border-2 border-[#FF4757]/40 bg-[#FF4757]/10 p-4">
        <div className="font-display font-semibold">Danger zone</div>
        <p className="mb-3 mt-1 text-sm text-white/60">
          Wipes personal bests, badges, mastery and streaks from this device.
        </p>
        {confirmingReset ? (
          <div className="flex gap-2">
            <JuicyButton
              variant="secondary"
              className="!border-[#FF4757] !text-[#FF4757]"
              onClick={() => {
                resetAll();
                setConfirmingReset(false);
              }}
            >
              Yes, erase everything
            </JuicyButton>
            <JuicyButton variant="ghost" onClick={() => setConfirmingReset(false)}>
              Cancel
            </JuicyButton>
          </div>
        ) : (
          <JuicyButton variant="secondary" onClick={() => setConfirmingReset(true)}>
            Reset all data
          </JuicyButton>
        )}
      </div>

      <footer className="mt-auto pb-2 text-center text-xs text-white/40">
        Blitz Trivia v1.0 — all data stays on this device. No accounts, no tracking.
      </footer>
    </div>
  );
}
