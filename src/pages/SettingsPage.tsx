import { useApp } from '../context/AppContext'

export function SettingsPage() {
  const { settings, updateSettings, theme, setTheme, sessions } = useApp()

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Settings</p>
      <h1 className="mt-2 text-4xl font-semibold">Preferences</h1>

      <div className="mt-8 space-y-4">
        <label className="glass flex items-center justify-between rounded-2xl p-4">
          Theme
          <select
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2"
            value={theme}
            onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
        <label className="glass flex items-center justify-between rounded-2xl p-4">
          Reduced motion
          <select
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2"
            value={String(settings.reducedMotion)}
            onChange={(e) => {
              const v = e.target.value
              updateSettings({
                reducedMotion: v === 'system' ? 'system' : v === 'true',
              })
            }}
          >
            <option value="system">Match system</option>
            <option value="true">Always reduce</option>
            <option value="false">Full motion</option>
          </select>
        </label>
        <label className="glass flex items-center justify-between rounded-2xl p-4">
          Desktop cursor glow
          <input
            type="checkbox"
            checked={settings.showCustomCursor}
            onChange={(e) => updateSettings({ showCustomCursor: e.target.checked })}
          />
        </label>
        <p className="text-sm text-[var(--muted)]">{sessions.length} tests currently stored in LocalStorage on this device.</p>
      </div>
    </div>
  )
}
