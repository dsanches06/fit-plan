/**
 * @fileoverview Seletor reutilizável para perguntas com resposta Sim/Não.
 */

type YesNoValue = 'sim' | 'nao' | ''

type YesNoSelectorProps = {
  label: string
  value: string
  onChange: (value: Exclude<YesNoValue, ''>) => void
  disabled?: boolean
  inline?: boolean
  required?: boolean
}

function YesNoSelector({
  label,
  value,
  onChange,
  disabled = false,
  inline = false,
  required = false,
}: YesNoSelectorProps) {
  // Renderiza dois botões exclusivos para Sim/Não.
  const buttonClassName =
    'h-11 flex-1 rounded-lg border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 sm:h-9 sm:flex-none sm:min-w-16 sm:rounded-md'

  return (
    <fieldset
      className={`min-w-0 ${
        inline ? 'flex items-center justify-between gap-3 sm:block' : ''
      }`}
    >
      <legend className="sr-only">{label}</legend>
      <span className="block text-sm font-semibold text-slate-800">
        {label}
        {required ? ' *' : ''}
      </span>
      <div
        aria-required={required}
        className={`flex gap-2 ${
          inline ? 'w-[152px] shrink-0 sm:mt-2 sm:w-full' : 'mt-2 w-full'
        }`}
        role="group"
        aria-label={label}
      >
        <button
          aria-pressed={value === 'sim'}
          className={`${buttonClassName} ${
            value === 'sim'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-200 bg-slate-100/70 text-slate-800 hover:border-emerald-600'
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
              : 'border-slate-200 bg-slate-100/70 text-slate-800 hover:border-emerald-600'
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
