type YesNoValue = 'sim' | 'nao' | ''

type YesNoSelectorProps = {
  label: string
  value: string
  onChange: (value: Exclude<YesNoValue, ''>) => void
  disabled?: boolean
}

function YesNoSelector({
  label,
  value,
  onChange,
  disabled = false,
}: YesNoSelectorProps) {
  const buttonClassName =
    'h-9 min-w-16 rounded-md border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400'

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-slate-800">{label}</legend>
      <div className="mt-2 flex gap-2" role="group" aria-label={label}>
        <button
          aria-pressed={value === 'sim'}
          className={`${buttonClassName} ${
            value === 'sim'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white/90 text-slate-800 hover:border-emerald-600'
          }`}
          onClick={() => onChange('sim')}
          disabled={disabled}
          type="button"
        >
          Sim
        </button>
        <button
          aria-pressed={value === 'nao'}
          className={`${buttonClassName} ${
            value === 'nao'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white/90 text-slate-800 hover:border-emerald-600'
          }`}
          onClick={() => onChange('nao')}
          disabled={disabled}
          type="button"
        >
          Não
        </button>
      </div>
    </fieldset>
  )
}

export default YesNoSelector
