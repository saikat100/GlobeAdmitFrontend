interface ToggleSwitchProps {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  /** Accessible name, e.g. "Featured: Visa Fast-Track". */
  label: string
}

/** Switch with a 44px hit area around a compact track. State is exposed as role=switch. */
export function ToggleSwitch({ checked, onChange, disabled, label }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="touch-auto group inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={`relative inline-flex h-6 w-10 items-center rounded-full border-2 transition-colors motion-reduce:transition-none ${
          checked ? 'border-indigo-700 bg-indigo-700' : 'border-slate-400 bg-white'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full transition-transform motion-reduce:transition-none ${
            checked ? 'translate-x-[18px] bg-white' : 'translate-x-0.5 bg-slate-500'
          }`}
        />
      </span>
    </button>
  )
}
